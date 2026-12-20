import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin, assertPracownik } from "@/lib/sad-auth.server";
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
  miejscowosc: z.string().trim().min(2).max(100),
  adres: z.string().trim().min(3).max(300),
  kapital: z.string().trim().min(1).max(100),
  zarzad: z.string().trim().min(2).max(2000),
  sposobReprezentacji: z.string().trim().min(2).max(2000),
  pkd: z.string().trim().min(2).max(4000),
  wnioskodawca: z.string().trim().min(3).max(200),
  peselWnioskodawcy: z.string().trim().min(1, "Wpisz PESEL lub ID postaci").max(20),
  kontakt: z.string().trim().min(3).max(200),
});

/* ---------------- PUBLICZNE ODCZYTY ---------------- */

export const pobierzAktualnosci = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return listaAktualnosci(supabaseAdmin);
});

export const pobierzOrzeczenia = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return listaOrzeczen(supabaseAdmin);
});

export const pobierzWokande = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return listaWokandy(supabaseAdmin);
});

export const pobierzPodmiotyKrs = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return listaPodmiotowKrs(supabaseAdmin);
});

export const zlozWniosekKrs = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => wniosekSchema.parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("krs_wnioski")
      .insert({
        nazwa: data.nazwa.toUpperCase(),
        forma_prawna: data.formaPrawna,
        miejscowosc: data.miejscowosc,
        adres: data.adres,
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

    if (error || !row) throw new Error("Nie udało się zarejestrować wniosku.");
    return mapWniosek(row);
  });

export const sprawdzStatusWnioskuKrs = createServerFn({ method: "GET" })
  .inputValidator((value: unknown) => z.object({ sygnatura: z.string().trim().min(3).max(80) }).parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const clean = data.sygnatura.replace(/\s+/g, " ").trim().toUpperCase();
    const { data: row } = await supabaseAdmin
      .from("krs_wnioski")
      .select("sygnatura, nazwa, status, data_wplywu, krs_nadany, uzasadnienie_decyzji")
      .ilike("sygnatura", clean)
      .maybeSingle();

    if (!row) return null;
    return {
      sygnatura: row.sygnatura,
      nazwa: row.nazwa,
      status: row.status as PublicznyStatusWnioskuKRS,
      dataWplywu: row.data_wplywu,
      krsNadany: row.krs_nadany,
      uzasadnienie: row.uzasadnienie_decyzji,
    };
  });

/* ---------------- OPERACJE PRACOWNIKÓW I ADMINISTRATORA ---------------- */

export const pobierzWnioskiKrsPracownik = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: rows, error } = await context.supabase
      .from("krs_wnioski")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error("Nie udało się pobrać listy wniosków KRS.");
    return (rows ?? []).map(mapWniosek);
  });

export const dodajAktualnosc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => aktualnoscSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("aktualnosci")
      .insert({
        tytul: data.tytul,
        kategoria: data.kategoria,
        skrot: data.skrot,
        autor_id: context.userId,
      })
      .select("*")
      .single();
    if (error || !row) throw new Error("Nie udało się zapisać ogłoszenia.");
    return mapAktualnosc(row);
  });

export const edytujAktualnosc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.extend({
    tytul: z.string().trim().min(3).max(240),
    kategoria: z.string().trim().min(2).max(80),
    skrot: z.string().trim().min(3).max(10_000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...reszta } = data;
    const { error } = await supabaseAdmin.from("aktualnosci").update(reszta).eq("id", id);
    if (error) throw new Error("Błąd zapisu edycji ogłoszenia.");
    return { ok: true };
  });

export const usunAktualnosc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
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
      .insert({
        sygnatura: data.sygnatura,
        data_orzeczenia: data.data_orzeczenia,
        wydzial: data.wydzial,
        rodzaj: data.rodzaj,
        sedzia: data.sedzia,
        przedmiot: data.przedmiot,
        sentencja: data.sentencja,
        uzasadnienie: data.uzasadnienie,
        autor_id: context.userId,
      })
      .select("*")
      .single();
    if (error || !row) throw new Error("Nie udało się zapisać orzeczenia.");
    return mapOrzeczenie(row);
  });

export const edytujOrzeczenie = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.extend({
    sygnatura: z.string().trim().min(3).max(80),
    data_orzeczenia: z.string().trim().min(3).max(100),
    wydzial: z.string().trim().min(2).max(120),
    rodzaj: z.enum(["Wyrok", "Postanowienie"]),
    sedzia: z.string().trim().min(2).max(240),
    przedmiot: z.string().trim().min(3).max(500),
    sentencja: z.string().trim().min(3).max(30_000),
    uzasadnienie: z.string().trim().max(100_000).default(""),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...reszta } = data;
    const { error } = await supabaseAdmin.from("orzeczenia").update(reszta).eq("id", id);
    if (error) throw new Error("Błąd zapisu edycji orzeczenia.");
    return { ok: true };
  });

export const usunOrzeczenie = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("orzeczenia").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć orzeczenia.");
    return { ok: true };
  });

export const dodajWokande = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => wokandaSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("wokanda")
      .insert({
        sygnatura: data.sygnatura,
        data: data.data,
        godzina: data.godzina,
        sala: data.sala,
        wydzial: data.wydzial,
        przewodniczacy: data.przewodniczacy,
        rodzaj_sprawy: data.rodzaj_sprawy,
        autor_id: context.userId,
      })
      .select("*")
      .single();
    if (error || !row) throw new Error("Nie udało się zapisać sprawy na wokandzie.");
    return mapWokanda(row);
  });

export const edytujWokande = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.extend({
    sygnatura: z.string().trim().min(3).max(80),
    data: z.string().date(),
    godzina: z.string().regex(/^\d{2}:\d{2}/),
    sala: z.string().trim().min(1).max(100),
    wydzial: z.string().trim().min(2).max(120),
    przewodniczacy: z.string().trim().min(2).max(240),
    rodzaj_sprawy: z.string().trim().min(2).max(500),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPracownik(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...reszta } = data;
    const { error } = await supabaseAdmin.from("wokanda").update(reszta).eq("id", id);
    if (error) throw new Error("Błąd zapisu edycji wokandy.");
    return { ok: true };
  });

export const usunWokande = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => idSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("wokanda").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć sprawy z wokandy.");
    return { ok: true };
  });

export const dodajPodmiotKrs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => podmiotSchema.parse(value))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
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
    await assertAdmin(context.supabase, context.userId);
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
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("krs_wnioski").delete().eq("id", data.id);
    if (error) throw new Error("Nie udało się usunąć wniosku z ewidencji.");
    return { ok: true };
  });
