import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type {
  AktualnoscItem,
  OrzeczenieItem,
  PodmiotKRS,
  WniosekKRS,
  WokandaItem,
} from "@/lib/sad.types";

type AktualnoscRow = Database["public"]["Tables"]["aktualnosci"]["Row"];
type OrzeczenieRow = Database["public"]["Tables"]["orzeczenia"]["Row"];
type WokandaRow = Database["public"]["Tables"]["wokanda"]["Row"];
type PodmiotRow = Database["public"]["Tables"]["krs_podmioty"]["Row"];
type WniosekRow = Database["public"]["Tables"]["krs_wnioski"]["Row"];

function publicSupabase() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Brak konfiguracji połączenia z bazą.");

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export function mapAktualnosc(row: AktualnoscRow): AktualnoscItem {
  return { id: row.id, tytul: row.tytul, data: row.data, kategoria: row.kategoria, skrot: row.skrot };
}

export function mapOrzeczenie(row: OrzeczenieRow): OrzeczenieItem {
  return {
    id: row.id,
    sygnatura: row.sygnatura,
    data_orzeczenia: row.data_orzeczenia,
    wydzial: row.wydzial,
    rodzaj: row.rodzaj as OrzeczenieItem["rodzaj"],
    status_prawomocnosci: row.status_prawomocnosci as OrzeczenieItem["status_prawomocnosci"],
    sedzia: row.sedzia,
    protokolant: row.protokolant,
    tryb: row.tryb as OrzeczenieItem["tryb"],
    strony: row.strony,
    przedmiot: row.przedmiot,
    sentencja: row.sentencja,
    uzasadnienie: row.uzasadnienie,
  };
}

export function mapWokanda(row: WokandaRow): WokandaItem {
  return {
    id: row.id,
    sygnatura: row.sygnatura,
    data: row.data,
    godzina: row.godzina,
    sala: row.sala,
    wydzial: row.wydzial,
    przewodniczacy: row.przewodniczacy,
    rodzaj_sprawy: row.rodzaj_sprawy,
  };
}

export function mapPodmiot(row: PodmiotRow): PodmiotKRS {
  return {
    id: row.id,
    krs: row.krs,
    nazwa: row.nazwa,
    formaPrawna: row.forma_prawna,
    nip: row.nip,
    regon: row.regon,
    miejscowosc: row.miejscowosc,
    adres: row.adres,
    kapital: row.kapital,
    zarzad: row.zarzad,
    sposobReprezentacji: row.sposob_reprezentacji,
    pkd: row.pkd,
    dataRejestracji: row.data_rejestracji,
    status: row.status as PodmiotKRS["status"],
  };
}

export function mapWniosek(row: WniosekRow): WniosekKRS {
  return {
    id: row.id,
    sygnatura: row.sygnatura,
    dataWplywu: row.data_wplywu,
    nazwa: row.nazwa,
    formaPrawna: row.forma_prawna,
    adres: row.adres,
    miejscowosc: row.miejscowosc,
    kapital: row.kapital,
    zarzad: row.zarzad,
    sposobReprezentacji: row.sposob_reprezentacji,
    pkd: row.pkd,
    wnioskodawca: row.wnioskodawca,
    peselWnioskodawcy: row.pesel_wnioskodawcy,
    kontakt: row.kontakt,
    oplataSadowa: row.oplata_sadowa,
    status: row.status as WniosekKRS["status"],
    krsNadany: row.krs_nadany,
    uzasadnienieDecyzji: row.uzasadnienie_decyzji,
  };
}

export async function listaAktualnosci(): Promise<AktualnoscItem[]> {
  const { data, error } = await publicSupabase()
    .from("aktualnosci")
    .select("id, tytul, data, kategoria, skrot, created_at")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(200);
  if (error) throw new Error("Nie udało się pobrać aktualności.");
  return (data ?? []).map(mapAktualnosc);
}

export async function listaOrzeczen(): Promise<OrzeczenieItem[]> {
  const { data, error } = await publicSupabase()
    .from("orzeczenia")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(200);
  if (error) throw new Error("Nie udało się pobrać orzeczeń.");
  return (data ?? []).map(mapOrzeczenie);
}

export async function listaWokandy(): Promise<WokandaItem[]> {
  const { data, error } = await publicSupabase()
    .from("wokanda")
    .select("*")
    .order("data")
    .order("godzina")
    .order("id")
    .limit(500);
  if (error) throw new Error("Nie udało się pobrać wokandy.");
  return (data ?? []).map(mapWokanda);
}

export async function listaPodmiotowKrs(): Promise<PodmiotKRS[]> {
  const { data, error } = await publicSupabase()
    .from("krs_podmioty")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(200);
  if (error) throw new Error("Nie udało się pobrać rejestru KRS.");
  return (data ?? []).map(mapPodmiot);
}
