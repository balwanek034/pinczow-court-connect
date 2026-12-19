import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  listaAktualnosci,
  listaOrzeczen,
  listaPodmiotowKrs,
  listaWokandy,
  mapAktualnosc,
  mapOrzeczenie,
  mapPodmiot,
  mapWniosek,
  mapWokanda,
} from "@/lib/sad.server";
import type { PublicznyStatusWnioskuKRS } from "@/lib/sad.types";

const idSchema = z.object({ id: z.string().uuid() });

const aktualnoscSchema = z.object({
  tytul: z.string().trim().min(3, "Podaj tytuł ogłoszenia").max(240),
  kategoria: z.string().trim().min(2).max(80),
  skrot: z.string().trim().min(3, "Podaj treść ogłoszenia").max(10_000),
});

const orzeczenieSchema = z.object({
  sygnatura: z.string().trim().min(3).max(80),
  data_orzeczenia: z.string().trim().min(3).max(100),
  wydzial: z.string().trim().min(2).max(120),
  rodzaj: z.enum(["Wyrok", "Postanowienie"]),
  sedzia: z.string().trim().min(2).max(240),
  przedmiot: z.string().trim().min(3).max(500),
  sentencja: z.string().trim().min(3, "Podaj sentencję orzeczenia").max(30_000),
  uzasadnienie: z.string().trim().max(100_000).default(""),
});

const wokandaSchema = z.object({
  sygnatura: z.string().trim().min(3).max(80),
  data: z.string().date(),
  godzina: z.string().regex(/^\d{2}:\d{2}/),
  sala: z.string().trim().min(1).max(100),
  wydzial: z.string().trim().min(2).max(120),
  przewodniczacy: z.string().trim().min(2).max(240),
  rodzaj_sprawy: z.string().trim().min(2).max(500),
});

const podmiotSchema = z.object({
  krs: z.string().trim().max(10).default(""),
  nazwa: z.string().trim().min(3).max(300),
  formaPrawna: z.string().trim().min(2).max(160),
  nip: z.string().trim().regex(/^\d{10}$/, "NIP musi mieć 10 cyfr"),
  regon: z.string().trim().regex(/^\d{9}$/, "REGON musi mieć 9 cyfr"),
  adres: z.string().trim().min(3).max(300),
  kapital: z.string().trim().min(1).max(100),
  zarzad: z.string().trim().min(2).max(2000),
});

const wniosekSchema = z.object({
  nazwa: z.string().trim().min(3).max(300),
  formaPrawna: z.string().trim().min(2).max(160),
  adres: z.string().trim().min(3).max(300),
  miejscowosc: z.string().trim().min(2).max(120),
  kapital: z.string().trim().min(1).max(100),
  zarzad: z.string().trim().min(2).max(2000),
  sposobReprezentacji: z.string().trim().min(2).max(2000),
  pkd: z.string().trim().min(2).max(3000),
  wnioskodawca: z.string().trim().min(3).max(160),
peselWnioskodawcy: z.string().trim().min(1, "Wpisz PESEL lub ID").max(20, "Maksymalnie 20 znaków"),
  kontakt: z.string().trim().min(3).max(160),
});

async function assertPracownik(supabase: SupabaseClient<Database>, userId: string) {
  const [pracownik, admin] = await Promise.all([
    supabase.rpc("has_role", { _user_id: userId, _role: "pracownik" }),
    supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
  ]);
  if (pracownik.error || admin.error || (!pracownik.data && !admin.data)) {
    throw new Error("Brak uprawnień pracownika sądu.");
  }
}

export const pobierzAktualnosci = createServerFn({ method: "GET" }).handler(() => listaAktualnosci());
export const pobierzOrzeczenia = createServerFn({ method: "GET" }).handler(() => listaOrzeczen());
export const pobierzWokande = createServerFn({ method: "GET" }).handler(() => listaWokandy());
export const pobierzPodmiotyKrs = createServerFn({ method: "GET" }).handler(() => listaPodmiotowKrs());

export const zlozWniosekKrs = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => wniosekSchema.parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // 1. Sprawdź liczbę dotychczasowych wniosków, aby nadać kolejny numer od 001:
    const { count } = await supabaseAdmin
      .from("krs_wnioski")
      .select("*", { count: "exact", head: true });

    const kolejnyNumer = String((count ?? 0) + 1).padStart(3, "0");
    const nowaSygnatura = `IX KRS ${kolejnyNumer}/26`;

    // 2. Zapisz wniosek z wygenerowaną sygnaturą:
    const { data: row, error } = await supabaseAdmin
      .from("krs_wnioski")
      .insert({
        sygnatura: nowaSygnatura,
        nazwa: data.nazwa.toUpperCase(),
        forma_prawna: data.formaPrawna,
        adres: data.adres,
        miejscowosc: data.miejscowosc.toUpperCase(),
        kapital: data.kapital,
        zarzad: data.zarzad,
        sposob_reprezentacji: data.sposobReprezentacji,
        pkd: data.pkd,
        wnioskodawca: data.wnioskodawca,
        pesel_wnioskodawcy: data.peselWnioskodawcy,
        kontakt: data.kontakt,
      })
      .select("*")
      .single();

    if (error || !row) throw new Error("Nie udało się złożyć wniosku. Spróbuj ponownie.");
    return mapWniosek(row);
  });

