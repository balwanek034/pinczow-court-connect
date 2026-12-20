import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CalendarDays, Gavel, LogOut, Megaphone, ShieldCheck, Mail, Building2, Check } from "lucide-react";
import { useNoweZapytania } from "@/lib/zapytania-licznik";
import { PageShell } from "@/components/court/PageShell";
import { useWyloguj } from "@/components/court/UserMenu";
import { useAuth } from "@/hooks/useAuth";
import {
  aktualnosciQueryOptions,
  orzeczeniaQueryOptions,
  podmiotyKrsQueryOptions,
  wnioskiKrsQueryOptions,
  wokandaQueryOptions,
} from "@/lib/sad-queries";
import {
  zatwierdzWniosekKrs,
  zwrocWniosekKrs,
  usunWniosekKrs,
  dodajPodmiotKrs,
  usunPodmiotKrs,
  dodajWokande,
  usunWokande,
  dodajOrzeczenie,
  usunOrzeczenie,
  dodajAktualnosc,
  usunAktualnosc,
} from "@/lib/sad.functions";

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

// Zamienia błąd z serwera na czytelny komunikat dla pracownika.
function opisBledu(e: unknown): string {
  const msg = e instanceof Error ? e.message : "";
  try {
    const lista: unknown = JSON.parse(msg);
    if (Array.isArray(lista)) {
      const pierwszy: unknown = lista[0];
      if (pierwszy && typeof pierwszy === "object" && "message" in pierwszy && "path" in pierwszy) {
        const pole = Array.isArray(pierwszy.path) ? String(pierwszy.path[0] ?? "") : "";
        return `Nie zapisano – popraw pole${pole ? ` „${pole}”` : ""}: ${String(pierwszy.message)}`;
      }
    }
  } catch {
    // zwykły komunikat tekstowy
  }
  return msg || "Nie udało się zapisać. Spróbuj ponownie.";
}

