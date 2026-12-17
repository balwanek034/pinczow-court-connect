import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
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
  head: () => ({
    meta: [
      { title: "Krajowy Rejestr Sądowy – Sąd Rejonowy Poznań – Stare Miasto" },
      { name: "description", content: "Portal Krajowego Rejestru Sądowego: wyszukiwarka podmiotów oraz elektroniczne wnioski rejestracyjne." },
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
  adres: string;
  kapital: string;
  zarzad: string;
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
  kapital: string;
  zarzad: string;
  wnioskodawca: string;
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
    nazwa: "WIELKOPOLSKA KOMPANIA LOGISTYCZNA SP. Z O.O.",
    formaPrawna: "Spółka z ograniczoną odpowiedzialnością",
    nip: "7773249102",
    regon: "389124019",
    adres: "ul. Garbary 45, 61-869 Poznań",
    kapital: "100 000,00 PLN",
    zarzad: "Piotr Wiśniewski – Prezes Zarządu",
    dataRejestracji: "14.03.2021",
    status: "AKTYWNY",
  },
  {
    id: "2",
    krs: "0000912431",
    nazwa: "STARE MIASTO SECURITY SERVICES SP. Z O.O.",
    formaPrawna: "Spółka z ograniczoną odpowiedzialnością",
    nip: "7781920381",
    regon: "391029341",
    adres: "ul. Wrocławska 12/4, 61-838 Poznań",
    kapital: "50 000,00 PLN",
    zarzad: "Marek Kamiński – Prezes Zarządu, Tomasz Nowak – Wiceprezes",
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

  // Formularz
  const [wNazwa, setWNazwa] = useState("");
  const [wForma, setWForma] = useState("Spółka z ograniczoną odpowiedzialnością");
  const [wAdres, setWAdres] = useState("");
  const [wKapital, setWKapital] = useState("50 000,00 PLN");
  const [wZarzad, setWZarzad] = useState("");
  const [wWnioskodawca, setWWnioskodawca] = useState("");
  const [wKontakt, setWKontakt] = useState("");
  const [ostatniWniosek, setOstatniWniosek] = useState<WniosekKRS | null>(null);

  // Sprawdzarka statusu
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
        p.regon.includes(q)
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
      adres: wAdres.trim(),
      kapital: wKapital.trim() || "50 000,00 PLN",
      zarzad: wZarzad.trim(),
      wnioskodawca: wWnioskodawca.trim(),
      kontakt: wKontakt.trim(),
      oplataSadowa: "500,00 zł (wpis) + 100,00 zł (MSiG) – opłacono znakami sądowymi",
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
    setWAdres("");
    setWKapital("50 000,00 PLN");
    setWZarzad("");
    setWWnioskodawca("");
    setWKontakt("");
    setOstatniWniosek(null);
    setWidok("wybor");
  };

  return (
    <PageShell
      crumbs={[
        "Krajowy Rejestr Sądowy",
        widok === "szukaj" ? "Wyszukiwarka" : widok === "wniosek" ? "Wniosek KRS-W3" : widok === "status" ? "Stan sprawy" : "Wybór usługi",
      ]}
      title="Krajowy Rejestr Sądowy – Portal Elektroniczny"
    >
      {/* 1. EKRAN GŁÓWNY: KAFELKI WYBORU */}
      {widok === "wybor" && (
        <div className="space-y-6">
          <div className="border-l-4 border-primary bg-surface p-4 text-xs text-muted-foreground">
            Wydział VIII Gospodarczy Krajowego Rejestru Sądowego Sądu Rejonowego Poznań – Stare Miasto w Poznaniu
            przyjmuje i rozpoznaje elektroniczne wnioski rejestracyjne oraz prowadzi rejestr przedsiębiorców i stowarzyszeń.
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
                    Wyszukiwarka podmiotów w KRS
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Przeglądaj oficjalny rejestr spółek i stowarzyszeń. Pobierz lub wydrukuj aktualny odpis urzędowy.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Przejdź do rejestru</span>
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
                    Wniosek o wpis do KRS (KRS-W3)
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Złóż oficjalny wniosek o rejestrację nowej spółki lub stowarzyszenia do VIII Wydziału Gospodarczego.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Wypełnij wniosek rejestracyjny</span>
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
              <Clock className="h-4 w-4" /> Masz już sygnaturę sprawy? Sprawdź stan rozpoznania wniosku przez Sąd →
            </button>
          </div>
        </div>
      )}

      {/* 2. SPRAWDZARKA STANU SPRAWY */}
      {widok === "status" && (
        <div className="space-y-6">
          <button
            onClick={() => setWidok("wybor")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Powrót do menu KRS
          </button>

          <form onSubmit={handleSzukajStatusu} className="border border-border bg-surface p-6 font-serif">
            <h3 className="text-base font-bold text-primary">Weryfikacja stanu sprawy rejestrowej</h3>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              Wpisz sygnaturę akt nadaną przy złożeniu wniosku (np. <code>VIII Ns-Rej.KRS 120/26</code>):
            </p>
            <div className="mt-3 flex gap-2 font-sans">
              <input
                type="text"
                required
                placeholder="Wpisz sygnaturę akt..."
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
            <div className="border border-border bg-surface p-6 font-serif">
              <div className="border-b border-border pb-3">
                <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">Stan sprawy rejestrowej:</span>
                <h4 className="text-lg font-bold text-primary">{wynikStatusu.nazwa}</h4>
                <div className="font-sans font-mono text-xs text-muted-foreground">Sygn. akt: {wynikStatusu.sygnatura}</div>
              </div>

              <div className="mt-4 space-y-3 font-sans text-xs">
                <div>
                  <span className="font-bold">Data wpływu:</span> {wynikStatusu.dataWplywu}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">Status procesowy:</span>
                  {wynikStatusu.status === "OCZEKUJE NA ROZPOZNANIE" && (
                    <span className="inline-flex items-center gap-1 bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                      <Clock className="h-3 w-3" /> W TOKU (Oczekuje na zarządzenie referendarza sądowego)
                    </span>
                  )}
                  {wynikStatusu.status === "WPISANY DO KRS" && (
                    <span className="inline-flex items-center gap-1 bg-green-100 px-2 py-0.5 font-bold text-green-900">
                      <CheckCircle2 className="h-3 w-3" /> POSTANOWIENIE O WPISIE (Numer KRS: {wynikStatusu.krsNadany})
                    </span>
                  )}
                  {wynikStatusu.status === "ZWROT WNIOSKU" && (
                    <span className="inline-flex items-center gap-1 bg-red-100 px-2 py-0.5 font-bold text-red-900">
                      <XCircle className="h-3 w-3" /> ZARZĄDZENIE O ZWROCIE WNIOSKU (Braki formalne)
                    </span>
                  )}
                </div>

                {wynikStatusu.uzasadnienieDecyzji && (
                  <div className="border-l-2 border-primary bg-muted/40 p-3 text-xs italic">
                    <b>Uzasadnienie sądu:</b> {wynikStatusu.uzasadnienieDecyzji}
                  </div>
                )}
              </div>
            </div>
          )}

          {brakStatusu && (
            <div className="border border-red-300 bg-red-50 p-4 text-xs text-red-900">
              Nie znaleziono w rejestrze sprawy o podanej sygnaturze. Upewnij się, czy numer został wpisany poprawnie.
            </div>
          )}
        </div>
      )}

      {/* 3. WYSZUKIWARKA I ODPISY */}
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
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <button
                  onClick={() => setWybranyPodmiot(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" /> Powrót do wyników wyszukiwania
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1 text-xs font-semibold hover:bg-muted"
                >
                  <Printer className="h-3.5 w-3.5" /> Drukuj odpis
                </button>
              </div>

              <div className="border border-border bg-surface p-6 font-serif shadow-sm sm:p-10">
                <div className="border-b-2 border-primary/30 pb-4 text-center">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Rzeczpospolita Polska</div>
                  <h2 className="text-lg font-bold uppercase tracking-wider text-primary">Krajowy Rejestr Sądowy</h2>
                  <div className="text-xs italic text-muted-foreground">
                    Sąd Rejonowy Poznań – Stare Miasto w Poznaniu, VIII Wydział Gospodarczy KRS
                  </div>
                  <div className="mt-2 inline-block rounded border border-border bg-muted/40 px-3 py-0.5 font-sans text-xs font-semibold">
                    STAN NA DZIEŃ: {new Date().toLocaleDateString("pl-PL")} | ODPIS AKTUALNY
                  </div>
                </div>

                <div className="mt-6 space-y-6 text-sm font-sans text-xs">
                  <div className="border border-border p-4">
                    <div className="font-bold uppercase tracking-wider text-primary">Dział 1 – Oznaczenie i Forma Prawna</div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div><span className="font-semibold">Numer KRS:</span> <span className="font-mono font-bold text-primary">{wybranyPodmiot.krs}</span></div>
                      <div><span className="font-semibold">Status:</span> <span className="font-bold text-green-700">{wybranyPodmiot.status}</span></div>
                      <div><span className="font-semibold">NIP:</span> {wybranyPodmiot.nip}</div>
                      <div><span className="font-semibold">REGON:</span> {wybranyPodmiot.regon}</div>
                      <div className="sm:col-span-2"><span className="font-semibold">Firma / Nazwa:</span> <span className="font-bold">{wybranyPodmiot.nazwa}</span></div>
                      <div className="sm:col-span-2"><span className="font-semibold">Forma prawna:</span> {wybranyPodmiot.formaPrawna}</div>
                      <div className="sm:col-span-2"><span className="font-semibold">Siedziba i adres:</span> {wybranyPodmiot.adres}</div>
                      <div><span className="font-semibold">Data wpisu:</span> {wybranyPodmiot.dataRejestracji}</div>
                    </div>
                  </div>

                  <div className="border border-border p-4">
                    <div className="font-bold uppercase tracking-wider text-primary">Dział 2 – Kapitał i Reprezentacja</div>
                    <div className="mt-3 space-y-2">
                      <div><span className="font-semibold">Wysokość kapitału zakładowego:</span> {wybranyPodmiot.kapital}</div>
                      <div><span className="font-semibold">Organ uprawniony do reprezentacji:</span> {wybranyPodmiot.zarzad}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-border pt-4 text-center text-[11px] italic text-muted-foreground">
                  Wydruk komputerowy wygenerowany z bazy danych portalu Sądu Rejonowego Poznań – Stare Miasto w Poznaniu.
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border border-border bg-surface p-4">
                <label className="block text-xs font-bold uppercase text-primary">
                  Wyszukaj podmiot w rejestrze przedsiębiorców i stowarzyszeń:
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
                  Liczba zarejestrowanych podmiotów: <span className="font-bold text-foreground">{przefiltrowane.length}</span>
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
                        <h3 className="mt-1 text-sm font-bold">{p.nazwa}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{p.adres} | NIP: {p.nip}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        Wyświetl odpis <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                ))}

                {przefiltrowane.length === 0 && (
                  <div className="border border-border bg-surface p-8 text-center text-xs text-muted-foreground">
                    Nie znaleziono podmiotów spełniających kryteria wyszukiwania.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. FORMULARZ WNIOSKU KRS-W3 I UPO */}
      {widok === "wniosek" && (
        <div className="space-y-6">
          <button
            onClick={() => resetFormularza()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Powrót do menu głównego KRS
          </button>

          {ostatniWniosek ? (
            /* REALISTYCZNE URZĘDOWE POŚWIADCZENIE ODBIORU (UPO) */
            <div className="border-2 border-primary bg-surface p-6 font-serif sm:p-10 shadow-sm">
              <div className="border-b-2 border-primary pb-4 text-center">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Sąd Rejonowy Poznań – Stare Miasto w Poznaniu</div>
                <h2 className="text-lg font-bold uppercase text-primary">
                  Urzędowe Poświadczenie Odbioru (UPO)
                </h2>
                <div className="text-xs italic text-muted-foreground">
                  Elektroniczny Dziennik Podawczy – VIII Wydział Gospodarczy KRS
                </div>
              </div>

              <div className="mt-6 space-y-4 font-sans text-xs">
                <div className="border border-border bg-muted/30 p-4">
                  <div className="text-muted-foreground">Oznaczenie sprawy rejestrowej:</div>
                  <div className="font-mono text-base font-bold text-primary">
                    Sygnatura akt: {ostatniWniosek.sygnatura}
                  </div>
                  <div className="mt-1 font-semibold text-foreground">
                    Wnioskowana firma: {ostatniWniosek.nazwa}
                  </div>
                  <div className="text-muted-foreground">Data wpływu do sądu: {ostatniWniosek.dataWplywu}</div>
                  <div className="mt-2 inline-block rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                    STATUS: OCZEKUJE NA ROZPOZNANIE PRZEZ REFERENDARZA SĄDOWEGO
                  </div>
                </div>

                <div className="border border-border p-4 space-y-2">
                  <div><span className="font-bold">Wnioskodawca:</span> {ostatniWniosek.wnioskodawca} ({ostatniWniosek.kontakt})</div>
                  <div><span className="font-bold">Wymagalna opłata sądowa:</span> {ostatniWniosek.oplataSadowa}</div>
                  <div><span className="font-bold">Pouczenie procesowe:</span> Zgodnie z przepisami ustawy o KRS, wniosek podlega merytorycznemu badaniu przez orzecznika sądu. Rozstrzygnięcie w przedmiocie wpisu do rejestru lub zarządzenie o brakach formalnych zostanie wydane w terminie ustawowym.</div>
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
                    Śledź stan sprawy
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
            <form onSubmit={handleZlozWniosek} className="border border-border bg-surface p-6 font-serif shadow-sm sm:p-8">
              <div className="border-b border-border pb-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Formularz Urzędowy KRS-W3</div>
                <h2 className="text-lg font-bold text-primary">
                  Wniosek o rejestrację podmiotu w Krajowym Rejestrze Sądowym
                </h2>
                <p className="mt-1 font-sans text-xs text-muted-foreground">
                  Do: Sądu Rejonowego Poznań – Stare Miasto w Poznaniu, VIII Wydział Gospodarczy KRS
                </p>
              </div>

              <div className="mt-6 space-y-6 font-sans text-xs">
                <div>
                  <h3 className="border-b border-border pb-1 font-serif text-sm font-bold text-primary">
                    Część A: Oznaczenie podmiotu
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Firma / Nazwa:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. WIELKOPOLSKIE CENTRUM LOGISTYCZNE SP. Z O.O."
                        value={wNazwa}
                        onChange={(e) => setWNazwa(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Forma prawna:</label>
                      <select
                        value={wForma}
                        onChange={(e) => setWForma(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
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
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Wysokość kapitału zakładowego:</label>
                      <input
                        type="text"
                        placeholder="np. 50 000,00 PLN"
                        value={wKapital}
                        onChange={(e) => setWKapital(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Siedziba i adres w Poznaniu:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. ul. Półwiejska 14/2, 61-851 Poznań"
                        value={wAdres}
                        onChange={(e) => setWAdres(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Skład Zarządu / Reprezentacja:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. Jan Kowalski – Prezes Zarządu, Anna Nowak – Wiceprezes"
                        value={wZarzad}
                        onChange={(e) => setWZarzad(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="border-b border-border pb-1 font-serif text-sm font-bold text-primary">
                    Część B: Dane wnioskodawcy
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Imię i nazwisko:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. Jan Kowalski"
                        value={wWnioskodawca}
                        onChange={(e) => setWWnioskodawca(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Kontakt (telefon lub e-mail):</label>
                      <input
                        type="text"
                        required
                        placeholder="np. kontakt@spolka.pl"
                        value={wKontakt}
                        onChange={(e) => setWKontakt(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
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
                    className="inline-flex items-center gap-2 bg-primary px-6 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90"
                  >
                    <Send className="h-4 w-4" /> Złóż wniosek do Sądu Gospodarczego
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