export const sprawdzStatusWnioskuKrs = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) =>
    z.object({ sygnatura: z.string().trim().min(8).max(80) }).parse(value),
  )
  .handler(async ({ data }): Promise<PublicznyStatusWnioskuKRS | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("krs_wnioski")
      .select("sygnatura, data_wplywu, nazwa, status, krs_nadany, uzasadnienie_decyzji")
      .eq("sygnatura", data.sygnatura)
      .maybeSingle();
    if (error) throw new Error("Nie udało się sprawdzić stanu sprawy.");
    if (!row) return null;
    return {
      sygnatura: row.sygnatura,
      dataWplywu: row.data_wplywu,
      nazwa: row.nazwa,
      status: row.status as PublicznyStatusWnioskuKRS["status"],
      krsNadany: row.krs_nadany,
      uzasadnienieDecyzji: row.uzasadnienie_decyzji,
    };
  });

export const pobierzWnioskiKrs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("krs_wnioski")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .limit(200);
    if (error) throw new Error("Nie udało się pobrać wniosków KRS.");
    return (data ?? []).map(mapWniosek);
  });

export const dodajAktualnosc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => aktualnoscSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: row, error } = await context.supabase.from("aktualnosci").insert(data).select("*").single();
    if (error || !row) throw new Error("Nie udało się opublikować ogłoszenia.");
    return mapAktualnosc(row);
  });

export const usunAktualnosc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { error } = await context.supabase.from("aktualnosci").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć ogłoszenia.");
    return { ok: true };
  });

export const dodajOrzeczenie = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => orzeczenieSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("orzeczenia")
      .insert({ ...data, status_prawomocnosci: "PRAWOMOCNE" })
      .select("*")
      .single();
    if (error || !row) throw new Error("Nie udało się opublikować orzeczenia.");
    return mapOrzeczenie(row);
  });

export const usunOrzeczenie = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { error } = await context.supabase.from("orzeczenia").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć orzeczenia.");
    return { ok: true };
  });

export const dodajWokande = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => wokandaSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: row, error } = await context.supabase.from("wokanda").insert(data).select("*").single();
    if (error || !row) throw new Error("Nie udało się dodać sprawy do wokandy.");
    return mapWokanda(row);
  });

export const usunWokande = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { error } = await context.supabase.from("wokanda").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć sprawy z wokandy.");
    return { ok: true };
  });

export const dodajPodmiotKrs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => podmiotSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("krs_podmioty")
      .insert({
        ...(data.krs ? { krs: data.krs } : {}),
        nazwa: data.nazwa.toUpperCase(),
        forma_prawna: data.formaPrawna,
        nip: data.nip,
        regon: data.regon,
        adres: data.adres,
        kapital: data.kapital,
        zarzad: data.zarzad,
      })
      .select("*")
      .single();
    if (error || !row) throw new Error("Nie udało się zarejestrować podmiotu. Sprawdź, czy numer KRS jest wolny.");
    return mapPodmiot(row);
  });

export const usunPodmiotKrs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { error } = await context.supabase.from("krs_podmioty").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się wykreślić podmiotu.");
    return { ok: true };
  });

export const zatwierdzWniosekKrs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: krs, error } = await context.supabase.rpc("zatwierdz_wniosek_krs", { _wniosek_id: data.id });
    if (error || !krs) throw new Error("Nie udało się wydać postanowienia o wpisie.");
    return { ok: true, krs };
  });

export const zwrocWniosekKrs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) =>
    z.object({ id: z.string().uuid(), powod: z.string().trim().min(5).max(3000) }).parse(value),
  )
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: rows, error } = await context.supabase
      .from("krs_wnioski")
      .update({ status: "ZWROT WNIOSKU", uzasadnienie_decyzji: data.powod })
      .eq("id", data.id)
      .eq("status", "OCZEKUJE NA ROZPOZNANIE")
      .select("id");
    if (error || !rows?.length) throw new Error("Nie udało się zarządzić zwrotu wniosku.");
    return { ok: true };
  });

export const usunWniosekKrs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { error } = await context.supabase.from("krs_wnioski").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć wniosku z ewidencji.");
    return { ok: true };
  });