function Panel() {
  const { profil, user, isAdmin, isPracownik, loading } = useAuth();
  const wyloguj = useWyloguj();
  const noweZapytania = useNoweZapytania();
  const queryClient = useQueryClient();

  const [aktywnaZakladka, setAktywnaZakladka] = useState<"krs" | "wokanda" | "orzecznictwo" | "aktualnosci">("krs");

  // Wspólne zachowanie po zapisie: odśwież wszystkie listy (panel i strony publiczne) i pokaż komunikat.
  const odswiez = () => void queryClient.invalidateQueries({ queryKey: ["sad"] });
  const poZapisie = (komunikat: string, wyczysc?: () => void) => ({
    onSuccess: () => {
      odswiez();
      wyczysc?.();
      toast.success(komunikat);
    },
    onError: (e: unknown) => toast.error(opisBledu(e)),
  });

  // Dane z bazy
  const { data: krsWnioski = [] } = useQuery({ ...wnioskiKrsQueryOptions(), enabled: isPracownik });
  const { data: krsPodmioty = [] } = useQuery(podmiotyKrsQueryOptions());
  const { data: wokandy = [] } = useQuery(wokandaQueryOptions());
  const { data: orzeczenia = [] } = useQuery(orzeczeniaQueryOptions());
  const { data: aktualnosci = [] } = useQuery(aktualnosciQueryOptions());

  // KRS – wpis bezpośredni
  const [krsNazwa, setKrsNazwa] = useState("");
  const [krsForma, setKrsForma] = useState("SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ");
  const [krsNip, setKrsNip] = useState("");
  const [krsRegon, setKrsRegon] = useState("");
  const [krsAdres, setKrsAdres] = useState("");
  const [krsKapital, setKrsKapital] = useState("50 000,00 PLN");
  const [krsZarzad, setKrsZarzad] = useState("");

  const dodajPodmiotMutation = useMutation({
    mutationFn: useServerFn(dodajPodmiotKrs),
    ...poZapisie("Wpisano podmiot do rejestru KRS.", () => {
      setKrsNazwa("");
      setKrsNip("");
      setKrsRegon("");
      setKrsAdres("");
      setKrsZarzad("");
    }),
  });
  const usunPodmiotMutation = useMutation({
    mutationFn: useServerFn(usunPodmiotKrs),
    ...poZapisie("Wykreślono podmiot z rejestru KRS."),
  });

  // KRS – wnioski
  const zatwierdzMutation = useMutation({
    mutationFn: useServerFn(zatwierdzWniosekKrs),
    onSuccess: (wynik: { krs: string }) => {
      odswiez();
      toast.success(`Wydano postanowienie o wpisie. Nadano numer KRS: ${wynik.krs}`);
    },
    onError: (e: unknown) => toast.error(opisBledu(e)),
  });
  const zwrocMutation = useMutation({
    mutationFn: useServerFn(zwrocWniosekKrs),
    ...poZapisie("Zarządzono zwrot wniosku z powodu braków formalnych."),
  });
  const usunWniosekMutation = useMutation({
    mutationFn: useServerFn(usunWniosekKrs),
    ...poZapisie("Usunięto wniosek z ewidencji."),
  });

  // Wokanda
  const [sygnatura, setSygnatura] = useState("");
  const [dataSprawy, setDataSprawy] = useState("");
  const [godzina, setGodzina] = useState("");
  const [sala, setSala] = useState("");
  const [wydzialWokandy, setWydzialWokandy] = useState("I Wydział Cywilny");
  const [sedziaWokandy, setSedziaWokandy] = useState("");
  const [przedmiotWokandy, setPrzedmiotWokandy] = useState("");

  const dodajWokandeMutation = useMutation({
    mutationFn: useServerFn(dodajWokande),
    ...poZapisie("Dodano sprawę do wokandy.", () => {
      setSygnatura("");
      setGodzina("");
      setSala("");
      setPrzedmiotWokandy("");
    }),
  });
  const usunWokandeMutation = useMutation({
    mutationFn: useServerFn(usunWokande),
    ...poZapisie("Usunięto sprawę z wokandy."),
  });

  // Orzeczenia
  const [orzeczenieSygn, setOrzeczenieSygn] = useState("");
  const [orzeczenieData, setOrzeczenieData] = useState("");
  const [orzeczenieWydzial, setOrzeczenieWydzial] = useState("I Wydział Cywilny");
  const [orzeczenieRodzaj, setOrzeczenieRodzaj] = useState<"Wyrok" | "Postanowienie">("Wyrok");
  const [orzeczenieSedzia, setOrzeczenieSedzia] = useState("");
  const [orzeczeniePrzedmiot, setOrzeczeniePrzedmiot] = useState("");
  const [orzeczenieSentencja, setOrzeczenieSentencja] = useState("");
  const [orzeczenieUzasadnienie, setOrzeczenieUzasadnienie] = useState("");

  const dodajOrzeczenieMutation = useMutation({
    mutationFn: useServerFn(dodajOrzeczenie),
    ...poZapisie("Opublikowano orzeczenie.", () => {
      setOrzeczenieSygn("");
      setOrzeczenieData("");
      setOrzeczeniePrzedmiot("");
      setOrzeczenieSentencja("");
      setOrzeczenieUzasadnienie("");
    }),
  });
  const usunOrzeczenieMutation = useMutation({
    mutationFn: useServerFn(usunOrzeczenie),
    ...poZapisie("Usunięto orzeczenie."),
  });

  // Ogłoszenia
  const [aktTytul, setAktTytul] = useState("");
  const [aktSkrot, setAktSkrot] = useState("");
  const [aktKategoria, setAktKategoria] = useState("Komunikat");

  const dodajAktualnoscMutation = useMutation({
    mutationFn: useServerFn(dodajAktualnosc),
    ...poZapisie("Opublikowano ogłoszenie.", () => {
      setAktTytul("");
      setAktSkrot("");
    }),
  });
  const usunAktualnoscMutation = useMutation({
    mutationFn: useServerFn(usunAktualnosc),
    ...poZapisie("Usunięto ogłoszenie."),
  });

  const oczekujaceWnioski = krsWnioski.filter((w) => w.status === "OCZEKUJE NA ROZPOZNANIE");

  if (loading) {
    return (
      <PageShell crumbs={["Panel pracownika"]} title="Panel pracownika">
        <div className="p-8 text-center text-sm text-muted-foreground">Weryfikacja sesji...</div>
      </PageShell>
    );
  }

  return (
    <PageShell crumbs={["Panel pracownika"]} title="Panel pracownika">
      {/* Górny pasek informacji */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-4">
        <div>
          <span className="text-xs text-muted-foreground">Zalogowany jako:</span>
          <h2 className="font-serif text-base font-bold text-primary">
            {profil?.full_name || user?.email}
          </h2>
          <span className="inline-block rounded bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary uppercase">
            {isAdmin ? "Administrator" : "Pracownik"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 border border-primary bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Panel Administratora
            </Link>
          )}
          <Link
            to="/korespondencja"
            className="relative inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1.5 text-xs font-bold text-primary hover:bg-muted"
          >
            <Mail className="h-3.5 w-3.5" /> Korespondencja
            {noweZapytania > 0 && (
              <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.2 text-[10px] text-white">
                {noweZapytania}
              </span>
            )}
          </Link>
          <button
            onClick={wyloguj}
            className="inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" /> Wyloguj
          </button>
        </div>
      </div>

      {/* Zakładki */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-2">
        <button
          onClick={() => setAktywnaZakladka("krs")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase transition-colors ${
            aktywnaZakladka === "krs"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Building2 className="h-4 w-4" /> Krajowy Rejestr Sądowy (KRS)
          {oczekujaceWnioski.length > 0 && (
            <span className="rounded-full bg-amber-600 px-1.5 py-0.2 text-[10px] text-white">
              {oczekujaceWnioski.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setAktywnaZakladka("wokanda")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase transition-colors ${
            aktywnaZakladka === "wokanda"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <CalendarDays className="h-4 w-4" /> Wokanda ({wokandy.length})
        </button>

        <button
          onClick={() => setAktywnaZakladka("orzecznictwo")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase transition-colors ${
            aktywnaZakladka === "orzecznictwo"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Gavel className="h-4 w-4" /> Baza Orzeczeń ({orzeczenia.length})
        </button>

        <button
          onClick={() => setAktywnaZakladka("aktualnosci")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase transition-colors ${
            aktywnaZakladka === "aktualnosci"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Megaphone className="h-4 w-4" /> Ogłoszenia ({aktualnosci.length})
        </button>
      </div>

      {/* SEKCJA KRS */}
      {aktywnaZakladka === "krs" && (
        <div className="space-y-6">
          <div className="border border-border bg-surface p-4">
            <h3 className="font-serif text-sm font-bold text-primary">
              Wpływające wnioski o rejestrację podmiotów (VIII Ns-Rej.KRS)
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Wnioski złożone przez obywateli na formularzu elektronicznym KRS-W3:
            </p>

            <div className="mt-4 space-y-3">
              {krsWnioski.map((w) => (
                <div key={w.id} className="border border-border bg-background p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                    <div>
                      <span className="font-mono font-bold text-primary">{w.sygnatura}</span>
                      <span className="ml-2 font-serif font-bold text-foreground">{w.nazwa}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 font-bold text-[10px] uppercase ${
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

                  <div className="mt-2 grid gap-1 sm:grid-cols-2 text-muted-foreground">
                    <div><b>Wnioskodawca:</b> {w.wnioskodawca} (kontakt: {w.kontakt})</div>
                    <div><b>Siedziba:</b> {w.adres}, {w.miejscowosc}</div>
                    <div><b>Kapitał:</b> {w.kapital}</div>
                    <div><b>Zarząd:</b> {w.zarzad}</div>
                    <div className="sm:col-span-2"><b>Reprezentacja:</b> {w.sposobReprezentacji}</div>
                    <div className="sm:col-span-2"><b>PKD:</b> {w.pkd}</div>
                    <div><b>Data wpływu:</b> {w.dataWplywu}</div>
                    {w.krsNadany && <div><b>Nadany numer KRS:</b> {w.krsNadany}</div>}
                    {w.uzasadnienieDecyzji && <div className="sm:col-span-2"><b>Decyzja:</b> {w.uzasadnienieDecyzji}</div>}
                  </div>

                  {w.status === "OCZEKUJE NA ROZPOZNANIE" && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                      <button
                        onClick={() => zatwierdzMutation.mutate({ data: { id: w.id } })}
                        disabled={zatwierdzMutation.isPending}
                        className="inline-flex items-center gap-1.5 bg-primary px-3 py-1.5 font-bold uppercase text-primary-foreground hover:bg-primary/90"
                      >
                        <Check className="h-3.5 w-3.5" /> Wydaj postanowienie o wpisie do KRS
                      </button>
                      <button
                        onClick={() => {
                          const powod = prompt("Podaj przyczynę zwrotu wniosku (braki formalne):");
                          if (powod === null) return;
                          if (powod.trim().length < 5) {
                            toast.error("Podaj przyczynę zwrotu (co najmniej 5 znaków).");
                            return;
                          }
                          zwrocMutation.mutate({ data: { id: w.id, powod: powod.trim() } });
                        }}
                        className="inline-flex items-center gap-1.5 border border-red-300 bg-red-50 px-3 py-1.5 font-bold uppercase text-red-900 hover:bg-red-100"
                      >
                        Zwróć wniosek (braki)
                      </button>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="mt-2 text-right">
                      <button
                        onClick={() => {
                          if (confirm("Usunąć ten wniosek z ewidencji?")) {
                            usunWniosekMutation.mutate({ data: { id: w.id } });
                          }
                        }}
                        className="text-[11px] text-red-600 hover:underline"
                      >
                        Usuń z ewidencji
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {krsWnioski.length === 0 && (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  Brak wpływających wniosków KRS w bazie danych.
                </div>
              )}
            </div>
          </div>

          {isAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                dodajPodmiotMutation.mutate({
                data: {
                  nazwa: krsNazwa.trim(),
                  formaPrawna: krsForma,
                  nip: krsNip.trim(),
                  regon: krsRegon.trim(),
                  adres: krsAdres.trim(),
                  kapital: krsKapital.trim(),
                  zarzad: krsZarzad.trim(),
                },
              });
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <h3 className="font-serif text-sm font-bold text-primary">Wpisz podmiot bezpośrednio do rejestru KRS</h3>
            <p className="mt-1 text-muted-foreground">Numer KRS zostanie nadany automatycznie.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block font-bold text-muted-foreground sm:col-span-2">
                Nazwa (firma) podmiotu:
                <input required minLength={3} value={krsNazwa} onChange={(e) => setKrsNazwa(e.target.value)} placeholder="np. TRANS-POZ SP. Z O.O." className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground" />
              </label>
              <label className="block font-bold text-muted-foreground">
                Forma prawna:
                <select value={krsForma} onChange={(e) => setKrsForma(e.target.value)} className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground">
                  <option>SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ</option>
                  <option>SPÓŁKA AKCYJNA</option>
                  <option>SPÓŁKA JAWNA</option>
                  <option>SPÓŁKA KOMANDYTOWA</option>
                  <option>STOWARZYSZENIE</option>
                  <option>FUNDACJA</option>
                </select>
              </label>
              <label className="block font-bold text-muted-foreground">
                Kapitał zakładowy:
                <input required value={krsKapital} onChange={(e) => setKrsKapital(e.target.value)} className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground" />
              </label>
              <label className="block font-bold text-muted-foreground">
                NIP (10 cyfr):
                <input required inputMode="numeric" pattern="\d{10}" maxLength={10} title="NIP musi mieć dokładnie 10 cyfr" value={krsNip} onChange={(e) => setKrsNip(e.target.value)} placeholder="7781234567" className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground" />
              </label>
              <label className="block font-bold text-muted-foreground">
                REGON (9 cyfr):
                <input required inputMode="numeric" pattern="\d{9}" maxLength={9} title="REGON musi mieć dokładnie 9 cyfr" value={krsRegon} onChange={(e) => setKrsRegon(e.target.value)} placeholder="301234567" className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground" />
              </label>
              <label className="block font-bold text-muted-foreground sm:col-span-2">
                Adres siedziby:
                <input required minLength={3} value={krsAdres} onChange={(e) => setKrsAdres(e.target.value)} placeholder="np. ul. Półwiejska 12, Poznań" className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground" />
              </label>
              <label className="block font-bold text-muted-foreground sm:col-span-2">
                Zarząd (osoby i funkcje):
                <input required minLength={2} value={krsZarzad} onChange={(e) => setKrsZarzad(e.target.value)} placeholder="np. Jan Kowalski – Prezes Zarządu" className="mt-1 w-full border border-border bg-background px-3 py-1.5 font-normal text-foreground" />
              </label>
            </div>
              <div className="mt-4 text-right">
                <button type="submit" disabled={dodajPodmiotMutation.isPending} className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                  Wpisz do KRS
                </button>
              </div>
            </form>
          )}

          {!isAdmin && (
            <p className="border border-border bg-surface p-4 text-xs text-muted-foreground">
              Bezpośrednie wpisy do KRS oraz wykreślanie podmiotów są dostępne wyłącznie dla administratora.
            </p>
          )}

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="mb-3 font-serif font-bold text-primary">Zarejestrowane podmioty w KRS ({krsPodmioty.length})</h4>
            <div className="divide-y divide-border">
              {krsPodmioty.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <span className="mr-2 font-mono font-bold text-primary">KRS {p.krs}</span>
                    <span>{p.nazwa} · {p.formaPrawna} · wpis z dnia {p.dataRejestracji}</span>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        if (confirm(`Wykreślić podmiot ${p.nazwa} z rejestru?`)) usunPodmiotMutation.mutate({ data: { id: p.id } });
                      }}
                      className="shrink-0 text-red-600 hover:underline"
                    >
                      Wykreśl
                    </button>
                  )}
                </div>
              ))}
              {krsPodmioty.length === 0 && <p className="py-4 text-center text-muted-foreground">Brak podmiotów w rejestrze.</p>}
            </div>
          </div>
        </div>
      )}

      {/* SEKCJA WOKANDY */}
      {aktywnaZakladka === "wokanda" && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dodajWokandeMutation.mutate({
                data: {
                  sygnatura: sygnatura.trim(),
                  data: dataSprawy,
                  godzina: godzina.trim(),
                  sala: sala.trim(),
                  wydzial: wydzialWokandy,
                  przewodniczacy: sedziaWokandy.trim(),
                  rodzaj_sprawy: przedmiotWokandy.trim(),
                },
              });
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <h3 className="font-serif text-sm font-bold text-primary">Wyznacz posiedzenie / rozprawę</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Sygnatura akt:</label>
                <input
                  type="text"
                  required
                  placeholder="np. I C 214/26"
                  value={sygnatura}
                  onChange={(e) => setSygnatura(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Data posiedzenia:</label>
                <input
                  type="date"
                  required
                  value={dataSprawy}
                  onChange={(e) => setDataSprawy(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Godzina:</label>
                <input
                  type="time"
                  required
                  value={godzina}
                  onChange={(e) => setGodzina(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Sala rozpraw:</label>
                <input
                  type="text"
                  required
                  placeholder="np. Sala 104"
                  value={sala}
                  onChange={(e) => setSala(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Wydział sądu:</label>
                <select
                  value={wydzialWokandy}
                  onChange={(e) => setWydzialWokandy(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                >
                  <option>I Wydział Cywilny</option>
                  <option>IV Wydział Rodzinny i Nieletnich</option>
                  <option>V Wydział Ksiąg Wieczystych</option>
                  <option>VII Wydział Karny </option>
                  <option>VIII Wydział Gospodarczy, ds. Upadłościowych i Restrukturyzacyjnych i Pracy </option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Przewodniczący:</label>
                <input
                  type="text"
                  required
                  placeholder="np. SSO Anna Nowak"
                  value={sedziaWokandy}
                  onChange={(e) => setSedziaWokandy(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block font-bold text-muted-foreground">Przedmiot sprawy:</label>
                <input
                  type="text"
                  required
                  placeholder="np. o zapłatę"
                  value={przedmiotWokandy}
                  onChange={(e) => setPrzedmiotWokandy(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
            </div>
            <div className="mt-4 text-right">
              <button
                type="submit"
                disabled={dodajWokandeMutation.isPending}
                className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90"
              >
                Dodaj do wokandy
              </button>
            </div>
          </form>

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="font-serif font-bold text-primary mb-3">Wprowadzone sprawy w wokandzie ({wokandy.length})</h4>
            <div className="divide-y divide-border">
              {wokandy.map((w) => (
                <div key={w.id} className="py-2 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-primary mr-2">{w.sygnatura}</span>
                    <span>{w.data} ({w.godzina}), {w.sala} · {w.przewodniczacy} ({w.rodzaj_sprawy})</span>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => usunWokandeMutation.mutate({ data: { id: w.id } })}
                      className="text-red-600 hover:underline"
                    >
                      Usuń
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SEKCJA ORZECZEŃ */}
      {aktywnaZakladka === "orzecznictwo" && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dodajOrzeczenieMutation.mutate({
                data: {
                  sygnatura: orzeczenieSygn.trim(),
                  data_orzeczenia: orzeczenieData.trim(),
                  wydzial: orzeczenieWydzial,
                  rodzaj: orzeczenieRodzaj,
                  sedzia: orzeczenieSedzia.trim(),
                  przedmiot: orzeczeniePrzedmiot.trim(),
                  sentencja: orzeczenieSentencja.trim(),
                  uzasadnienie: orzeczenieUzasadnienie.trim(),
                },
              });
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <h3 className="font-serif text-sm font-bold text-primary">Publikacja nowego orzeczenia</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Sygnatura akt:</label>
                <input
                  type="text"
                  required
                  placeholder="np. I C 45/26"
                  value={orzeczenieSygn}
                  onChange={(e) => setOrzeczenieSygn(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Data wydania:</label>
                <input
                  type="text"
                  required
                  placeholder="np. 14 marca 2026 r."
                  value={orzeczenieData}
                  onChange={(e) => setOrzeczenieData(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Forma orzeczenia:</label>
                <select
                  value={orzeczenieRodzaj}
                  onChange={(e) => setOrzeczenieRodzaj(e.target.value === "Postanowienie" ? "Postanowienie" : "Wyrok")}
                  className="w-full border border-border bg-background px-3 py-1.5"
                >
                  <option value="Wyrok">Wyrok</option>
                  <option value="Postanowienie">Postanowienie</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Wydział sądu:</label>
                <select
                  value={orzeczenieWydzial}
                  onChange={(e) => setOrzeczenieWydzial(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                >
                  <option>I Wydział Cywilny</option>
                  <option>II Wydział Cywilny</option>
                  <option>III Wydział Karny</option>
                  <option>IV Wydział Rodzinny i Nieletnich</option>
                  <option>V Wydział Ksiąg Wieczystych</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Sędzia Przewodniczący:</label>
                <input
                  type="text"
                  required
                  placeholder="np. SSR Piotr Wiśniewski"
                  value={orzeczenieSedzia}
                  onChange={(e) => setOrzeczenieSedzia(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Przedmiot / Teza:</label>
                <input
                  type="text"
                  required
                  placeholder="np. o odszkodowanie z tytułu umowy spedycji"
                  value={orzeczeniePrzedmiot}
                  onChange={(e) => setOrzeczeniePrzedmiot(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block font-bold text-muted-foreground">Sentencja wyroku / postanowienia:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="np. 1. Zasądza od pozwanego... 2. Kosztami procesu obciąża..."
                  value={orzeczenieSentencja}
                  onChange={(e) => setOrzeczenieSentencja(e.target.value)}
                  className="w-full border border-border bg-background p-2 font-serif"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block font-bold text-muted-foreground">Uzasadnienie (opcjonalne):</label>
                <textarea
                  rows={6}
                  placeholder="Treść uzasadnienia orzeczenia..."
                  value={orzeczenieUzasadnienie}
                  onChange={(e) => setOrzeczenieUzasadnienie(e.target.value)}
                  className="w-full border border-border bg-background p-2 font-serif"
                />
              </div>
            </div>
            <div className="mt-4 text-right">
              <button
                type="submit"
                disabled={dodajOrzeczenieMutation.isPending}
                className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90"
              >
                Opublikuj orzeczenie
              </button>
            </div>
          </form>

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="font-serif font-bold text-primary mb-3">Opublikowane orzeczenia ({orzeczenia.length})</h4>
            <div className="divide-y divide-border">
              {orzeczenia.map((o) => (
                <div key={o.id} className="py-2 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-primary mr-2">{o.sygnatura}</span>
                    <span>{o.rodzaj} z dnia {o.data_orzeczenia} ({o.sedzia})</span>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => usunOrzeczenieMutation.mutate({ data: { id: o.id } })}
                      className="text-red-600 hover:underline"
                    >
                      Usuń
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SEKCJA OGŁOSZEŃ */}
      {aktywnaZakladka === "aktualnosci" && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dodajAktualnoscMutation.mutate({
                data: {
                  tytul: aktTytul.trim(),
                  skrot: aktSkrot.trim(),
                  kategoria: aktKategoria.trim(),
                },
              });
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <h3 className="font-serif text-sm font-bold text-primary">Publikacja ogłoszenia lub komunikatu</h3>
            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Tytuł komunikatu:</label>
                <input
                  type="text"
                  required
                  placeholder="np. Zmiana godzin urzędowania Biura Podawczego"
                  value={aktTytul}
                  onChange={(e) => setAktTytul(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Kategoria:</label>
                <input
                  type="text"
                  required
                  value={aktKategoria}
                  onChange={(e) => setAktKategoria(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-muted-foreground">Treść komunikatu:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Szczegóły komunikatu..."
                  value={aktSkrot}
                  onChange={(e) => setAktSkrot(e.target.value)}
                  className="w-full border border-border bg-background p-2"
                />
              </div>
            </div>
            <div className="mt-4 text-right">
              <button
                type="submit"
                disabled={dodajAktualnoscMutation.isPending}
                className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90"
              >
                Opublikuj komunikat
              </button>
            </div>
          </form>

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="font-serif font-bold text-primary mb-3">Aktualne ogłoszenia ({aktualnosci.length})</h4>
            <div className="divide-y divide-border">
              {aktualnosci.map((a) => (
                <div key={a.id} className="py-2 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-primary mr-2">{a.data}</span>
                    <span>{a.tytul}</span>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => usunAktualnoscMutation.mutate({ data: { id: a.id } })}
                      className="text-red-600 hover:underline"
                    >
                      Usuń
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
