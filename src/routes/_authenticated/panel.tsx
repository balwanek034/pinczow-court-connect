import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarDays,
  Gavel,
  LogOut,
  Megaphone,
  ShieldCheck,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  Mail,
  Building2,
  Clock,
  XCircle,
  Check,
} from "lucide-react";
import { useNoweZapytania } from "@/lib/zapytania-licznik";
import { PageShell } from "@/components/court/PageShell";
import { useWyloguj } from "@/components/court/UserMenu";
import { NAZWY_ROL, useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({
    meta: [
      { title: "Panel pracownika – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu" },
      { name: "description", content: "Panel wewnętrzny pracownika Sądu Rejonowego Poznań – Stare Miasto w Poznaniu." },
      { property: "og:title", content: "Panel pracownika – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu" },
      { property: "og:description", content: "Panel wewnętrzny pracownika sądu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Panel,
});

const KAFEL =
  "flex items-center gap-3 bg-surface p-4 font-serif text-primary transition-colors hover:bg-primary hover:text-primary-foreground";

interface WokandaItem {
  id: string;
  sygnatura: string;
  data: string;
  godzina: string;
  sala: string;
  wydzial: string;
  przewodniczacy: string;
  rodzaj_sprawy: string;
}

interface AktualnoscItem {
  id: string;
  tytul: string;
  data: string;
  kategoria: string;
  skrot: string;
}

export interface OrzeczenieItem {
  id: string;
  sygnatura: string;
  data_orzeczenia: string;
  wydzial: string;
  rodzaj: "Wyrok" | "Postanowienie";
  status_prawomocnosci?: string;
  sedzia: string;
  tytul: string;
  sentencja: string;     // RUBRYKA 1: Wyrok / Sentencja
  uzasadnienie: string;  // RUBRYKA 2: Uzasadnienie
  teza?: string;
}

export interface PodmiotKRSItem {
  id: string;
  krs: string;
  nazwa: string;
  formaPrawna: string;
  nip: string;
  regon: string;
  adres: string;
  kapital: string;
  zarzad: string;
  dataRejestracji: string;
  status: "AKTYWNY" | "W LIKWIDACJI" | "WYKREŚLONY";
}

export interface WniosekKRSItem {
  id: string;
  sygnatura: string;
  dataWplywu: string;
  nazwa: string;
  formaPrawna: string;
  adres: string;
  kapital: string;
  zarzad: string;
  wnioskodawca: string;
  kontakt: string;
  oplataSadowa: string;
  status: "OCZEKUJE NA ROZPOZNANIE" | "WPISANY DO KRS" | "ZWROT WNIOSKU";
  krsNadany?: string;
  uzasadnienieDecyzji?: string;
}

function Panel() {
  const { profil, user, role, isAdmin, isPracownik, loading } = useAuth();
  const wyloguj = useWyloguj();
  const noweZapytania = useNoweZapytania();

  const [aktywnaZakladka, setAktywnaZakladka] = useState<"orzecznictwo" | "wokanda" | "aktualnosci" | "krs">("orzecznictwo");

  // Wokanda
  const [wokandy, setWokandy] = useState<WokandaItem[]>([]);
  const [sygnatura, setSygnatura] = useState("");
  const [dataSprawy, setDataSprawy] = useState("");
  const [godzina, setGodzina] = useState("");
  const [sala, setSala] = useState("");
  const [wydzial, setWydzial] = useState("I Wydział Cywilny");
  const [sedzia, setSedzia] = useState("");
  const [rodzajSprawy, setRodzajSprawy] = useState("");

  // Ogłoszenia
  const [aktualnosci, setAktualnosci] = useState<AktualnoscItem[]>([]);
  const [tytul, setTytul] = useState("");
  const [kategoria, setKategoria] = useState("Komunikat");
  const [skrot, setSkrot] = useState("");

  // Orzecznictwo z osobnymi rubrykami
  const [orzeczenia, setOrzeczenia] = useState<OrzeczenieItem[]>([]);
  const [orzSygnatura, setOrzSygnatura] = useState("");
  const [orzData, setOrzData] = useState("");
  const [orzWydzial, setOrzWydzial] = useState("I Wydział Cywilny");
  const [orzRodzaj, setOrzRodzaj] = useState<"Wyrok" | "Postanowienie">("Wyrok");
  const [orzSedzia, setOrzSedzia] = useState("");
  const [orzTytul, setOrzTytul] = useState("");
  const [orzSentencja, setOrzSentencja] = useState("");
  const [orzUzasadnienie, setOrzUzasadnienie] = useState("");

  // KRS - Zarejestrowane podmioty i wnioski
  const [krsLista, setKrsLista] = useState<PodmiotKRSItem[]>([]);
  const [krsWnioski, setKrsWnioski] = useState<WniosekKRSItem[]>([]);
  const [krsNumer, setKrsNumer] = useState("");
  const [krsNazwa, setKrsNazwa] = useState("");
  const [krsForma, setKrsForma] = useState("Spółka z ograniczoną odpowiedzialnością");
  const [krsNip, setKrsNip] = useState("");
  const [krsRegon, setKrsRegon] = useState("");
  const [krsAdres, setKrsAdres] = useState("");
  const [krsKapital, setKrsKapital] = useState("50 000,00 PLN");
  const [krsZarzad, setKrsZarzad] = useState("");

  const [sukcesKomunikat, setSukcesKomunikat] = useState<string | null>(null);

  useEffect(() => {
    try {
      const zapisaneWokandy = localStorage.getItem("sad_wokanda");
      if (zapisaneWokandy) setWokandy(JSON.parse(zapisaneWokandy));

      const zapisaneAktualnosci = localStorage.getItem("sad_aktualnosci");
      if (zapisaneAktualnosci) setAktualnosci(JSON.parse(zapisaneAktualnosci));

      const zapisaneOrzeczenia = localStorage.getItem("sad_orzeczenia");
      if (zapisaneOrzeczenia) setOrzeczenia(JSON.parse(zapisaneOrzeczenia));

      const zapisaneKrs = localStorage.getItem("sad_krs");
      if (zapisaneKrs) setKrsLista(JSON.parse(zapisaneKrs));

      const zapisaneWnioski = localStorage.getItem("sad_krs_wnioski");
      if (zapisaneWnioski) setKrsWnioski(JSON.parse(zapisaneWnioski));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Obsługa orzecznictwa
  const handleDodajOrzeczenie = (e: React.FormEvent) => {
    e.preventDefault();
    const nowe: OrzeczenieItem = {
      id: Date.now().toString(),
      sygnatura: orzSygnatura.trim(),
      data_orzeczenia: orzData.trim(),
      wydzial: orzWydzial,
      rodzaj: orzRodzaj,
      status_prawomocnosci: "PRAWOMOCNE",
      sedzia: orzSedzia.trim(),
      tytul: orzTytul.trim(),
      sentencja: orzSentencja.trim(),
      uzasadnienie: orzUzasadnienie.trim(),
    };

    const lista = [nowe, ...orzeczenia];
    setOrzeczenia(lista);
    localStorage.setItem("sad_orzeczenia", JSON.stringify(lista));

    setOrzSygnatura("");
    setOrzData("");
    setOrzSedzia("");
    setOrzTytul("");
    setOrzSentencja("");
    setOrzUzasadnienie("");
    setSukcesKomunikat("Orzeczenie zostało pomyślnie opublikowane w Portalu Orzeczeń.");
  };

  const handleUsunOrzeczenie = (id: string) => {
    if (!confirm("Czy na pewno chcesz usunąć to orzeczenie?")) return;
    const lista = orzeczenia.filter((o) => o.id !== id);
    setOrzeczenia(lista);
    localStorage.setItem("sad_orzeczenia", JSON.stringify(lista));
  };

  // Obsługa wokandy
  const handleDodajWokande = (e: React.FormEvent) => {
    e.preventDefault();
    const nowa: WokandaItem = {
      id: Date.now().toString(),
      sygnatura,
      data: dataSprawy,
      godzina,
      sala,
      wydzial,
      przewodniczacy: sedzia,
      rodzaj_sprawy: rodzajSprawy,
    };

    const lista = [nowa, ...wokandy];
    setWokandy(lista);
    localStorage.setItem("sad_wokanda", JSON.stringify(lista));

    setSygnatura("");
    setDataSprawy("");
    setGodzina("");
    setSala("");
    setSedzia("");
    setRodzajSprawy("");
    setSukcesKomunikat("Sprawa została pomyślnie dodana do wokandy.");
  };

  const handleUsunWokande = (id: string) => {
    if (!confirm("Czy na pewno chcesz usunąć tę sprawę z wokandy?")) return;
    const lista = wokandy.filter((w) => w.id !== id);
    setWokandy(lista);
    localStorage.setItem("sad_wokanda", JSON.stringify(lista));
  };

  // Obsługa ogłoszeń
  const handleDodajAktualnosc = (e: React.FormEvent) => {
    e.preventDefault();
    const nowa: AktualnoscItem = {
      id: Date.now().toString(),
      tytul,
      data: new Date().toLocaleDateString("pl-PL"),
      kategoria,
      skrot,
    };

    const lista = [nowa, ...aktualnosci];
    setAktualnosci(lista);
    localStorage.setItem("sad_aktualnosci", JSON.stringify(lista));

    setTytul("");
    setSkrot("");
    setSukcesKomunikat("Ogłoszenie zostało pomyślnie opublikowane.");
  };

  const handleUsunAktualnosc = (id: string) => {
    if (!confirm("Czy na pewno chcesz usunąć to ogłoszenie?")) return;
    const lista = aktualnosci.filter((a) => a.id !== id);
    setAktualnosci(lista);
    localStorage.setItem("sad_aktualnosci", JSON.stringify(lista));
  };

  // Obsługa KRS - ręczne dodanie
  const handleDodajKRS = (e: React.FormEvent) => {
    e.preventDefault();
    const wygenerowanyNumer = "0000" + Math.floor(100000 + Math.random() * 900000).toString();
    const nowyPodmiot: PodmiotKRSItem = {
      id: Date.now().toString(),
      krs: krsNumer.trim() || wygenerowanyNumer,
      nazwa: krsNazwa.trim().toUpperCase(),
      formaPrawna: krsForma,
      nip: krsNip.trim(),
      regon: krsRegon.trim(),
      adres: krsAdres.trim(),
      kapital: krsKapital.trim() || "50 000,00 PLN",
      zarzad: krsZarzad.trim(),
      dataRejestracji: new Date().toLocaleDateString("pl-PL"),
      status: "AKTYWNY",
    };

    const lista = [nowyPodmiot, ...krsLista];
    setKrsLista(lista);
    localStorage.setItem("sad_krs", JSON.stringify(lista));

    setKrsNumer("");
    setKrsNazwa("");
    setKrsNip("");
    setKrsRegon("");
    setKrsAdres("");
    setKrsKapital("50 000,00 PLN");
    setKrsZarzad("");
    setSukcesKomunikat("Podmiot został pomyślnie zarejestrowany w Krajowym Rejestrze Sądowym!");
  };

  const handleUsunKRS = (id: string) => {
    if (!confirm("Czy na pewno chcesz wykreślić ten podmiot z rejestru KRS?")) return;
    const lista = krsLista.filter((item) => item.id !== id);
    setKrsLista(lista);
    localStorage.setItem("sad_krs", JSON.stringify(lista));
  };

  // Obsługa wniosków rejestracyjnych (Referendarz Sądowy)
  const handleWpiszDoKRS = (wniosek: WniosekKRSItem) => {
    const nowyKrs = "0000" + Math.floor(100000 + Math.random() * 900000).toString();
    const nip = "77" + Math.floor(10000000 + Math.random() * 90000000).toString();
    const regon = "38" + Math.floor(1000000 + Math.random() * 9000000).toString();

    // 1. Zaktualizuj stan wniosku
    const zaktualizowaneWnioski = krsWnioski.map((w) =>
      w.id === wniosek.id
        ? {
            ...w,
            status: "WPISANY DO KRS" as const,
            krsNadany: nowyKrs,
            uzasadnienieDecyzji: "Postanowieniem referendarza sądowego orzeczono o wpisie podmiotu do rejestru przedsiębiorców.",
          }
        : w
    );
    setKrsWnioski(zaktualizowaneWnioski);
    localStorage.setItem("sad_krs_wnioski", JSON.stringify(zaktualizowaneWnioski));

    // 2. Dodaj spółkę do bazy publicznej KRS
    const nowaSpolka: PodmiotKRSItem = {
      id: Date.now().toString(),
      krs: nowyKrs,
      nazwa: wniosek.nazwa,
      formaPrawna: wniosek.formaPrawna,
      nip,
      regon,
      adres: wniosek.adres,
      kapital: wniosek.kapital,
      zarzad: wniosek.zarzad,
      dataRejestracji: new Date().toLocaleDateString("pl-PL"),
      status: "AKTYWNY",
    };
    const nowaListaKRS = [nowaSpolka, ...krsLista];
    setKrsLista(nowaListaKRS);
    localStorage.setItem("sad_krs", JSON.stringify(nowaListaKRS));

    setSukcesKomunikat(`Wydano postanowienie o rejestracji podmiotu ${wniosek.nazwa} (Numer KRS: ${nowyKrs})!`);
  };

  const handleZwrocWniosek = (wniosek: WniosekKRSItem) => {
    const powod = prompt(
      "Podaj powód zwrotu wniosku (braki formalne):",
      "Brak uiszczenia opłaty sądowej oraz brak oświadczenia członków zarządu o wniesieniu wkładów na kapitał zakładowy."
    );
    if (!powod) return;

    const zaktualizowaneWnioski = krsWnioski.map((w) =>
      w.id === wniosek.id
        ? {
            ...w,
            status: "ZWROT WNIOSKU" as const,
            uzasadnienieDecyzji: powod,
          }
        : w
    );
    setKrsWnioski(zaktualizowaneWnioski);
    localStorage.setItem("sad_krs_wnioski", JSON.stringify(zaktualizowaneWnioski));
    setSukcesKomunikat(`Zarządzono zwrot wniosku ${wniosek.sygnatura} z powodu braków formalnych.`);
  };

  const handleUsunWniosekZKolejki = (id: string) => {
    if (!confirm("Czy na pewno chcesz usunąć tę sprawę z ewidencji wpływających wniosków?")) return;
    const lista = krsWnioski.filter((w) => w.id !== id);
    setKrsWnioski(lista);
    localStorage.setItem("sad_krs_wnioski", JSON.stringify(lista));
  };

  if (loading) {
    return (
      <PageShell crumbs={["Panel pracownika"]} title="Panel pracownika">
        <p className="text-sm">Wczytywanie…</p>
      </PageShell>
    );
  }

  if (!isPracownik) {
    return (
      <PageShell crumbs={["Panel pracownika"]} title="Brak uprawnień">
        <p className="mb-4 text-sm">Twoje konto nie ma uprawnień pracownika sądu.</p>
        <button
          onClick={() => void wyloguj()}
          className="bg-primary px-4 py-2 text-sm font-bold uppercase text-primary-foreground"
        >
          Wyloguj się
        </button>
      </PageShell>
    );
  }

  const oczekujaceWnioski = krsWnioski.filter((w) => w.status === "OCZEKUJE NA ROZPOZNANIE").length;

  return (
    <PageShell crumbs={["Panel pracownika"]} title="Panel pracownika">
      {/* Nagłówek pracownika */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-surface p-4">
        <div>
          <p className="font-serif text-lg text-primary">Witaj, {profil?.full_name || user?.email}</p>
          <p className="text-xs text-muted-foreground">
            {profil?.stanowisko || "Pracownik"} · uprawnienia: {role.map((r) => NAZWY_ROL[r]).join(", ")}
          </p>
        </div>
        <button
          onClick={() => void wyloguj()}
          className="inline-flex items-center gap-2 border border-primary px-3 py-1.5 text-xs font-bold uppercase text-primary hover:bg-primary hover:text-primary-foreground"
        >
          <LogOut className="h-4 w-4" /> Wyloguj
        </button>
      </div>

      {/* Skróty */}
      {noweZapytania > 0 && (
        <Link
          to="/korespondencja"
          className="mb-4 flex items-center gap-2 border-l-4 border-primary bg-notice p-3 text-sm text-notice-foreground hover:underline"
        >
          <Mail className="h-4 w-4" />
          <b>Masz {noweZapytania} {noweZapytania === 1 ? "zapytanie" : "zapytań"} od obywateli czekających na odpowiedź.</b>
          Kliknij, aby odczytać.
        </Link>
      )}

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link to="/korespondencja" className={KAFEL}>
          <Mail className="h-7 w-7" /> Korespondencja z obywatelami
          {noweZapytania > 0 && (
            <span className="ml-auto bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{noweZapytania} nowe</span>
          )}
        </Link>
        {isAdmin && (
          <Link to="/admin" className={KAFEL}>
            <ShieldCheck className="h-7 w-7" /> Panel administratora – konta
          </Link>
        )}
        <Link to="/krs" className={KAFEL}>
          <Building2 className="h-7 w-7" /> Portal KRS (Wyszukiwarka i Wnioski)
          {oczekujaceWnioski > 0 && (
            <span className="ml-auto bg-amber-600 px-2 py-0.5 text-xs font-bold text-white">{oczekujaceWnioski} do rozpoznania</span>
          )}
        </Link>
        <Link to="/orzecznictwo" className={KAFEL}>
          <FileText className="h-7 w-7" /> Przejdź do Portalu Orzeczeń
        </Link>
        <Link to="/wokanda" className={KAFEL}>
          <CalendarDays className="h-7 w-7" /> Przejdź do publicznej wokandy
        </Link>
        <Link to="/aktualnosci" className={KAFEL}>
          <Megaphone className="h-7 w-7" /> Przejdź do publicznych aktualności
        </Link>
      </div>

      {/* Komunikat o sukcesie */}
      {sukcesKomunikat && (
        <div className="mb-6 flex items-center gap-2 border border-green-600 bg-green-50 p-3 text-xs text-green-900">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <span>{sukcesKomunikat}</span>
        </div>
      )}

      {/* Zakładki */}
      <div className="mb-6 flex flex-wrap border-b border-border">
        <button
          onClick={() => {
            setAktywnaZakladka("orzecznictwo");
            setSukcesKomunikat(null);
          }}
          className={`px-4 py-2 font-serif text-sm font-bold transition-colors ${
            aktywnaZakladka === "orzecznictwo"
              ? "border-b-2 border-primary bg-surface text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Zarządzanie orzecznictwem
        </button>
        <button
          onClick={() => {
            setAktywnaZakladka("krs");
            setSukcesKomunikat(null);
          }}
          className={`px-4 py-2 font-serif text-sm font-bold transition-colors ${
            aktywnaZakladka === "krs"
              ? "border-b-2 border-primary bg-surface text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Krajowy Rejestr Sądowy (KRS)
          {oczekujaceWnioski > 0 && (
            <span className="ml-2 rounded-full bg-amber-600 px-1.5 py-0.2 text-[10px] text-white">
              {oczekujaceWnioski}
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setAktywnaZakladka("wokanda");
            setSukcesKomunikat(null);
          }}
          className={`px-4 py-2 font-serif text-sm font-bold transition-colors ${
            aktywnaZakladka === "wokanda"
              ? "border-b-2 border-primary bg-surface text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Zarządzanie wokandą
        </button>
        <button
          onClick={() => {
            setAktywnaZakladka("aktualnosci");
            setSukcesKomunikat(null);
          }}
          className={`px-4 py-2 font-serif text-sm font-bold transition-colors ${
            aktywnaZakladka === "aktualnosci"
              ? "border-b-2 border-primary bg-surface text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Zarządzanie ogłoszeniami
        </button>
      </div>

      {/* ZARZĄDZANIE ORZECZNICTWEM */}
      {aktywnaZakladka === "orzecznictwo" && (
        <div className="space-y-6">
          <form onSubmit={handleDodajOrzeczenie} className="border border-border bg-surface p-4">
            <h3 className="mb-4 font-serif text-base font-bold text-primary">Dodaj orzeczenie do bazy sądu</h3>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Sygnatura akt</label>
                <input
                  type="text"
                  required
                  placeholder="np. I C 145/26"
                  value={orzSygnatura}
                  onChange={(e) => setOrzSygnatura(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Data orzeczenia</label>
                <input
                  type="text"
                  required
                  placeholder="np. 31 lipca 2025 roku"
                  value={orzData}
                  onChange={(e) => setOrzData(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Rodzaj orzeczenia</label>
                <select
                  value={orzRodzaj}
                  onChange={(e) => setOrzRodzaj(e.target.value as any)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                >
                  <option value="Wyrok">Wyrok</option>
                  <option value="Postanowienie">Postanowienie</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Wydział sądu</label>
                <select
                  value={orzWydzial}
                  onChange={(e) => setOrzWydzial(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                >
                  <option value="I Wydział Cywilny">I Wydział Cywilny</option>
                  <option value="II Wydział Cywilny">II Wydział Cywilny</option>
                  <option value="III Wydział Karny">III Wydział Karny</option>
                  <option value="IV Wydział Rodzinny i Nieletnich">IV Wydział Rodzinny i Nieletnich</option>
                  <option value="V Wydział Ksiąg Wieczystych">V Wydział Ksiąg Wieczystych</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Sędzia / Skład orzekający</label>
                <input
                  type="text"
                  required
                  placeholder="np. sędzia Grzegorz Machynia"
                  value={orzSedzia}
                  onChange={(e) => setOrzSedzia(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-3">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Tytuł / Przedmiot orzeczenia</label>
                <input
                  type="text"
                  required
                  placeholder="np. o zapłatę i odszkodowanie przeciwko Miastu Poznań"
                  value={orzTytul}
                  onChange={(e) => setOrzTytul(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              {/* RUBRYKA 1: WYROK / SENTENCJA */}
              <div className="sm:col-span-2 md:col-span-3">
                <label className="mb-1 block text-xs font-bold uppercase text-primary">
                  1. Sentencja orzeczenia (treść rozstrzygnięcia / wyrok):
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Wpisz treść rozstrzygnięcia, np.:&#10;1. Zasądza od pozwanego na rzecz powoda kwotę 25 000 zł...&#10;2. Oddala powództwo w pozostałym zakresie..."
                  value={orzSentencja}
                  onChange={(e) => setOrzSentencja(e.target.value)}
                  className="w-full border border-border bg-background p-2.5 font-serif text-sm"
                />
              </div>

              {/* RUBRYKA 2: UZASADNIENIE */}
              <div className="sm:col-span-2 md:col-span-3">
                <label className="mb-1 block text-xs font-bold uppercase text-primary">
                  2. Uzasadnienie orzeczenia:
                </label>
                <textarea
                  rows={6}
                  placeholder="Wpisz pełne uzasadnienie faktyczne i prawne wyroku lub postanowienia..."
                  value={orzUzasadnienie}
                  onChange={(e) => setOrzUzasadnienie(e.target.value)}
                  className="w-full border border-border bg-background p-2.5 font-serif text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-bold uppercase text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Opublikuj orzeczenie w Portalu Orzeczeń
            </button>
          </form>

          <div className="border border-border bg-surface p-4">
            <h3 className="mb-3 font-serif text-base font-bold text-primary">
              Baza opublikowanych orzeczeń ({orzeczenia.length})
            </h3>
            {orzeczenia.length === 0 ? (
              <p className="text-xs text-muted-foreground">Brak wprowadzonych orzeczeń w bazie.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted/40 font-bold uppercase text-muted-foreground">
                    <tr>
                      <th className="p-2">Sygnatura</th>
                      <th className="p-2">Data</th>
                      <th className="p-2">Rodzaj</th>
                      <th className="p-2">Wydział</th>
                      <th className="p-2">Przedmiot</th>
                      <th className="p-2 text-right">Akcja</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orzeczenia.map((o) => (
                      <tr key={o.id} className="hover:bg-muted/20">
                        <td className="p-2 font-bold text-primary">{o.sygnatura}</td>
                        <td className="p-2">{o.data_orzeczenia}</td>
                        <td className="p-2 font-semibold">{o.rodzaj}</td>
                        <td className="p-2">{o.wydzial}</td>
                        <td className="p-2 max-w-xs truncate">{o.tytul}</td>
                        <td className="p-2 text-right">
                          <button
                            onClick={() => handleUsunOrzeczenie(o.id)}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline font-bold"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Usuń
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ZARZĄDZANIE KRS */}
      {aktywnaZakladka === "krs" && (
        <div className="space-y-6">
          {/* SEKCJA 1: WPŁYWAJĄCE WNIOSKI REJESTRACYJNE (REFERENDARZ KRS) */}
          <div className="border border-border bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-base font-bold text-primary">
                  Wpływające wnioski o rejestrację spółek i podmiotów (VIII Ns-Rej.KRS)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Elektroniczne wnioski złożone przez obywateli wymagające rozstrzygnięcia referendarza sądowego.
                </p>
              </div>
              <span className="rounded bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                Wpływ: {krsWnioski.length}
              </span>
            </div>

            {krsWnioski.length === 0 ? (
              <p className="border border-border bg-background p-4 text-xs text-muted-foreground">
                Brak oczekujących wniosków rejestracyjnych w kolejce sądu.
              </p>
            ) : (
              <div className="space-y-3">
                {krsWnioski.map((w) => (
                  <div key={w.id} className="border border-border bg-background p-4 text-xs shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary">{w.sygnatura}</span>
                        <span className="text-muted-foreground">· Wpływ: {w.dataWplywu}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 font-bold ${
                          w.status === "OCZEKUJE NA ROZPOZNANIE"
                            ? "bg-amber-100 text-amber-900"
                            : w.status === "WPISANY DO KRS"
                            ? "bg-green-100 text-green-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div>
                        <span className="font-semibold text-muted-foreground">Firma podmiotu:</span>{" "}
                        <span className="font-bold">{w.nazwa}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-muted-foreground">Forma prawna:</span> {w.formaPrawna}
                      </div>
                      <div>
                        <span className="font-semibold text-muted-foreground">Siedziba i adres:</span> {w.adres}
                      </div>
                      <div>
                        <span className="font-semibold text-muted-foreground">Kapitał zakładowy:</span> {w.kapital}
                      </div>
                      <div className="sm:col-span-2">
                        <span className="font-semibold text-muted-foreground">Reprezentacja / Zarząd:</span> {w.zarzad}
                      </div>
                      <div className="sm:col-span-2">
                        <span className="font-semibold text-muted-foreground">Wnioskodawca:</span> {w.wnioskodawca} ({w.kontakt})
                      </div>
                      <div className="sm:col-span-2">
                        <span className="font-semibold text-muted-foreground">Opłata sądowa:</span> {w.oplataSadowa}
                      </div>
                      {w.uzasadnienieDecyzji && (
                        <div className="sm:col-span-2 rounded border border-border bg-muted/40 p-2 italic text-muted-foreground">
                          <b>Rozstrzygnięcie sądu:</b> {w.uzasadnienieDecyzji}
                          {w.krsNadany && (
                            <span className="ml-2 font-mono font-bold text-primary">
                              (Nadany KRS: {w.krsNadany})
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      {w.status === "OCZEKUJE NA ROZPOZNANIE" ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleWpiszDoKRS(w)}
                            className="inline-flex items-center gap-1.5 bg-green-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-800"
                          >
                            <Check className="h-3.5 w-3.5" /> Postanowienie o wpisie do KRS
                          </button>
                          <button
                            onClick={() => handleZwrocWniosek(w)}
                            className="inline-flex items-center gap-1.5 border border-red-600 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Zarządzenie o zwrocie wniosku (braki)
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] italic text-muted-foreground">
                          Sprawa zakończona orzeczeniem referendarza sądowego.
                        </span>
                      )}

                      <button
                        onClick={() => handleUsunWniosekZKolejki(w.id)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Usuń z ewidencji
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SEKCJA 2: RĘCZNY FORMULARZ WPISU DO KRS */}
          <form onSubmit={handleDodajKRS} className="border border-border bg-surface p-4">
            <h3 className="mb-4 font-serif text-base font-bold text-primary">
              Bezpośredni wpis podmiotu do rejestru przedsiębiorców (pominięcie kolejki)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Firma / Pełna nazwa podmiotu</label>
                <input
                  type="text"
                  required
                  placeholder="np. WIELKOPOLSKA SPEDYCJA SP. Z O.O."
                  value={krsNazwa}
                  onChange={(e) => setKrsNazwa(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Forma prawna</label>
                <select
                  value={krsForma}
                  onChange={(e) => setKrsForma(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                >
                  <option value="Spółka z ograniczoną odpowiedzialnością">Spółka z o.o.</option>
                  <option value="Spółka Akcyjna">Spółka Akcyjna (S.A.)</option>
                  <option value="Spółka Jawna">Spółka Jawna (Sp.j.)</option>
                  <option value="Spółka Komandytowa">Spółka Komandytowa (Sp.k.)</option>
                  <option value="Fundacja">Fundacja</option>
                  <option value="Stowarzyszenie">Stowarzyszenie</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Numer KRS (opcjonalnie)</label>
                <input
                  type="text"
                  placeholder="np. 0000849201 (puste = losowy)"
                  value={krsNumer}
                  onChange={(e) => setKrsNumer(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Numer NIP</label>
                <input
                  type="text"
                  required
                  placeholder="np. 7773249102"
                  value={krsNip}
                  onChange={(e) => setKrsNip(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Numer REGON</label>
                <input
                  type="text"
                  required
                  placeholder="np. 389124019"
                  value={krsRegon}
                  onChange={(e) => setKrsRegon(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm font-mono"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Siedziba i dokładny adres</label>
                <input
                  type="text"
                  required
                  placeholder="np. ul. Półwiejska 12/4, 61-851 Poznań"
                  value={krsAdres}
                  onChange={(e) => setKrsAdres(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Wysokość kapitału zakładowego</label>
                <input
                  type="text"
                  placeholder="np. 50 000,00 PLN"
                  value={krsKapital}
                  onChange={(e) => setKrsKapital(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-3">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">
                  Zarząd / Sposób reprezentacji podmiotu
                </label>
                <input
                  type="text"
                  required
                  placeholder="np. Jan Kowalski – Prezes Zarządu, Anna Nowak – Wiceprezes Zarządu"
                  value={krsZarzad}
                  onChange={(e) => setKrsZarzad(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-bold uppercase text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Zarejestruj podmiot w KRS
            </button>
          </form>

          {/* SEKCJA 3: TABELA ZAREJESTROWANYCH PODMIOTÓW */}
          <div className="border border-border bg-surface p-4">
            <h3 className="mb-3 font-serif text-base font-bold text-primary">
              Wykaz zarejestrowanych podmiotów w KRS ({krsLista.length})
            </h3>
            {krsLista.length === 0 ? (
              <p className="text-xs text-muted-foreground">Brak zarejestrowanych podmiotów w KRS.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted/40 font-bold uppercase text-muted-foreground">
                    <tr>
                      <th className="p-2">KRS</th>
                      <th className="p-2">Firma / Nazwa</th>
                      <th className="p-2">NIP</th>
                      <th className="p-2">Adres</th>
                      <th className="p-2">Status</th>
                      <th className="p-2 text-right">Akcja</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {krsLista.map((k) => (
                      <tr key={k.id} className="hover:bg-muted/20">
                        <td className="p-2 font-mono font-bold text-primary">{k.krs}</td>
                        <td className="p-2 font-semibold">{k.nazwa}</td>
                        <td className="p-2 font-mono">{k.nip}</td>
                        <td className="p-2 max-w-xs truncate">{k.adres}</td>
                        <td className="p-2 font-bold text-green-700">{k.status}</td>
                        <td className="p-2 text-right">
                          <button
                            onClick={() => handleUsunKRS(k.id)}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline font-bold"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Wykreśl
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ZARZĄDZANIE WOKANDĄ */}
      {aktywnaZakladka === "wokanda" && (
        <div className="space-y-6">
          <form onSubmit={handleDodajWokande} className="border border-border bg-surface p-4">
            <h3 className="mb-4 font-serif text-base font-bold text-primary">Dodaj nową sprawę do wokandy</h3>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Sygnatura akt</label>
                <input
                  type="text"
                  required
                  placeholder="np. I C 120/26"
                  value={sygnatura}
                  onChange={(e) => setSygnatura(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Data posiedzenia</label>
                <input
                  type="date"
                  required
                  value={dataSprawy}
                  onChange={(e) => setDataSprawy(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Godzina</label>
                <input
                  type="time"
                  required
                  value={godzina}
                  onChange={(e) => setGodzina(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Sala rozpraw</label>
                <input
                  type="text"
                  required
                  placeholder="np. Sala 104"
                  value={sala}
                  onChange={(e) => setSala(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Wydział</label>
                <select
                  value={wydzial}
                  onChange={(e) => setWydzial(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                >
                  <option value="I Wydział Cywilny">I Wydział Cywilny</option>
                  <option value="II Wydział Cywilny">II Wydział Cywilny</option>
                  <option value="III Wydział Karny">III Wydział Karny</option>
                  <option value="IV Wydział Rodzinny i Nieletnich">IV Wydział Rodzinny i Nieletnich</option>
                  <option value="V Wydział Ksiąg Wieczystych">V Wydział Ksiąg Wieczystych</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Przewodniczący składu</label>
                <input
                  type="text"
                  required
                  placeholder="np. SSR Jan Kowalski"
                  value={sedzia}
                  onChange={(e) => setSedzia(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-3">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Rodzaj / Przedmiot sprawy</label>
                <input
                  type="text"
                  required
                  placeholder="np. o zapłatę, kradzież z włamaniem"
                  value={rodzajSprawy}
                  onChange={(e) => setRodzajSprawy(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-bold uppercase text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Dodaj do wokandy
            </button>
          </form>

          <div className="border border-border bg-surface p-4">
            <h3 className="mb-3 font-serif text-base font-bold text-primary">
              Wpisy na wokandzie ({wokandy.length})
            </h3>
            {wokandy.length === 0 ? (
              <p className="text-xs text-muted-foreground">Brak wpisów w wokandzie.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted/40 font-bold uppercase text-muted-foreground">
                    <tr>
                      <th className="p-2">Data/Godz.</th>
                      <th className="p-2">Sygnatura</th>
                      <th className="p-2">Sala</th>
                      <th className="p-2">Wydział</th>
                      <th className="p-2">Przewodniczący</th>
                      <th className="p-2">Przedmiot</th>
                      <th className="p-2 text-right">Akcja</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {wokandy.map((w) => (
                      <tr key={w.id} className="hover:bg-muted/20">
                        <td className="p-2 whitespace-nowrap">{w.data} {w.godzina}</td>
                        <td className="p-2 font-bold text-primary">{w.sygnatura}</td>
                        <td className="p-2">{w.sala}</td>
                        <td className="p-2">{w.wydzial}</td>
                        <td className="p-2">{w.przewodniczacy}</td>
                        <td className="p-2">{w.rodzaj_sprawy}</td>
                        <td className="p-2 text-right">
                          <button
                            onClick={() => handleUsunWokande(w.id)}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline font-bold"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Usuń
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ZARZĄDZANIE OGŁOSZENIAMI */}
      {aktywnaZakladka === "aktualnosci" && (
        <div className="space-y-6">
          <form onSubmit={handleDodajAktualnosc} className="border border-border bg-surface p-4">
            <h3 className="mb-4 font-serif text-base font-bold text-primary">Dodaj nowe ogłoszenie</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Tytuł ogłoszenia</label>
                <input
                  type="text"
                  required
                  placeholder="np. Zmiana godzin urzędowania Biura Podawczego"
                  value={tytul}
                  onChange={(e) => setTytul(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Kategoria</label>
                <select
                  value={kategoria}
                  onChange={(e) => setKategoria(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                >
                  <option value="Komunikat">Komunikat</option>
                  <option value="Ważne">Ważne</option>
                  <option value="Konkurs">Konkurs</option>
                  <option value="Licytacja">Licytacja komornicza</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-muted-foreground">Treść ogłoszenia</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Wpisz treść komunikatu lub ogłoszenia sądu..."
                  value={skrot}
                  onChange={(e) => setSkrot(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-bold uppercase text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Opublikuj ogłoszenie
            </button>
          </form>

          <div className="border border-border bg-surface p-4">
            <h3 className="mb-3 font-serif text-base font-bold text-primary">
              Opublikowane ogłoszenia ({aktualnosci.length})
            </h3>
            {aktualnosci.length === 0 ? (
              <p className="text-xs text-muted-foreground">Brak dodanych ogłoszeń.</p>
            ) : (
              <div className="divide-y divide-border">
                {aktualnosci.map((a) => (
                  <div key={a.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <span className="mr-2 inline-block bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                        {a.kategoria}
                      </span>
                      <span className="text-xs text-muted-foreground">{a.data}</span>
                      <h4 className="font-serif text-sm font-bold text-primary">{a.tytul}</h4>
                      <p className="text-xs text-muted-foreground">{a.skrot}</p>
                    </div>
                    <button
                      onClick={() => handleUsunAktualnosc(a.id)}
                      className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Usuń
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
