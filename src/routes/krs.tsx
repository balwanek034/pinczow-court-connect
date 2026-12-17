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
  ShieldCheck,
  Scale,
} from "lucide-react";
import { PageShell } from "@/components/court/PageShell";

export const Route = createFileRoute("/krs")({
  head: () => ({
    meta: [
      { title: "Krajowy Rejestr Sądowy – Sąd Rejonowy Poznań – Stare Miasto" },
      { name: "description", content: "Portal Elektroniczny Krajowego Rejestru Sądowego: odpisy aktualne, wyszukiwarka oraz wnioski rejestracyjne KRS-W3." },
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
  kraj: string;
  wojewodztwo: string;
  powiat: string;
  gmina: string;
  miejscowosc: string;
  adres: string;
  kodPocztowy: string;
  emailSpolki: string;
  kapital: string;
  liczbaUdzialow: string;
  wartoscUdzialu: string;
  aktNotarialny: string;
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
  kodPocztowy: string;
  emailSpolki: string;
  kapital: string;
  liczbaUdzialow: string;
  wartoscUdzialu: string;
  aktNotarialny: string;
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
    kraj: "POLSKA",
    wojewodztwo: "WIELKOPOLSKIE",
    powiat: "M. POZNAŃ",
    gmina: "M. POZNAŃ",
    miejscowosc: "POZNAŃ",
    adres: "ul. Garbary 45",
    kodPocztowy: "61-869",
    emailSpolki: "biuro@wkl-poznan.pl",
    kapital: "100 000,00 PLN",
    liczbaUdzialow: "2 000",
    wartoscUdzialu: "50,00 PLN",
    aktNotarialny: "14.02.2021 r., Kancelaria Notarialna w Poznaniu, Notariusz Anna Dąbrowska, Rep. A nr 2104/2021",
    zarzad: "Piotr Wiśniewski (PESEL: 85041209123) – Prezes Zarządu",
    sposobReprezentacji: "Do składania oświadczeń w imieniu spółki uprawniony jest każdy członek zarządu samodzielnie.",
    pkd: "49.41.Z - Transport drogowy towarów (przeważająca), 52.10.B - Magazynowanie i przechowywanie towarów, 52.29.C - Działalność pozostałych agencji transportowych",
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
    kraj: "POLSKA",
    wojewodztwo: "WIELKOPOLSKIE",
    powiat: "M. POZNAŃ",
    gmina: "M. POZNAŃ",
    miejscowosc: "POZNAŃ",
    adres: "ul. Wrocławska 12/4",
    kodPocztowy: "61-838",
    emailSpolki: "kontakt@sm-security.poznan.pl",
    kapital: "50 000,00 PLN",
    liczbaUdzialow: "1 000",
    wartoscUdzialu: "50,00 PLN",
    aktNotarialny: "12.08.2022 r., Kancelaria Notarialna w Poznaniu, Notariusz Krzysztof Kaczmarek, Rep. A nr 5491/2022",
    zarzad: "Marek Kamiński (PESEL: 88100504192) – Prezes Zarządu, Tomasz Nowak (PESEL: 91021408122) – Wiceprezes Zarządu",
    sposobReprezentacji: "W przypadku zarządu wieloosobowego do składania oświadczeń w imieniu spółki wymagane jest współdziałanie dwóch członków zarządu albo jednego członka zarządu łącznie z prokurentem.",
    pkd: "80.10.Z - Działalność ochroniarska, z wyłączeniem obsługi systemów bezpieczeństwa (przeważająca), 80.20.Z - Działalność w zakresie systemów bezpieczeństwa",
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

  // Formularz KRS-W3
  const [wNazwa, setWNazwa] = useState("");
  const [wForma, setWForma] = useState("SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ");
  const [wUlica, setWUlica] = useState("");
  const [wKod, setWKod] = useState("61-851");
  const [wEmailSpolki, setWEmailSpolki] = useState("");
  const [wDataAktu, setWDataAktu] = useState("");
  const [wNotariusz, setWNotariusz] = useState("Notariusz Janusz Wiśniewski, Kancelaria Notarialna w Poznaniu, Rep. A nr 3120/2026");
  const [wKapital, setWKapital] = useState("50 000,00 PLN");
  const [wLiczbaUdzialow, setWLiczbaUdzialow] = useState("1 000");
  const [wWartoscUdzialu, setWWartoscUdzialu] = useState("50,00 PLN");
  const [wReprezentacjaRegula, setWReprezentacjaRegula] = useState(
    "W przypadku zarządu wieloosobowego do składania oświadczeń w imieniu spółki upoważniony jest każdy członek zarządu samodzielnie do kwoty 100.000 zł, a powyżej tej kwoty wymagane jest współdziałanie dwóch członków zarządu."
  );
  const [wSkladZarzadu, setWSkladZarzadu] = useState("");
  const [wPkdGlowny, setWPkdGlowny] = useState("49.41.Z - Transport drogowy towarów");
  const [wPkdDodatkowy, setWPkdDodatkowy] = useState("46.90.Z - Sprzedaż hurtowa niewyspecjalizowana, 52.10.B - Magazynowanie towarów");

  // Wnioskodawca
  const [wWnioskodawca, setWWnioskodawca] = useState("");
  const [wPeselWnioskodawcy, setWPeselWnioskodawcy] = useState("");
  const [wAdresWnioskodawcy, setWAdresWnioskodawcy] = useState("");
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
      kodPocztowy: wKod.trim(),
      emailSpolki: wEmailSpolki.trim(),
      kapital: wKapital.trim(),
      liczbaUdzialow: wLiczbaUdzialow.trim(),
      wartoscUdzialu: wWartoscUdzialu.trim(),
      aktNotarialny: `${wDataAktu.trim()}, ${wNotariusz.trim()}`,
      zarzad: wSkladZarzadu.trim(),
      sposobReprezentacji: wReprezentacjaRegula.trim(),
      pkd: `${wPkdGlowny.trim()} (przeważająca); ${wPkdDodatkowy.trim()}`,
      wnioskodawca: `${wWnioskodawca.trim()}, zam. ${wAdresWnioskodawcy.trim()}`,
      peselWnioskodawcy: wPeselWnioskodawcy.trim(),
      kontakt: wKontakt.trim(),
      oplataSadowa: "500,00 zł (wpis sądowy) + 100,00 zł (ogłoszenie w MSiG) – uiszczono na rachunek Sądu",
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
    setWEmailSpolki("");
    setWDataAktu("");
    setWSkladZarzadu("");
    setWWnioskodawca("");
    setWPeselWnioskodawcy("");
    setWAdresWnioskodawcy("");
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
      title="Elektroniczny Dostęp do Krajowego Rejestru Sądowego"
    >
      {/* 1. EKRAN GŁÓWNY */}
      {widok === "wybor" && (
        <div className="space-y-6">
          <div className="border-l-4 border-primary bg-surface p-4 text-xs leading-relaxed text-muted-foreground">
            <b>Sąd Rejonowy Poznań – Stare Miasto w Poznaniu · VIII Wydział Gospodarczy Krajowego Rejestru Sądowego</b>
            <br />
            Wydział właściwy dla spraw z zakresu rejestru przedsiębiorców oraz rejestru stowarzyszeń, innych organizacji społecznych i zawodowych, fundacji oraz samodzielnych publicznych zakładów opieki zdrowotnej.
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
                    Pobierz urzędowy Aktualny Odpis z Rejestru Przedsiębiorców posiadający moc dokumentu wydawanego przez Centralną Informację KRS.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Przeglądaj rejestr podmiotów</span>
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
                    Wniosek rejestracyjny KRS-W3
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Złóż urzędowy elektroniczny wniosek o rejestrację podmiotu gospodarczego w rejestrze przedsiębiorców KRS.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-bold text-primary">
                <span>Wypełnij formularz KRS-W3 online</span>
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
              <Clock className="h-4 w-4" /> Posiadasz sygnaturę sprawy? Sprawdź zarządzenia orzecznika w toku rejestracji →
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
            <ArrowLeft className="h-4 w-4" /> Powrót do menu głównego KRS
          </button>

          <form onSubmit={handleSzukajStatusu} className="border border-border bg-surface p-6 font-serif shadow-sm">
            <h3 className="text-base font-bold text-primary">Elektroniczne sprawdzanie stanu sprawy rejestrowej</h3>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              Wpisz sygnaturę akt nadaną w Urzędowym Poświadczeniu Odbioru (np. <code>VIII Ns-Rej.KRS 120/26</code>):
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
                Sprawdź stan sprawy
              </button>
            </div>
          </form>

          {wynikStatusu && (
            <div className="border border-border bg-surface p-6 font-serif shadow-sm">
              <div className="border-b border-border pb-3">
                <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">Ewidencja wniosków rejestrowych:</span>
                <h4 className="text-lg font-bold text-primary">{wynikStatusu.nazwa}</h4>
                <div className="font-sans font-mono text-xs text-muted-foreground">Sygnatura: {wynikStatusu.sygnatura}</div>
              </div>

              <div className="mt-4 space-y-3 font-sans text-xs">
                <div><b>Data wpływu do Sądu Rejestrowego:</b> {wynikStatusu.dataWplywu}</div>
                <div><b>Wnioskodawca:</b> {wynikStatusu.wnioskodawca}</div>
                <div className="flex items-center gap-2">
                  <b>Stan rozpoznania:</b>
                  {wynikStatusu.status === "OCZEKUJE NA ROZPOZNANIE" && (
                    <span className="bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                      W TOKU – Sprawa oczekuje na zarządzenie referendarza sądowego
                    </span>
                  )}
                  {wynikStatusu.status === "WPISANY DO KRS" && (
                    <span className="bg-green-100 px-2 py-0.5 font-bold text-green-900">
                      POSTANOWIENIE O WPISIE WYDANE (NADANY NUMER KRS: {wynikStatusu.krsNadany})
                    </span>
                  )}
                  {wynikStatusu.status === "ZWROT WNIOSKU" && (
                    <span className="bg-red-100 px-2 py-0.5 font-bold text-red-900">
                      ZARZĄDZENIE O ZWROCIE WNIOSKU Z POWODU BRAKÓW FORMALNYCH
                    </span>
                  )}
                </div>

                {wynikStatusu.uzasadnienieDecyzji && (
                  <div className="border-l-2 border-primary bg-muted/40 p-3 italic">
                    <b>Uzasadnienie orzecznika:</b> {wynikStatusu.uzasadnienieDecyzji}
                  </div>
                )}
              </div>
            </div>
          )}

          {brakStatusu && (
            <div className="border border-red-300 bg-red-50 p-4 text-xs text-red-900">
              Nie znaleziono sprawy rejestrowej o podanej sygnaturze. Upewnij się, czy numer został wpisany poprawnie.
            </div>
          )}
        </div>
      )}

      {/* 3. WYSZUKIWARKA I AUTENTYCZNY ODPIS */}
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
            /* WIDOK OFICJALNEGO ODPISU AKTUALNEGO Z REJESTRU PRZEDSIĘBIORCÓW */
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
                  <Printer className="h-3.5 w-3.5" /> Drukuj oficjalny odpis KRS
                </button>
              </div>

              {/* DOKUMENT URZĘDOWY */}
              <div className="border-2 border-foreground/30 bg-surface p-6 font-serif shadow-md sm:p-10 text-foreground">
                <div className="border-b-2 border-foreground/80 pb-4 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    CENTRALNA INFORMACJA KRAJOWEGO REJESTRU SĄDOWEGO
                  </div>
                  <h1 className="mt-1 text-base font-extrabold uppercase tracking-wider text-primary sm:text-xl">
                    KRAJOWY REJESTR SĄDOWY
                  </h1>
                  <div className="mt-1 text-xs font-bold">
                    Stan na dzień: {new Date().toLocaleDateString("pl-PL")} godz. 12:00:00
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
                      Dział 1 – Podstawowe dane o podmiocie
                    </div>
                    <div className="divide-y divide-foreground/20">
                      <div className="p-3">
                        <div className="font-bold text-muted-foreground">Rubryka 1 – Dane podmiotu:</div>
                        <div className="mt-1 grid gap-2 sm:grid-cols-2">
                          <div><b>1. Oznaczenie formy prawnej:</b> {wybranyPodmiot.formaPrawna}</div>
                          <div><b>2. Numer REGON:</b> <span className="font-mono">{wybranyPodmiot.regon}</span></div>
                          <div><b>3. Numer NIP:</b> <span className="font-mono">{wybranyPodmiot.nip}</span></div>
                          <div><b>4. Czy posiada status OPP:</b> NIE</div>
                          <div className="sm:col-span-2"><b>5. Firma, pod którą spółka działa:</b> <span className="font-bold text-primary">{wybranyPodmiot.nazwa}</span></div>
                        </div>
                      </div>

                      <div className="p-3">
                        <div className="font-bold text-muted-foreground">Rubryka 2 – Siedziba i adres:</div>
                        <div className="mt-1 grid gap-2 sm:grid-cols-2">
                          <div><b>1. Kraj:</b> {wybranyPodmiot.kraj || "POLSKA"}</div>
                          <div><b>2. Województwo:</b> {wybranyPodmiot.wojewodztwo || "WIELKOPOLSKIE"}</div>
                          <div><b>3. Powiat:</b> {wybranyPodmiot.powiat || "M. POZNAŃ"}</div>
                          <div><b>4. Gmina:</b> {wybranyPodmiot.gmina || "M. POZNAŃ"}</div>
                          <div><b>5. Miejscowość:</b> {wybranyPodmiot.miejscowosc || "POZNAŃ"}</div>
                          <div><b>6. Ulica i numer:</b> {wybranyPodmiot.adres}</div>
                          <div><b>7. Kod pocztowy:</b> {wybranyPodmiot.kodPocztowy || "61-851"}</div>
                          <div><b>8. Adres poczty elektronicznej:</b> {wybranyPodmiot.emailSpolki || "brak wpisu"}</div>
                        </div>
                      </div>

                      <div className="p-3">
                        <div className="font-bold text-muted-foreground">Rubryka 4 – Informacje o umowie spółki:</div>
                        <div className="mt-1">
                          <b>Akt założycielski:</b> {wybranyPodmiot.aktNotarialny || "Sporządzono w formie aktu notarialnego w Poznaniu."}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DZIAŁ 2 */}
                  <div className="border border-foreground/30">
                    <div className="border-b border-foreground/30 bg-muted/60 p-2 font-bold uppercase text-primary">
                      Dział 2 – Reprezentacja, Kapitał i Nadzór
                    </div>
                    <div className="divide-y divide-foreground/20">
                      <div className="p-3">
                        <div className="font-bold text-muted-foreground">Rubryka 1 – Kapitał zakładowy:</div>
                        <div className="mt-1 grid gap-2 sm:grid-cols-3">
                          <div><b>1. Wysokość kapitału:</b> <span className="font-bold">{wybranyPodmiot.kapital}</span></div>
                          <div><b>2. Liczba udziałów:</b> {wybranyPodmiot.liczbaUdzialow || "1 000"}</div>
                          <div><b>3. Wartość 1 udziału:</b> {wybranyPodmiot.wartoscUdzialu || "50,00 PLN"}</div>
                        </div>
                      </div>

                      <div className="p-3">
                        <div className="font-bold text-muted-foreground">Rubryka 2 – Organ uprawniony do reprezentacji:</div>
                        <div className="mt-1 space-y-1">
                          <div><b>1. Nazwa organu:</b> ZARZĄD</div>
                          <div><b>2. Sposób reprezentacji:</b> {wybranyPodmiot.sposobReprezentacji || "Do składania oświadczeń w imieniu spółki uprawniony jest każdy członek zarządu samodzielnie."}</div>
                          <div className="pt-2"><b>3. Skład organu (osoby wchodzące w skład):</b></div>
                          <div className="rounded border border-foreground/20 bg-muted/20 p-2 font-semibold text-primary">
                            {wybranyPodmiot.zarzad}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DZIAŁ 3 */}
                  <div className="border border-foreground/30">
                    <div className="border-b border-foreground/30 bg-muted/60 p-2 font-bold uppercase text-primary">
                      Dział 3 – Przedmiot działalności
                    </div>
                    <div className="p-3">
                      <div className="font-bold text-muted-foreground">Rubryka 1 – Przedmiot działalności gospodarczej wg PKD:</div>
                      <div className="mt-1 leading-relaxed">
                        {wybranyPodmiot.pkd || "Działalność gospodarcza określona w akcie notarialnym spółki."}
                      </div>
                    </div>
                  </div>

                  {/* DZIAŁ 4 */}
                  <div className="border border-foreground/30">
                    <div className="border-b border-foreground/30 bg-muted/60 p-2 font-bold uppercase text-primary">
                      Dział 4 – Wierzytelności i Zaległości
                    </div>
                    <div className="p-3 text-muted-foreground italic">
                      Brak wpisów o zaległościach podatkowych, celnych lub egzekucyjnych.
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t-2 border-foreground/30 pt-4 text-center text-[10px] text-muted-foreground">
                  <div>Identyfikator wydruku: <b>RP/KRS/{wybranyPodmiot.krs}/{new Date().getFullYear()}08141201</b></div>
                  <div className="mt-1">
                    Wydruk ma moc dokumentu wydawanego przez Centralną Informację KRS na podstawie art. 4 ust. 4aa ustawy z dnia 20 sierpnia 1997 r. o Krajowym Rejestrze Sądowym (Dz.U. z 2024 r. poz. 979).
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* WYSZUKIWARKA */
            <div className="space-y-6">
              <div className="border border-border bg-surface p-4 shadow-sm">
                <label className="block text-xs font-bold uppercase text-primary">
                  Wyszukiwarka podmiotów w Rejestrze Przedsiębiorców i Organizacji Społecznych:
                </label>
                <div className="mt-2 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={szukaj}
                      onChange={(e) => setSzukaj(e.target.value)}
                      placeholder="Wpisz nazwę podmiotu, numer KRS (10 cyfr), NIP lub REGON..."
                      className="w-full border border-border bg-background py-2 pl-9 pr-3 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs text-muted-foreground">
                  Zarejestrowane podmioty spełniające kryteria: <span className="font-bold text-foreground">{przefiltrowane.length}</span>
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
                          {p.adres}, {p.kodPocztowy || "61-851"} {p.miejscowosc || "Poznań"} · NIP: {p.nip} · REGON: {p.regon}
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
                    Nie znaleziono podmiotów spełniających podane kryteria w rejestrze Sądu Rejonowego Poznań – Stare Miasto.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. ROZBUDOWANY FORMULARZ KRS-W3 ORAZ UPO */}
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
                  <div><b>Opłata rejestrowa:</b> {ostatniWniosek.oplataSadowa}</div>
                  <div><b>Pouczenie procesowe:</b> Wniosek został zarejestrowany pod wskazaną sygnaturą akt. Po zbadaniu wymogów formalnych i materialnych referendarz sądowy wyda postanowienie o wpisie podmiotu do Krajowego Rejestru Sądowego albo zarządzenie o wezwaniu do usunięcia braków formalnych.</div>
                </div>

                <div className="flex flex-wrap gap-3 pt-4">
                  <button
                    onClick={() => window.print()}
                    className="border border-border bg-surface px-4 py-2 font-bold hover:bg-muted"
                  >
                    Drukuj urzędowe UPO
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
            /* PEŁNY REALISTYCZNY FORMULARZ KRS-W3 */
            <form onSubmit={handleZlozWniosek} className="border border-border bg-surface p-6 font-serif shadow-sm sm:p-8">
              <div className="border-b border-border pb-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">FORMULARZ KRS-W3</span>
                  <span className="text-[11px] text-muted-foreground">Wydział VIII Gospodarczy KRS</span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-primary">
                  Wniosek o rejestrację podmiotu w rejestrze przedsiębiorców
                </h2>
                <p className="font-sans text-xs text-muted-foreground">
                  Sąd Rejonowy Poznań – Stare Miasto w Poznaniu · VIII Wydział Gospodarczy KRS
                </p>
              </div>

              <div className="mt-6 space-y-6 font-sans text-xs">
                {/* CZĘŚĆ I: DANE WNIOSKODAWCY */}
                <div className="border border-border p-4 bg-muted/10">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    Część I: Dane wnioskodawcy / osoby upoważnionej
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Imię i nazwisko wnioskodawcy:</label>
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
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Adres zamieszkania / do doręczeń:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. ul. Półwiejska 10/2, 61-851 Poznań"
                        value={wAdresWnioskodawcy}
                        onChange={(e) => setWAdresWnioskodawcy(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Telefon lub e-mail do kontaktu:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. jan.kowalski@poczta.pl / tel. 601 234 567"
                        value={wKontakt}
                        onChange={(e) => setWKontakt(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* CZĘŚĆ II: DANE SPÓŁKI */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    Część II: Oznaczenie nowo zawiązywanej spółki
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Firma (nazwa) spółki ze wskazaniem formy prawnej:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. WIELKOPOLSKA KOMPANIA LOGISTYCZNA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ"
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
                        <option value="SPÓŁKA KOMANDYTOWA">Spółka Komandytowa (Sp.k.)</option>
                        <option value="SPÓŁKA JAWNA">Spółka Jawna (Sp.j.)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Adres poczty elektronicznej spółki:</label>
                      <input
                        type="email"
                        placeholder="np. zarzad@spolka.poznan.pl"
                        value={wEmailSpolki}
                        onChange={(e) => setWEmailSpolki(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Ulica, nr domu i lokalu w Poznaniu:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. ul. Garbary 45"
                        value={wUlica}
                        onChange={(e) => setWUlica(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Kod pocztowy i miejscowość:</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={wKod}
                          onChange={(e) => setWKod(e.target.value)}
                          className="w-28 border border-border bg-background px-3 py-1.5 font-mono"
                        />
                        <input
                          type="text"
                          disabled
                          value="Poznań"
                          className="flex-1 border border-border bg-muted px-3 py-1.5 text-muted-foreground font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* CZĘŚĆ III: UMOWA SPÓŁKI I KAPITAŁ */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    Część III: Umowa spółki oraz kapitał zakładowy
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Data aktu notarialnego:</label>
                      <input
                        type="text"
                        required
                        placeholder="np. 15 marca 2026 r."
                        value={wDataAktu}
                        onChange={(e) => setWDataAktu(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Notariusz i numer Repertorium A:</label>
                      <input
                        type="text"
                        required
                        value={wNotariusz}
                        onChange={(e) => setWNotariusz(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Wysokość kapitału zakładowego:</label>
                      <input
                        type="text"
                        required
                        value={wKapital}
                        onChange={(e) => setWKapital(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Łączna liczba udziałów:</label>
                      <input
                        type="text"
                        required
                        value={wLiczbaUdzialow}
                        onChange={(e) => setWLiczbaUdzialow(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Wartość nominalna 1 udziału:</label>
                      <input
                        type="text"
                        required
                        value={wWartoscUdzialu}
                        onChange={(e) => setWWartoscUdzialu(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* CZĘŚĆ IV: ZARZĄD I REPREZENTACJA */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    Część IV: Organ reprezentacji (Zarząd) i sposób składania oświadczeń
                  </h3>
                  <div className="mt-3 space-y-3">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Sposób reprezentacji spółki (reguła z umowy spółki):
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={wReprezentacjaRegula}
                        onChange={(e) => setWReprezentacjaRegula(e.target.value)}
                        className="w-full border border-border bg-background p-2"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">
                        Osoby wchodzące w skład Zarządu (Imię, nazwisko, PESEL, funkcja):
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="np. Piotr Wiśniewski (PESEL: 85041209123) – Prezes Zarządu, Anna Nowak (PESEL: 91021408122) – Wiceprezes Zarządu"
                        value={wSkladZarzadu}
                        onChange={(e) => setWSkladZarzadu(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* CZĘŚĆ V: KODY PKD */}
                <div className="border border-border p-4">
                  <h3 className="font-serif text-sm font-bold text-primary border-b border-border pb-1">
                    Część V: Przedmiot działalności wg Polskiej Klasyfikacji Działalności (PKD)
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Przeważający kod PKD:</label>
                      <input
                        type="text"
                        required
                        value={wPkdGlowny}
                        onChange={(e) => setWPkdGlowny(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold uppercase text-muted-foreground">Pozostałe kody PKD:</label>
                      <input
                        type="text"
                        required
                        value={wPkdDodatkowy}
                        onChange={(e) => setWPkdDodatkowy(e.target.value)}
                        className="w-full border border-border bg-background px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* CZĘŚĆ VI: OPŁATY I OŚWIADCZENIA */}
                <div className="border border-border bg-muted/20 p-4 text-[11px] leading-relaxed text-muted-foreground">
                  <div className="font-bold text-foreground">Oświadczenie wnioskodawcy:</div>
                  <ul className="mt-1 list-disc pl-4 space-y-1">
                    <li>Oświadczam, że kapitał zakładowy spółki został wniesiony w całości przez wspólników.</li>
                    <li>Do wniosku dołączono listę wspólników oraz zgodę członków zarządu na powołanie.</li>
                    <li>Uiszczono należną opłatę sądową w wysokości <b>500,00 zł</b> oraz opłatę za ogłoszenie w Monitorze Sądowym i Gospodarczym w wysokości <b>100,00 zł</b>.</li>
                  </ul>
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
                    <Send className="h-4 w-4" /> Złóż wniosek KRS-W3 do Sądu Rejestrowego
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
