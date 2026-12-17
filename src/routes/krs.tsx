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
  HelpCircle,
} from "lucide-react";
import { PageShell } from "@/components/court/PageShell";

export const Route = createFileRoute("/krs")({
  head: () => ({
    meta: [
      { title: "Krajowy Rejestr Sądowy – Sąd Rejonowy Poznań – Stare Miasto" },
      { name: "description", content: "Portal Krajowego Rejestru Sądowego: wyszukiwarka podmiotów oraz wnioski o wpis do rejestru." },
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
  const [widok, setWidok] = useState<"wybor" | "szukaj" | "wniosek">("wybor");
  const [podmioty, setPodmioty] = useState<PodmiotKRS[]>(STARTOWE_PODMIOTY);
  const [szukaj, setSzukaj] = useState("");
  const [wybranyPodmiot, setWybranyPodmiot] = useState<PodmiotKRS | null>(null);

  // Stan formularza wniosku rejestracyjnego
  const [wNazwa, setWNazwa] = useState("");
  const [wForma, setWForma] = useState("Spółka z ograniczoną odpowiedzialnością");
  const [wAdres, setWAdres] = useState("");
  const [wKapital, setWKapital] = useState("50 000,00 PLN");
  const [wZarzad, setWZarzad] = useState("");
  const [wWnioskodawca, setWWnioskodawca] = useState("");
  const [wKontakt, setWKontakt] = useState("");
  const [zlozonyWniosekSygnatura, setZlozonyWniosekSygnatura] = useState<string | null>(null);

  useEffect(() => {
    try {
      const zapisane = localStorage.getItem("sad_krs");
      if (zapisane) {
        setPodmioty(JSON.parse(zapisane));
      } else {
        localStorage.setItem("sad_krs", JSON.stringify(STARTOWE_PODMIOTY));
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
    const losowyNumerKrs = "0000" + Math.floor(100000 + Math.random() * 900000).toString();
    const losowyNip = "77" + Math.floor(10000000 + Math.random() * 90000000).toString();
    const losowyRegon = "38" + Math.floor(1000000 + Math.random() * 9000000).toString();
    const sygnaturaSprawy = `VIII Ns-Rej.KRS ${Math.floor(100 + Math.random() * 899)}/26`;

    const nowy: PodmiotKRS = {
      id: Date.now().toString(),
      krs: losowyNumerKrs,
      nazwa: wNazwa.trim().toUpperCase(),
      formaPrawna: wForma,
      nip: losowyNip,
      regon: losowyRegon,
      adres: wAdres.trim(),
      kapital: wKapital.trim() || "50 000,00 PLN",
      zarzad: wZarzad.trim(),
      dataRejestracji: new Date().toLocaleDateString("pl-PL"),
      status: "AKTYWNY",
    };

    const lista = [nowy, ...podmioty];
    setPodmioty(lista);
    localStorage.setItem("sad_krs", JSON.stringify(lista));

    setZlozonyWniosekSygnatura(sygnaturaSprawy);
  };

  const resetFormularza = () => {
    setWNazwa("");
    setWAdres("");
    setWKapital("50 000,00 PLN");
    setWZarzad("");
    setWWnioskodawca("");
    setWKontakt("");
    setZlozonyWniosekSygnatura(null);
    setWidok("wybor");
  };

  return (
    <PageShell
      crumbs={[
        "Krajowy Rejestr Sądowy",
        widok === "szukaj" ? "Wyszukiwarka" : widok === "wniosek" ? "Wniosek o wpis" : "Wybór usługi",
      ]}
      title="Krajowy Rejestr Sądowy – Portal Elektroniczny"
    >
      {/* 1. EKRAN GŁÓWNY: DWA KAFELKI WYBORU */}
      {widok === "wybor" && (
        <div className="space-y-6">
          <div className="border-l-4 border-primary bg-surface p-4 text-xs text-muted-foreground">
            Wydział VIII Gospodarczy Krajowego Rejestru Sądowego Sądu Rejonowego Poznań – Stare Miasto w Poznaniu
            prowadzi rejestr przedsiębiorców, stowarzyszeń, innych organizacji społecznych i zawodowych oraz fundacji.
            Wybierz poniżej usługę, z której chcesz skorzystać:
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Kafelek 1: Wyszukiwarka */}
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
                    Przeglądaj rejestr spółek, stowarzyszeń i fundacji. Pobierz lub wydrukuj aktualny odpis urzędowy.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Przejdź do rejestru</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>

            {/* Kafelek 2: Wniosek o wpis */}
            <div
              onClick={() => {
                setZlozonyWniosekSygnatura(null);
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
                    Wniosek o wpis do KRS
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Elektroniczny formularz rejestracji nowego podmiotu gospodarczego lub organizacji (formularz KRS-W3).
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Wypełnij wniosek online</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. EKRAN WYSZUKIWARKI I ODPISU */}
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
            /* ODPIS URZĘDOWY */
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
                  <h2 className="text-lg font-bold uppercase tracking-wider text-primary">
                    Krajowy Rejestr Sądowy
                  </h2>
                  <div className="text-xs italic text-muted-foreground">
                    Sąd Rejonowy Poznań – Stare Miasto w Poznaniu, VIII Wydział Gospodarczy KRS
                  </div>
                  <div className="mt-2 inline-block rounded border border-border bg-muted/40 px-3 py-0.5 text-xs font-sans font-semibold">
                    STAN NA DZIEŃ: {new Date().toLocaleDateString("pl-PL")} | ODPIS AKTUALNY
                  </div>
                </div>

                <div className="mt-6 space-y-6 text-sm">
                  <div className="border border-border p-4">
                    <div className="font-sans text-xs font-bold uppercase tracking-wider text-primary">
                      Dział 1 – Oznaczenie i Forma Prawna
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 font-sans text-xs sm:grid-cols-2">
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
                    <div className="font-sans text-xs font-bold uppercase tracking-wider text-primary">
                      Dział 2 – Kapitał i Reprezentacja
                    </div>
                    <div className="mt-3 space-y-2 font-sans text-xs">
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
            /* WYSZUKIWARKA */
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

      {/* 3. EKRAN WNIOSKU O WPIS DO KRS (FORMULARZ KRS-W3) */}
      {widok === "wniosek" && (
        <div className="space-y-6">
          <button
            onClick={() => resetFormularza()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Powrót do menu głównego KRS
          </button>

          {zlozonyWniosekSygnatura ? (
            /* POTWIERDZENIE ZŁOŻENIA WNIOSKU */
            <div className="border border-green-600 bg-surface p-6 font-serif sm:p-10">
              <div className="flex items-center gap-3 border-b border-border pb-4 text-green-700">
                <CheckCircle2 className="h-8 w-8 shrink-0" />
                <div>
                  <h2 className="text-lg font-bold">Wniosek został pomyślnie przyjęty przez Sąd!</h2>
                  <p className="font-sans text-xs text-muted-foreground">
                    Urzędowe Poświadczenie Odbioru (UPO) – VIII Wydział Gospodarczy KRS
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4 font-sans text-xs">
                <div className="rounded border border-border bg-muted/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Sygnatura akt sprawy:</div>
                  <div className="font-mono text-base font-bold text-primary">{zlozonyWniosekSygnatura}</div>
                  <div className="mt-1 text-muted-foreground">
                    Data i godzina wpływu: {new Date().toLocaleString("pl-PL")}
                  </div>
                </div>

                <p className="text-muted-foreground">
                  Podmiot został wprowadzony do rejestru przedsiębiorców ze statusem <b>AKTYWNY</b>. Możesz już wyszukać podmiot
                  i pobrać jego urzędowy odpis w wyszukiwarce KRS.
                </p>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setWybranyPodmiot(null);
                      setWidok("szukaj");
                    }}
                    className="bg-primary px-4 py-2 font-sans text-xs font-bold text-primary-foreground hover:bg-primary/90"
                  >
                    Przejdź do wyszukiwarki KRS
                  </button>
                  <button
                    onClick={() => resetFormularza()}
                    className="border border-border bg-surface px-4 py-2 font-sans text-xs font-semibold hover:bg-muted"
                  >
                    Złóż kolejny wniosek
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* FORMULARZ ELEKTRONICZNY */
            <form onSubmit={handleZlozWniosek} className="border border-border bg-surface p-6 font-serif shadow-sm sm:p-8">
              <div className="border-b border-border pb-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Formularz Urzędowy KRS-W3
                </div>
                <h2 className="text-lg font-bold text-primary">
                  Wniosek o rejestrację podmiotu w Krajowym Rejestrze Sądowym
                </h2>
                <p className="mt-1 font-sans text-xs text-muted-foreground">
                  Sąd Rejonowy Poznań – Stare Miasto w Poznaniu, VIII Wydział Gospodarczy KRS
                </p>
              </div>

              <div className="mt-6 space-y-6 font-sans text-xs">
                {/* Część A: Podmiot */}
                <div>
                  <h3 className="border-b border-border pb-1 font-serif text-sm font-bold text-primary">
                    Część A: Oznaczenie wnioskowanego podmiotu
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Pełna firma / nazwa podmiotu:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. WIELKOPOLSKIE CENTRUM BIZNESU SP. Z O.O."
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
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Siedziba i dokładny adres (miejscowość, ulica, numer):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. ul. Półwiejska 20/5, 61-851 Poznań"
                        value={wAdres}
                        onChange={(e) => setWAdres(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Skład organu reprezentacji (Zarząd – Imię i nazwisko, pełniona funkcja):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. Jan Kowalski – Prezes Zarządu, Anna Nowak – Członek Zarządu"
                        value={wZarzad}
                        onChange={(e) => setWZarzad(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Część B: Wnioskodawca */}
                <div>
                  <h3 className="border-b border-border pb-1 font-serif text-sm font-bold text-primary">
                    Część B: Dane wnioskodawcy / pełnomocnika
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Imię i nazwisko składającego wniosek:
                      </label>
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
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Adres e-mail lub telefon kontaktowy:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. kontakt@firma.pl lub tel."
                        value={wKontakt}
                        onChange={(e) => setWKontakt(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded border border-primary/20 bg-primary/5 p-3 text-[11px] text-muted-foreground">
                  Złożenie wniosku drogą elektroniczną podlega rejestracji w systemie Sądu Rejonowego Poznań – Stare Miasto w Poznaniu.
                  Wpis do rejestru następuje bezzwłocznie po weryfikacji wymogów formalnych.
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => resetFormularza()}
                    className="border border-border bg-surface px-4 py-2 font-bold text-foreground hover:bg-muted"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-primary px-6 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90"
                  >
                    <Send className="h-4 w-4" /> Złóż wniosek o wpis do KRS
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
