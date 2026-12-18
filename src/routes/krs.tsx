import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { podmiotyKrsQueryOptions } from "@/lib/sad-queries";
import { sprawdzStatusWnioskuKrs, zlozWniosekKrs } from "@/lib/sad.functions";
import type { PublicznyStatusWnioskuKRS, WniosekKRS } from "@/lib/sad.types";
import { BladDanych, NieZnalezionoDanych } from "@/components/court/DataState";
import {
  Search,
  Building2,
  FileText,
  ChevronRight,
  ArrowLeft,
  Printer,
  CheckCircle2,
  Send,
  Clock,
  XCircle,
} from "lucide-react";
import { PageShell } from "@/components/court/PageShell";

export const Route = createFileRoute("/krs")({
  loader: ({ context }) => context.queryClient.ensureQueryData(podmiotyKrsQueryOptions()),
  errorComponent: BladDanych,
  notFoundComponent: NieZnalezionoDanych,
  head: () => ({
    meta: [
      { title: "Krajowy Rejestr Sądowy – Sąd Rejonowy Poznań – Stare Miasto" },
      { name: "description", content: "Portal Elektroniczny Krajowego Rejestru Sądowego: odpisy aktualne, wyszukiwarka oraz wnioski rejestracyjne KRS-W3." },
      { property: "og:title", content: "Krajowy Rejestr Sądowy – Sąd Rejonowy Poznań – Stare Miasto" },
      { property: "og:description", content: "Wyszukiwarka podmiotów, odpisy KRS i wnioski rejestracyjne KRS-W3." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: KrsStrona,
});

export interface PodmiotKRS {
  id: string;
  krs: string;
  nazwa: string;
  formaPrawna: string;
  nip: string;
  regon: string;
  miejscowosc: string;
  adres: string;
  kapital: string;
  zarzad: string;
  sposobReprezentacji: string;
  pkd: string;
  dataRejestracji: string;
  status: "AKTYWNY" | "W LIKWIDACJI" | "WYKREŚLONY";
}

export interface WniosekKRS {
  id: string;
  sygnatura: string;
  dataWplywu: string;
  nazwa: string;
  formaPrawna: string;
  adres: string;
  miejscowosc: string;
  kapital: string;
  zarzad: string;
  sposobReprezentacji: string;
  pkd: string;
  wnioskodawca: string;
  peselWnioskodawcy: string;
  kontakt: string;
  oplataSadowa: string;
  status: "OCZEKUJE NA ROZPOZNANIE" | "WPISANY DO KRS" | "ZWROT WNIOSKU";
  krsNadany?: string;
  uzasadnienieDecyzji?: string;
}

const STARTOWE_PODMIOTY: PodmiotKRS[] = [
  {
    id: "1",
    krs: "0000849201",
    nazwa: "WIELKOPOLSKA KOMPANIA LOGISTYCZNA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ",
    formaPrawna: "SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ",
    nip: "7773249102",
    regon: "389124019",
    miejscowosc: "POZNAŃ",
    adres: "ul. Garbary 45",
    kapital: "100 000,00 PLN",
    zarzad: "Piotr Wiśniewski (PESEL: 85041209123) – Prezes Zarządu",
    sposobReprezentacji: "Do składania oświadczeń w imieniu spółki uprawniony jest każdy członek zarządu samodzielnie.",
    pkd: "49.41.Z - Transport drogowy towarów (przeważająca), 52.10.B - Magazynowanie i przechowywanie towarów",
    dataRejestracji: "14.03.2021",
    status: "AKTYWNY",
  },
  {
    id: "2",
    krs: "0000912431",
    nazwa: "STARE MIASTO SECURITY SERVICES SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ",
    formaPrawna: "SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ",
    nip: "7781920381",
    regon: "391029341",
    miejscowosc: "POZNAŃ",
    adres: "ul. Wrocławska 12/4",
    kapital: "50 000,00 PLN",
    zarzad: "Marek Kamiński (PESEL: 88100504192) – Prezes Zarządu, Tomasz Nowak (PESEL: 91021408122) – Wiceprezes Zarządu",
    sposobReprezentacji: "W przypadku zarządu wieloosobowego do składania oświadczeń wymagane jest współdziałanie dwóch członków zarządu.",
    pkd: "80.10.Z - Działalność ochroniarska (przeważająca), 80.20.Z - Działalność w zakresie systemów bezpieczeństwa",
    dataRejestracji: "02.09.2022",
    status: "AKTYWNY",
  },
];

function KrsStrona() {
  const [widok, setWidok] = useState<"wybor" | "szukaj" | "wniosek" | "status">("wybor");
  const [podmioty, setPodmioty] = useState<PodmiotKRS[]>(STARTOWE_PODMIOTY);
  const [wnioski, setWnioski] = useState<WniosekKRS[]>([]);
  const [szukaj, setSzukaj] = useState("");
  const [wybranyPodmiot, setWybranyPodmiot] = useState<PodmiotKRS | null>(null);

  // Formularz KRS-W3 pod Roleplay (puste pola)
  const [wNazwa, setWNazwa] = useState("");
  const [wForma, setWForma] = useState("SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ");
  const [wUlica, setWUlica] = useState("");
  const [wMiejscowosc, setWMiejscowosc] = useState("Poznań");
  const [wKapital, setWKapital] = useState("");
  const [wReprezentacjaRegula, setWReprezentacjaRegula] = useState("");
  const [wSkladZarzadu, setWSkladZarzadu] = useState("");
  const [wPkdGlowny, setWPkdGlowny] = useState("");
  const [wPkdDodatkowy, setWPkdDodatkowy] = useState("");

  // Wnioskodawca
  const [wWnioskodawca, setWWnioskodawca] = useState("");
  const [wPeselWnioskodawcy, setWPeselWnioskodawcy] = useState("");
  const [wKontakt, setWKontakt] = useState("");

  const [ostatniWniosek, setOstatniWniosek] = useState<WniosekKRS | null>(null);

  // Status sprawy
  const [szukanaSygnatura, setSzukanaSygnatura] = useState("");
  const [wynikStatusu, setWynikStatusu] = useState<WniosekKRS | null>(null);
  const [brakStatusu, setBrakStatusu] = useState(false);

  useEffect(() => {
    try {
      const zapisanePodmioty = localStorage.getItem("sad_krs");
      if (zapisanePodmioty) {
        setPodmioty(JSON.parse(zapisanePodmioty));
      } else {
        localStorage.setItem("sad_krs", JSON.stringify(STARTOWE_PODMIOTY));
      }

      const zapisaneWnioski = localStorage.getItem("sad_krs_wnioski");
      if (zapisaneWnioski) {
        setWnioski(JSON.parse(zapisaneWnioski));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const przefiltrowane = useMemo(() => {
    const q = szukaj.trim().toLowerCase();
    if (!q) return podmioty;
    return podmioty.filter(
      (p) =>
        p.nazwa.toLowerCase().includes(q) ||
        p.krs.includes(q) ||
        p.nip.includes(q) ||
        p.regon.includes(q) ||
        p.miejscowosc.toLowerCase().includes(q)
    );
  }, [podmioty, szukaj]);

  const handleZlozWniosek = (e: React.FormEvent) => {
    e.preventDefault();
    const sygnaturaSprawy = `VIII Ns-Rej.KRS ${Math.floor(100 + Math.random() * 899)}/26`;

    const nowyWniosek: WniosekKRS = {
      id: Date.now().toString(),
      sygnatura: sygnaturaSprawy,
      dataWplywu: new Date().toLocaleString("pl-PL"),
      nazwa: wNazwa.trim().toUpperCase(),
      formaPrawna: wForma,
      adres: wUlica.trim(),
      miejscowosc: wMiejscowosc.trim().toUpperCase(),
      kapital: wKapital.trim() ? `${wKapital.trim()} PLN` : "50 000,00 PLN",
      zarzad: wSkladZarzadu.trim(),
      sposobReprezentacji: wReprezentacjaRegula.trim() || "Do składania oświadczeń w imieniu spółki uprawniony jest każdy członek zarządu samodzielnie.",
      pkd: wPkdDodatkowy.trim() ? `${wPkdGlowny.trim()} (przeważająca); ${wPkdDodatkowy.trim()}` : wPkdGlowny.trim(),
      wnioskodawca: wWnioskodawca.trim(),
      peselWnioskodawcy: wPeselWnioskodawcy.trim(),
      kontakt: wKontakt.trim(),
      oplataSadowa: "500,00 zł (wpis sądowy) + 100,00 zł (MSiG) – uiszczono",
      status: "OCZEKUJE NA ROZPOZNANIE",
    };

    const nowaLista = [nowyWniosek, ...wnioski];
    setWnioski(nowaLista);
    localStorage.setItem("sad_krs_wnioski", JSON.stringify(nowaLista));
    setOstatniWniosek(nowyWniosek);
  };

  const handleSzukajStatusu = (e: React.FormEvent) => {
    e.preventDefault();
    const q = szukanaSygnatura.trim().toLowerCase();
    const znaleziony = wnioski.find((w) => w.sygnatura.toLowerCase().includes(q));
    if (znaleziony) {
      setWynikStatusu(znaleziony);
      setBrakStatusu(false);
    } else {
      setWynikStatusu(null);
      setBrakStatusu(true);
    }
  };

  const resetFormularza = () => {
    setWNazwa("");
    setWUlica("");
    setWKapital("");
    setWReprezentacjaRegula("");
    setWSkladZarzadu("");
    setWPkdGlowny("");
    setWPkdDodatkowy("");
    setWWnioskodawca("");
    setWPeselWnioskodawcy("");
    setWKontakt("");
    setOstatniWniosek(null);
    setWidok("wybor");
  };

  return (
    <PageShell
      crumbs={[
        "Krajowy Rejestr Sądowy",
        widok === "szukaj" ? "Odpisy i Wyszukiwarka" : widok === "wniosek" ? "Wniosek KRS-W3" : widok === "status" ? "Stan sprawy" : "Wybór usługi",
      ]}
      title="Krajowy Rejestr Sądowy – Portal Elektroniczny"
    >
      {/* 1. EKRAN GŁÓWNY */}
      {widok === "wybor" && (
        <div className="space-y-6">
          <div className="border-l-4 border-primary bg-surface p-4 text-xs leading-relaxed text-muted-foreground">
            <b>Sąd Rejonowy Poznań – Stare Miasto w Poznaniu · VIII Wydział Gospodarczy KRS</b>
            <br />
            Elektroniczny punkt dostępu do rejestru przedsiębiorców. Wybierz usługę, z której chcesz skorzystać:
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div
              onClick={() => {
                setWybranyPodmiot(null);
                setWidok("szukaj");
              }}
              className="group cursor-pointer border-2 border-border bg-surface p-6 transition-all hover:border-primary hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-primary/10 p-4 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Search className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-primary group-hover:underline">
                    Wyszukiwarka i Odpisy z KRS
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Przeglądaj zarejestrowane firmy i pobierz urzędowy Aktualny Odpis z Rejestru Przedsiębiorców.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Otwórz rejestr podmiotów</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>

            <div
              onClick={() => {
                setOstatniWniosek(null);
                setWidok("wniosek");
              }}
              className="group cursor-pointer border-2 border-border bg-surface p-6 transition-all hover:border-primary hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-primary/10 p-4 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <FileText className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-primary group-hover:underline">
                    Wniosek o rejestrację spółki (KRS-W3)
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Złóż wniosek do VIII Wydziału Gospodarczego o wpis nowego podmiotu gospodarczego do rejestru KRS.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Wypełnij wniosek KRS-W3</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>

          <div className="border border-border bg-surface p-4 text-center">
            <button
              onClick={() => {
                setWynikStatusu(null);
                setBrakStatusu(false);
                setWidok("status");
              }}
              className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
            >
              <Clock className="h-4 w-4" /> Masz sygnaturę sprawy? Sprawdź stan rozpoznania wniosku przez Sąd →
            </button>
          </div>
        </div>
      )}

      {/* 2. STATUS SPRAWY */}
      {widok === "status" && (
        <div className="space-y-6">
          <button
            onClick={() => setWidok("wybor")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Powrót do menu KRS
          </button>

          <form onSubmit={handleSzukajStatusu} className="border border-border bg-surface p-6 font-serif shadow-sm">
            <h3 className="text-base font-bold text-primary">Sprawdzanie stanu sprawy rejestrowej</h3>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              Wpisz sygnaturę akt sprawy (np. <code>VIII Ns-Rej.KRS 120/26</code>):
            </p>
            <div className="mt-3 flex gap-2 font-sans">
              <input
                type="text"
                required
                placeholder="np. VIII Ns-Rej.KRS 120/26"
                value={szukanaSygnatura}
                onChange={(e) => setSzukanaSygnatura(e.target.value)}
                className="w-full border border-border bg-background px-3 py-2 text-xs font-mono"
              />
              <button
                type="submit"
                className="bg-primary px-6 py-2 text-xs font-bold uppercase text-primary-foreground hover:bg-primary/90"
              >
                Sprawdź
              </button>
            </div>
          </form>

          {wynikStatusu && (
            <div className="border border-border bg-surface p-6 font-serif shadow-sm">
              <div className="border-b border-border pb-3">
                <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">Sprawa rejestrowa:</span>
                <h4 className="text-lg font-bold text-primary">{wynikStatusu.nazwa}</h4>
                <div className="font-sans font-mono text-xs text-muted-foreground">Sygnatura: {wynikStatusu.sygnatura}</div>
              </div>

              <div className="mt-4 space-y-3 font-sans text-xs">
                <div><b>Data wpływu:</b> {wynikStatusu.dataWplywu}</div>
                <div><b>Wnioskodawca:</b> {wynikStatusu.wnioskodawca}</div>
                <div className="flex items-center gap-2">
                  <b>Stan sprawy:</b>
                  {wynikStatusu.status === "OCZEKUJE NA ROZPOZNANIE" && (
                    <span className="bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                      W TOKU – Sprawa oczekuje na orzeczenie referendarza sądowego
                    </span>
                  )}
                  {wynikStatusu.status === "WPISANY DO KRS" && (
                    <span className="bg-green-100 px-2 py-0.5 font-bold text-green-900">
                      POSTANOWIENIE O WPISIE WYDANE (NUMER KRS: {wynikStatusu.krsNadany})
                    </span>
                  )}
                  {wynikStatusu.status === "ZWROT WNIOSKU" && (
                    <span className="bg-red-100 px-2 py-0.5 font-bold text-red-900">
                      ZARZĄDZENIE O ZWROCIE WNIOSKU (BRAKI FORMALNE)
                    </span>
                  )}
                </div>

                {wynikStatusu.uzasadnienieDecyzji && (
                  <div className="border-l-2 border-primary bg-muted/40 p-3 italic">
                    <b>Uzasadnienie sądu:</b> {wynikStatusu.uzasadnienieDecyzji}
                  </div>
                )}
              </div>
            </div>
          )}

          {brakStatusu && (
            <div className="border border-red-300 bg-red-50 p-4 text-xs text-red-900">
              Nie znaleziono sprawy rejestrowej o podanej sygnaturze.
            </div>
          )}
        </div>
      )}

      {/* 3. WYSZUKIWARKA I ODPIS KRS */}
      {widok === "szukaj" && (
        <div className="space-y-6">
          <button
            onClick={() => {
              setWybranyPodmiot(null);
              setWidok("wybor");
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Powrót do menu głównego KRS
          </button>

          {wybranyPodmiot ? (
            /* WIDOK ODPISU AKTUALNEGO Z KRS */
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <button
                  onClick={() => setWybranyPodmiot(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" /> Powrót do listy wyszukiwania
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                >
                  <Printer className="h-3.5 w-3.5" /> Drukuj odpis KRS
                </button>
              </div>

              <div className="border-2 border-foreground/30 bg-surface p-6 font-serif shadow-md sm:p-10 text-foreground">
                <div className="border-b-2 border-foreground/80 pb-4 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    CENTRALNA INFORMACJA KRAJOWEGO REJESTRU SĄDOWEGO
                  </div>
                  <h1 className="mt-1 text-base font-extrabold uppercase tracking-wider text-primary sm:text-xl">
                    KRAJOWY REJESTR SĄDOWY
                  </h1>
                  <div className="mt-1 text-xs font-bold">
                    Stan na dzień: {new Date().toLocaleDateString("pl-PL")}
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-primary">
                    Numer KRS: {wybranyPodmiot.krs}
                  </div>
                  <div className="mt-2 inline-block border border-foreground/40 bg-muted/40 px-4 py-1 text-xs font-sans font-bold uppercase">
                    ODPIS AKTUALNY Z REJESTRU PRZEDSIĘBIORCÓW
                  </div>
                </div>

                <div className="mt-6 space-y-6 text-xs font-sans">
                  {/* DZIAŁ 1 */}
                  <div className="border border-foreground/30">
                    <div className="border-b border-foreground/30 bg-muted/60 p-2 font-bold uppercase text-primary">
                      Dział 1 – Oznaczenie podmiotu i siedziba
                    </div>
                    <div className="divide-y divide-foreground/20">
                      <div className="p-3 grid gap-2 sm:grid-cols-2">
                        <div><b>1. Forma prawna:</b> {wybranyPodmiot.formaPrawna}</div>
                        <div><b>2. Numer REGON:</b> <span className="font-mono font-bold">{wybranyPodmiot.regon}</span></div>
                        <div><b>3. Numer NIP:</b> <span className="font-mono font-bold">{wybranyPodmiot.nip}</span></div>
                        <div><b>4. Data wpisu:</b> {wybranyPodmiot.dataRejestracji}</div>
                        <div className="sm:col-span-2"><b>5. Firma / Nazwa:</b> <span className="font-bold text-primary">{wybranyPodmiot.nazwa}</span></div>
                        <div className="sm:col-span-2"><b>6. Siedziba i adres:</b> {wybranyPodmiot.adres}, {wybranyPodmiot.miejscowosc}</div>
                      </div>
                    </div>
                  </div>

                  {/* DZIAŁ 2 */}
                  <div className="border border-foreground/30">
                    <div className="border-b border-foreground/30 bg-muted/60 p-2 font-bold uppercase text-primary">
                      Dział 2 – Kapitał i Reprezentacja
                    </div>
                    <div className="divide-y divide-foreground/20">
                      <div className="p-3">
                        <b>Wysokość kapitału zakładowego:</b> <span className="font-bold">{wybranyPodmiot.kapital}</span>
                      </div>
                      <div className="p-3 space-y-1">
                        <div><b>Organ reprezentacji:</b> ZARZĄD</div>
                        <div><b>Sposób reprezentacji:</b> {wybranyPodmiot.sposobReprezentacji}</div>
                        <div className="pt-2"><b>Skład Zarządu:</b></div>
                        <div className="rounded border border-foreground/20 bg-muted/20 p-2 font-semibold text-primary">
                          {wybranyPodmiot.zarzad}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DZIAŁ 3 */}
                  <div className="border border-foreground/30">
                    <div className="border-b border-foreground/30 bg-muted/60 p-2 font-bold uppercase text-primary">
                      Dział 3 – Przedmiot działalności (Kody PKD)
                    </div>
                    <div className="p-3 leading-relaxed">
                      {wybranyPodmiot.pkd}
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t-2 border-foreground/30 pt-4 text-center text-[10px] text-muted-foreground">
                  <div>Identyfikator dokumentu: <b>RP/KRS/{wybranyPodmiot.krs}/{new Date().getFullYear()}</b></div>
                  <div className="mt-1">
                    Wydruk wygenerowany elektronicznie z bazy danych Sądu Rejonowego Poznań – Stare Miasto w Poznaniu.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* LISTA WYSZUKIWANIA */
            <div className="space-y-6">
              <div className="border border-border bg-surface p-4 shadow-sm">
                <label className="block text-xs font-bold uppercase text-primary">
                  Wyszukaj firmę w rejestrze przedsiębiorców KRS:
                </label>
                <div className="mt-2 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={szukaj}
                      onChange={(e) => setSzukaj(e.target.value)}
                      placeholder="Wpisz nazwę firmy, numer KRS lub NIP..."
                      className="w-full border border-border bg-background py-2 pl-9 pr-3 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs text-muted-foreground">
                  Zarejestrowane podmioty: <span className="font-bold text-foreground">{przefiltrowane.length}</span>
                </div>

                {przefiltrowane.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setWybranyPodmiot(p)}
                    className="cursor-pointer border border-border bg-surface p-4 transition-colors hover:border-primary"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-primary" />
                          <span className="font-mono text-xs font-bold text-primary">KRS {p.krs}</span>
                          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold">{p.formaPrawna}</span>
                        </div>
                        <h3 className="mt-1 text-sm font-bold text-foreground">{p.nazwa}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {p.adres}, {p.miejscowosc} · NIP: {p.nip} · REGON: {p.regon}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        Pobierz odpis <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                ))}

                {przefiltrowane.length === 0 && (
                  <div className="border border-border bg-surface p-8 text-center text-xs text-muted-foreground">
                    Nie znaleziono podmiotów w rejestrze Sądu Rejonowego Poznań – Stare Miasto.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. FORMULARZ KRS-W3 DOPASOWANY POD ROLEPLAY */}
      {widok === "wniosek" && (
        <div className="space-y-6">
          <button
            onClick={() => resetFormularza()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Powrót do menu głównego KRS
          </button>

          {ostatniWniosek ? (
            /* UPO */
            <div className="border-2 border-primary bg-surface p-6 font-serif shadow-md sm:p-10">
              <div className="border-b-2 border-primary pb-4 text-center">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Sąd Rejonowy Poznań – Stare Miasto w Poznaniu</div>
                <h2 className="text-lg font-bold uppercase text-primary">
                  Urzędowe Poświadczenie Odbioru (UPO)
                </h2>
                <div className="text-xs italic text-muted-foreground">
                  Elektroniczny Dziennik Podawczy · VIII Wydział Gospodarczy KRS
                </div>
              </div>

              <div className="mt-6 space-y-4 font-sans text-xs">
                <div className="border border-border bg-muted/30 p-4">
                  <div className="text-muted-foreground">Oznaczenie sprawy rejestrowej:</div>
                  <div className="font-mono text-base font-bold text-primary">
                    Sygnatura akt: {ostatniWniosek.sygnatura}
                  </div>
                  <div className="mt-1 font-bold text-foreground">
                    Wnioskowana firma: {ostatniWniosek.nazwa}
                  </div>
                  <div className="text-muted-foreground">Data wpływu do sądu: {ostatniWniosek.dataWplywu}</div>
                  <div className="mt-2 inline-block rounded bg-amber-100 px-2.5 py-1 font-bold text-amber-900">
                    STATUS: OCZEKUJE NA ROZPOZNANIE PRZEZ REFERENDARZA SĄDOWEGO
                  </div>
                </div>

                <div className="border border-border p-4 space-y-2">
                  <div><b>Wnioskodawca:</b> {ostatniWniosek.wnioskodawca} (PESEL: {ostatniWniosek.peselWnioskodawcy})</div>
                  <div><b>Opłata sądowa:</b> {ostatniWniosek.oplataSadowa}</div>
                  <div><b>Pouczenie:</b> Wniosek został zarejestrowany. Pracownik sądu zweryfikuje wniosek i wyda postanowienie o wpisie spółki do KRS lub zarządzi zwrot z powodu braków.</div>
                </div>

                <div className="flex flex-wrap gap-3 pt-4">
                  <button
                    onClick={() => window.print()}
                    className="border border-border bg-surface px-4 py-2 font-bold hover:bg-muted"
                  >
                    Drukuj potwierdzenie UPO
                  </button>
                  <button
                    onClick={() => {
                      setWynikStatusu(ostatniWniosek);
                      setWidok("status");
                    }}
                    className="bg-primary px-4 py-2 font-bold text-primary-foreground hover:bg-primary/90"
                  >
                    Monitoruj stan sprawy
                  </button>
                  <button
                    onClick={() => resetFormularza()}
                    className="border border-border bg-surface px-4 py-2 font-semibold hover:bg-muted"
                  >
                    Zakończ
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* FORMULARZ ROLEPLAY */
            <form onSubmit={handleZlozWniosek} className="border border-border bg-surface p-6 font-serif shadow-sm sm:p-8">
              <div className="border-b border-border pb-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">FORMULARZ KRS-W3</span>
                  <span className="text-[11px] text-muted-foreground">Wydział VIII Gospodarczy KRS</span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-primary">
                  Wniosek o rejestrację spółki / podmiotu w rejestrze KRS
                </h2>
                <p className="font-sans text-xs text-muted-foreground">
                  Sąd Rejonowy Poznań – Stare Miasto w Poznaniu
                </p>
              </div>

              <div className="mt-6 space-y-6 font-sans text-xs">
                {/* DANE WNIOSKODAWCY */}
                <div className="border border-border p-4 bg-muted/10">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    1. Dane wnioskodawcy
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Imię i nazwisko:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. Jan Kowalski"
                        value={wWnioskodawca}
                        onChange={(e) => setWWnioskodawca(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Numer PESEL:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. 85041209123"
                        value={wPeselWnioskodawcy}
                        onChange={(e) => setWPeselWnioskodawcy(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Telefon kontaktowy:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. 555-123-456"
                        value={wKontakt}
                        onChange={(e) => setWKontakt(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* DANE SPÓŁKI */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    2. Oznaczenie spółki i siedziba
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Firma (pełna nazwa spółki):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. WIELKOPOLSKA KOMPANIA LOGISTYCZNA SP. Z O.O."
                        value={wNazwa}
                        onChange={(e) => setWNazwa(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-bold uppercase"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Forma prawna:</label>
                      <select
                        value={wForma}
                        onChange={(e) => setWForma(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      >
                        <option value="SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ">Spółka z o.o.</option>
                        <option value="SPÓŁKA AKCYJNA">Spółka Akcyjna (S.A.)</option>
                        <option value="PROSTA SPÓŁKA AKCYJNA">Prosta Spółka Akcyjna (P.S.A.)</option>
                        <option value="SPÓŁKA JAWNA">Spółka Jawna (Sp.j.)</option>
                        <option value="STOWARZYSZENIE">Stowarzyszenie</option>
                        <option value="FUNDACJA">Fundacja</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Miejscowość:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. Poznań"
                        value={wMiejscowosc}
                        onChange={(e) => setWMiejscowosc(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Ulica i numer lokalu:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. ul. Garbary 45"
                        value={wUlica}
                        onChange={(e) => setWUlica(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* KAPITAŁ, ZARZĄD I REPREZENTACJA */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    3. Kapitał zakładowy i Zarząd
                  </h3>
                  <div className="mt-3 space-y-3">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Wysokość kapitału zakładowego (PLN):</label>
                      <input
                        type="text"
                        required
                        placeholder="np. 50 000,00"
                        value={wKapital}
                        onChange={(e) => setWKapital(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Skład Zarządu (Imię, nazwisko, PESEL, pełniona funkcja):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. Jan Kowalski (PESEL: 85041209123) – Prezes Zarządu, Anna Nowak – Wiceprezes"
                        value={wSkladZarzadu}
                        onChange={(e) => setWSkladZarzadu(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Sposób reprezentacji spółki (kto podpisuje umowy):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. Do składania oświadczeń w imieniu spółki uprawniony jest każdy członek zarządu samodzielnie."
                        value={wReprezentacjaRegula}
                        onChange={(e) => setWReprezentacjaRegula(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* KODY PKD (PUSTE DO WPISANIA OD ZERA) */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    4. Przedmiot działalności gospodarczej (Kody PKD)
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Przeważający kod PKD (główna działalność):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. 49.41.Z - Transport drogowy towarów"
                        value={wPkdGlowny}
                        onChange={(e) => setWPkdGlowny(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Pozostałe kody PKD (dodatkowe działalności):
                      </label>
                      <input
                        type="text"
                        placeholder="np. 46.90.Z - Sprzedaż hurtowa, 52.10.B - Magazynowanie towarów"
                        value={wPkdDodatkowy}
                        onChange={(e) => setWPkdDodatkowy(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => resetFormularza()}
                    className="border border-border bg-surface px-4 py-2 font-bold hover:bg-muted"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-primary px-6 py-2.5 font-bold uppercase text-primary-foreground hover:bg-primary/90"
                  >
                    <Send className="h-4 w-4" /> Złóż wniosek KRS-W3 do Sądu
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </PageShell>
  );
}
