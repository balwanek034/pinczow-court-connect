import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { Search, Building2, FileText, ChevronRight, ArrowLeft, Printer } from "lucide-react";
import { PageShell } from "@/components/court/PageShell";

export const Route = createFileRoute("/krs")({
  head: () => ({
    meta: [
      { title: "Krajowy Rejestr Sądowy – Sąd Rejonowy Poznań – Stare Miasto" },
      { name: "description", content: "Wyszukiwarka podmiotów zarejestrowanych w Krajowym Rejestrze Sądowym." },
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
  const [podmioty, setPodmioty] = useState<PodmiotKRS[]>(STARTOWE_PODMIOTY);
  const [szukaj, setSzukaj] = useState("");
  const [wybranyPodmiot, setWybranyPodmiot] = useState<PodmiotKRS | null>(null);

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

  return (
    <PageShell
      crumbs={["Krajowy Rejestr Sądowy", wybranyPodmiot ? wybranyPodmiot.krs : "Wyszukiwarka"]}
      title="Wyszukiwarka Podmiotów w Krajowym Rejestrze Sądowym"
    >
      {wybranyPodmiot ? (
        /* WIDOK OFICJALNEGO ODPISU KRS */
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
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 font-sans text-xs">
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
        /* WIDOK WYSZUKIWARKI */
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
    </PageShell>
  );
}
