import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  Gavel,
  LogOut,
  Mail,
  Megaphone,
  Pencil,
  ShieldCheck,
  X,
} from "lucide-react";
import { useNoweZapytania } from "@/lib/zapytania-licznik";
import { PageShell } from "@/components/court/PageShell";
import { CourtDialog } from "@/components/court/CourtDialog";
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
  edytujWokande,
  usunWokande,
  dodajOrzeczenie,
  edytujOrzeczenie,
  usunOrzeczenie,
  dodajAktualnosc,
  edytujAktualnosc,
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
    // zwykły komunikat
  }
  return msg || "Nie udało się zapisać. Spróbuj ponownie.";
}

function Panel() {
  const { profil, isAdmin, isPracownik, loading } = useAuth();
  const wyloguj = useWyloguj();
  const noweZapytania = useNoweZapytania();
  const queryClient = useQueryClient();

  const [aktywnaZakladka, setAktywnaZakladka] = useState<"krs" | "wokanda" | "orzecznictwo" | "aktualnosci">("krs");

  // STANY DLA URZĘDOWYCH MODALI SĄDOWYCH
  const [modalPotwierdzenia, setModalPotwierdzenia] = useState<{
    tytul: string;
    podtytul?: string;
    tresc: string;
    typ: "danger" | "success" | "warning";
    tekstAkcji: string;
    akcja: () => void;
  } | null>(null);

  const [modalZwrotuKrs, setModalZwrotuKrs] = useState<{
    id: string;
    sygnatura: string;
    nazwa: string;
  } | null>(null);
  const [powodZwrotuWpis, setPowodZwrotuWpis] = useState("");

  const odswiez = () => void queryClient.invalidateQueries({ queryKey: ["sad"] });
  const poZapisie = (komunikat: string, wyczysc?: () => void) => ({
    onSuccess: () => {
      odswiez();
      wyczysc?.();
      setModalPotwierdzenia(null);
      setModalZwrotuKrs(null);
      setPowodZwrotuWpis("");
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
      setModalPotwierdzenia(null);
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
  const [edytowanaWokandaId, setEdytowanaWokandaId] = useState<string | null>(null);
  const [sygnatura, setSygnatura] = useState("");
  const [dataSprawy, setDataSprawy] = useState("");
  const [godzina, setGodzina] = useState("");
  const [sala, setSala] = useState("");
  const [wydzialWokandy, setWydzialWokandy] = useState("I Wydział Cywilny");
  const [sedziaWokandy, setSedziaWokandy] = useState("");
  const [przedmiotWokandy, setPrzedmiotWokandy] = useState("");

  const wyczyscWokande = () => {
    setEdytowanaWokandaId(null);
    setSygnatura("");
    setGodzina("");
    setSala("");
    setPrzedmiotWokandy("");
    setDataSprawy("");
    setSedziaWokandy("");
  };

  const dodajWokandeMutation = useMutation({
    mutationFn: useServerFn(dodajWokande),
    ...poZapisie("Dodano sprawę do wokandy.", wyczyscWokande),
  });
  const edytujWokandeMutation = useMutation({
    mutationFn: useServerFn(edytujWokande),
    ...poZapisie("Zapisano zmiany w wokandzie.", wyczyscWokande),
  });
  const usunWokandeMutation = useMutation({
    mutationFn: useServerFn(usunWokande),
    ...poZapisie("Usunięto sprawę z wokandy."),
  });

  // Orzeczenia
  const [edytowaneOrzeczenieId, setEdytowaneOrzeczenieId] = useState<string | null>(null);
  const [orzeczenieSygn, setOrzeczenieSygn] = useState("");
  const [orzeczenieData, setOrzeczenieData] = useState("");
  const [orzeczenieWydzial, setOrzeczenieWydzial] = useState("I Wydział Cywilny");
  const [orzeczenieRodzaj, setOrzeczenieRodzaj] = useState<"Wyrok" | "Postanowienie">("Wyrok");
  const [orzeczenieSedzia, setOrzeczenieSedzia] = useState("");
  const [orzeczeniePrzedmiot, setOrzeczeniePrzedmiot] = useState("");
  const [orzeczenieSentencja, setOrzeczenieSentencja] = useState("");
  const [orzeczenieUzasadnienie, setOrzeczenieUzasadnienie] = useState("");

  const wyczyscOrzeczenie = () => {
    setEdytowaneOrzeczenieId(null);
    setOrzeczenieSygn("");
    setOrzeczenieData("");
    setOrzeczenieSedzia("");
    setOrzeczeniePrzedmiot("");
    setOrzeczenieSentencja("");
    setOrzeczenieUzasadnienie("");
  };

  const dodajOrzeczenieMutation = useMutation({
    mutationFn: useServerFn(dodajOrzeczenie),
    ...poZapisie("Opublikowano orzeczenie.", wyczyscOrzeczenie),
  });
  const edytujOrzeczenieMutation = useMutation({
    mutationFn: useServerFn(edytujOrzeczenie),
    ...poZapisie("Zapisano zmiany w orzeczeniu.", wyczyscOrzeczenie),
  });
  const usunOrzeczenieMutation = useMutation({
    mutationFn: useServerFn(usunOrzeczenie),
    ...poZapisie("Usunięto orzeczenie."),
  });

  // Ogłoszenia
  const [edytowanaAktualnoscId, setEdytowanaAktualnoscId] = useState<string | null>(null);
  const [aktTytul, setAktTytul] = useState("");
  const [aktSkrot, setAktSkrot] = useState("");
  const [aktKategoria, setAktKategoria] = useState("Komunikat");

  const wyczyscAktualnosc = () => {
    setEdytowanaAktualnoscId(null);
    setAktTytul("");
    setAktSkrot("");
  };

  const dodajAktualnoscMutation = useMutation({
    mutationFn: useServerFn(dodajAktualnosc),
    ...poZapisie("Opublikowano ogłoszenie.", wyczyscAktualnosc),
  });
  const edytujAktualnoscMutation = useMutation({
    mutationFn: useServerFn(edytujAktualnosc),
    ...poZapisie("Zapisano zmiany w ogłoszeniu.", wyczyscAktualnosc),
  });
  const usunAktualnoscMutation = useMutation({
    mutationFn: useServerFn(usunAktualnosc),
    ...poZapisie("Usunięto ogłoszenie."),
  });

  const decyzjaPending = dodajPodmiotMutation.isPending || zatwierdzMutation.isPending || usunWniosekMutation.isPending ||
    usunPodmiotMutation.isPending || usunWokandeMutation.isPending ||
    usunOrzeczenieMutation.isPending || usunAktualnoscMutation.isPending;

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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-4 text-xs">
        <div>
          <span className="font-bold text-primary">{profil?.full_name || "Pracownik Sądu"}</span>
          <span className="text-muted-foreground"> · {profil?.stanowisko || "Wydział Gospodarczy KRS"}</span>
          <span className="ml-2 rounded bg-primary/10 px-1.5 py-0.5 font-bold uppercase text-primary">
            {isAdmin ? "Administrator" : "Pracownik"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 border border-border bg-background px-3 py-1 font-bold uppercase text-primary hover:bg-muted"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Zarządzanie Sądem
            </Link>
          )}
          <Link
            to="/korespondencja"
            className="inline-flex items-center gap-1 border border-border bg-background px-3 py-1 font-bold uppercase text-primary hover:bg-muted"
          >
            <Mail className="h-3.5 w-3.5" /> Korespondencja
            {noweZapytania > 0 && (
              <span className="rounded bg-destructive px-1.5 py-0.2 text-[10px] text-destructive-foreground">
                {noweZapytania}
              </span>
            )}
          </Link>
          <button
            onClick={() => void wyloguj()}
            className="inline-flex items-center gap-1 border border-border bg-background px-3 py-1 font-bold uppercase text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" /> Wyloguj
          </button>
        </div>
      </div>

      {/* Zakładki */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-2 text-xs font-bold uppercase">
        <button
          onClick={() => setAktywnaZakladka("krs")}
          className={`flex items-center gap-1.5 px-3 py-2 ${
            aktywnaZakladka === "krs" ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-muted"
          }`}
        >
          <Building2 className="h-4 w-4" /> Wnioski i Rejestr KRS
          {oczekujaceWnioski.length > 0 && (
            <span className="ml-1 rounded bg-amber-500 px-1.5 py-0.2 text-[10px] text-black font-bold">
              {oczekujaceWnioski.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setAktywnaZakladka("wokanda")}
          className={`flex items-center gap-1.5 px-3 py-2 ${
            aktywnaZakladka === "wokanda" ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-muted"
          }`}
        >
          <CalendarDays className="h-4 w-4" /> Wokanda Sądowa ({wokandy.length})
        </button>

        <button
          onClick={() => setAktywnaZakladka("orzecznictwo")}
          className={`flex items-center gap-1.5 px-3 py-2 ${
            aktywnaZakladka === "orzecznictwo" ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-muted"
          }`}
        >
          <Gavel className="h-4 w-4" /> Baza Orzeczeń ({orzeczenia.length})
        </button>

        <button
          onClick={() => setAktywnaZakladka("aktualnosci")}
          className={`flex items-center gap-1.5 px-3 py-2 ${
            aktywnaZakladka === "aktualnosci" ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-muted"
          }`}
        >
          <Megaphone className="h-4 w-4" /> Ogłoszenia ({aktualnosci.length})
        </button>
      </div>

      {/* SEKCJA KRS */}
      {aktywnaZakladka === "krs" && (
        <div className="space-y-6">
          <div className="border border-border bg-surface p-4 text-xs">
            <h3 className="font-serif text-sm font-bold text-primary mb-1">
              Wpływające wnioski o wpis do KRS (VIII Wydział Gospodarczy KRS)
            </h3>
            <p className="text-muted-foreground mb-4">
              Wnioski złożone przez obywateli online. Po wydaniu postanowienia o wpisie system automatycznie nada numer KRS.
            </p>

            {krsWnioski.length === 0 ? (
              <p className="text-muted-foreground py-4 text-center">Brak wniosków w systemie.</p>
            ) : (
              <div className="divide-y divide-border">
                {krsWnioski.map((w) => (
                  <div key={w.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-primary font-mono text-sm">{w.sygnatura}</div>
                      <div className="font-bold">{w.nazwa} ({w.formaPrawna})</div>
                      <div className="text-muted-foreground text-[11px]">
                        Wnioskodawca: {w.wnioskodawca} (PESEL/ID: {w.peselWnioskodawcy}) · Data wpływu: {w.dataWplywu}
                      </div>
                      <div className="text-[11px]">
                        Status: <span className="font-bold uppercase text-primary">{w.status}</span>
                        {w.krsNadany && <span className="ml-2 font-mono font-bold text-emerald-700">Numer KRS: {w.krsNadany}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {w.status === "OCZEKUJE NA ROZPOZNANIE" && (
                        <>
                          <button
                            onClick={() => {
                              setModalPotwierdzenia({
                                tytul: "Postanowienie o wpisie do KRS",
                                podtytul: "VIII Wydział Gospodarczy Krajowego Rejestru Sądowego",
                                tresc: `Czy wydać postanowienie o wpisie podmiotu „${w.nazwa}” (sygn. akt ${w.sygnatura}) do Krajowego Rejestru Sądowego? System automatycznie wygeneruje i nada podmiotowi urzędowy numer KRS.`,
                                typ: "success",
                                tekstAkcji: "Wydaj postanowienie o wpisie",
                                akcja: () => zatwierdzMutation.mutate({ data: { id: w.id } }),
                              });
                            }}
                            disabled={zatwierdzMutation.isPending}
                            className="bg-emerald-700 px-3 py-1.5 font-bold uppercase text-white hover:bg-emerald-800 disabled:opacity-50"
                          >
                            Wydaj postanowienie o wpisie
                          </button>

                          <button
                            onClick={() => {
                              setPowodZwrotuWpis("");
                              setModalZwrotuKrs({ id: w.id, sygnatura: w.sygnatura, nazwa: w.nazwa });
                            }}
                            disabled={zwrocMutation.isPending}
                            className="border border-border bg-background px-3 py-1.5 font-bold uppercase text-amber-700 hover:bg-muted"
                          >
                            Zwróć wniosek
                          </button>
                        </>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => {
                            setModalPotwierdzenia({
                              tytul: "Usunięcie wniosku z ewidencji",
                              podtytul: "Czynność administracyjna",
                              tresc: `Czy na pewno trwale usunąć wniosek ${w.sygnatura} podmiotu „${w.nazwa}” z ewidencji sądowej?`,
                              typ: "danger",
                              tekstAkcji: "Usuń z ewidencji",
                              akcja: () => usunWniosekMutation.mutate({ data: { id: w.id } }),
                            });
                          }}
                          className="text-red-600 hover:underline px-2 py-1"
                        >
                          Usuń z ewidencji
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = {
                    nazwa: krsNazwa.trim(),
                    formaPrawna: krsForma,
                    nip: krsNip.trim(),
                    regon: krsRegon.trim(),
                    adres: krsAdres.trim(),
                    kapital: krsKapital.trim(),
                    zarzad: krsZarzad.trim(),
                  };
                setModalPotwierdzenia({
                  tytul: "Bezpośredni wpis do KRS",
                  podtytul: "Czynność administratora rejestru",
                  tresc: `Czy wpisać podmiot „${data.nazwa}” do Krajowego Rejestru Sądowego? System nada numer KRS.`,
                  typ: "success",
                  tekstAkcji: "Potwierdź wpis do KRS",
                  akcja: () => dodajPodmiotMutation.mutate({ data }),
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
                        setModalPotwierdzenia({
                          tytul: "Wykreślenie podmiotu z rejestru KRS",
                          podtytul: "Postanowienie Sądu Rejonowego",
                          tresc: `Czy wydać postanowienie o wykreśleniu podmiotu „${p.nazwa}” (numer KRS: ${p.krs}) z rejestru przedsiębiorców? Podmiot przestanie figurować jako aktywny.`,
                          typ: "danger",
                          tekstAkcji: "Wykreśl z KRS",
                          akcja: () => usunPodmiotMutation.mutate({ data: { id: p.id } }),
                        });
                      }}
                      className="text-red-600 hover:underline"
                    >
                      Wykreśl
                    </button>
                  )}
                </div>
              ))}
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
              const payload = {
                sygnatura: sygnatura.trim(),
                data: dataSprawy,
                godzina: godzina.trim(),
                sala: sala.trim(),
                wydzial: wydzialWokandy,
                przewodniczacy: sedziaWokandy.trim(),
                rodzaj_sprawy: przedmiotWokandy.trim(),
              };
              if (edytowanaWokandaId) {
                edytujWokandeMutation.mutate({ data: { id: edytowanaWokandaId, ...payload } });
              } else {
                dodajWokandeMutation.mutate({ data: payload });
              }
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-sm font-bold text-primary">
                {edytowanaWokandaId ? "Edycja sprawy na wokandzie" : "Wyznacz posiedzenie / rozprawę"}
              </h3>
              {edytowanaWokandaId && (
                <button
                  type="button"
                  onClick={wyczyscWokande}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" /> Anuluj edycję
                </button>
              )}
            </div>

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
                  <option>VII Wydział Karny</option>
                  <option>VIII Wydział Gospodarczy, ds. Upadłościowych i Restrukturyzacyjnych i Pracy</option>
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
            <div className="mt-4 flex justify-end gap-2">
              {edytowanaWokandaId && (
                <button
                  type="button"
                  onClick={wyczyscWokande}
                  className="border border-border bg-background px-4 py-2 font-bold uppercase text-muted-foreground hover:bg-muted"
                >
                  Anuluj
                </button>
              )}
              <button
                type="submit"
                disabled={dodajWokandeMutation.isPending || edytujWokandeMutation.isPending}
                className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {edytowanaWokandaId ? "Zapisz zmiany" : "Dodaj do wokandy"}
              </button>
            </div>
          </form>

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="font-serif font-bold text-primary mb-3">Wprowadzone sprawy w wokandzie ({wokandy.length})</h4>
            <div className="divide-y divide-border">
              {wokandy.map((w) => (
                <div key={w.id} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-primary mr-2">{w.sygnatura}</span>
                    <span>{w.data} ({w.godzina}), {w.sala} · {w.przewodniczacy} ({w.rodzaj_sprawy})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEdytowanaWokandaId(w.id);
                        setSygnatura(w.sygnatura);
                        setDataSprawy(w.data);
                        setGodzina(w.godzina);
                        setSala(w.sala);
                        setWydzialWokandy(w.wydzial);
                        setSedziaWokandy(w.przewodniczacy);
                        setPrzedmiotWokandy(w.rodzaj_sprawy);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edytuj
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setModalPotwierdzenia({
                            tytul: "Zdjęcie sprawy z wokandy",
                            podtytul: "Postępowanie sądowe",
                            tresc: `Czy zdjąć sprawę o sygnaturze ${w.sygnatura} wyznaczoną na ${w.data} (${w.godzina}) z publicznej wokandy sądu?`,
                            typ: "danger",
                            tekstAkcji: "Zdejmij z wokandy",
                            akcja: () => usunWokandeMutation.mutate({ data: { id: w.id } }),
                          });
                        }}
                        className="text-red-600 hover:underline"
                      >
                        Usuń
                      </button>
                    )}
                  </div>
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
              const payload = {
                sygnatura: orzeczenieSygn.trim(),
                data_orzeczenia: orzeczenieData.trim(),
                wydzial: orzeczenieWydzial,
                rodzaj: orzeczenieRodzaj,
                sedzia: orzeczenieSedzia.trim(),
                przedmiot: orzeczeniePrzedmiot.trim(),
                sentencja: orzeczenieSentencja.trim(),
                uzasadnienie: orzeczenieUzasadnienie.trim(),
              };
              if (edytowaneOrzeczenieId) {
                edytujOrzeczenieMutation.mutate({ data: { id: edytowaneOrzeczenieId, ...payload } });
              } else {
                dodajOrzeczenieMutation.mutate({ data: payload });
              }
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-sm font-bold text-primary">
                {edytowaneOrzeczenieId ? "Edycja orzeczenia" : "Publikacja nowego orzeczenia"}
              </h3>
              {edytowaneOrzeczenieId && (
                <button
                  type="button"
                  onClick={wyczyscOrzeczenie}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" /> Anuluj edycję
                </button>
              )}
            </div>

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
            <div className="mt-4 flex justify-end gap-2">
              {edytowaneOrzeczenieId && (
                <button
                  type="button"
                  onClick={wyczyscOrzeczenie}
                  className="border border-border bg-background px-4 py-2 font-bold uppercase text-muted-foreground hover:bg-muted"
                >
                  Anuluj
                </button>
              )}
              <button
                type="submit"
                disabled={dodajOrzeczenieMutation.isPending || edytujOrzeczenieMutation.isPending}
                className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {edytowaneOrzeczenieId ? "Zapisz zmiany" : "Opublikuj orzeczenie"}
              </button>
            </div>
          </form>

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="font-serif font-bold text-primary mb-3">Opublikowane orzeczenia ({orzeczenia.length})</h4>
            <div className="divide-y divide-border">
              {orzeczenia.map((o) => (
                <div key={o.id} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-primary mr-2">{o.sygnatura}</span>
                    <span>{o.rodzaj} z dnia {o.data_orzeczenia} ({o.sedzia})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (o.rodzaj === "Uchwała") {
                          toast.error("Formularz edycji obsługuje wyroki i postanowienia, nie uchwały.");
                          return;
                        }
                        setEdytowaneOrzeczenieId(o.id);
                        setOrzeczenieSygn(o.sygnatura);
                        setOrzeczenieData(o.data_orzeczenia);
                        setOrzeczenieWydzial(o.wydzial);
                        setOrzeczenieRodzaj(o.rodzaj);
                        setOrzeczenieSedzia(o.sedzia);
                        setOrzeczeniePrzedmiot(o.przedmiot);
                        setOrzeczenieSentencja(o.sentencja);
                        setOrzeczenieUzasadnienie(o.uzasadnienie || "");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edytuj
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setModalPotwierdzenia({
                            tytul: "Usunięcie orzeczenia z bazy",
                            podtytul: "Publikator orzecznictwa sądu",
                            tresc: `Czy na pewno usunąć orzeczenie ${o.sygnatura} (${o.rodzaj} z dnia ${o.data_orzeczenia}) z publicznego portalu sądu?`,
                            typ: "danger",
                            tekstAkcji: "Usuń orzeczenie",
                            akcja: () => usunOrzeczenieMutation.mutate({ data: { id: o.id } }),
                          });
                        }}
                        className="text-red-600 hover:underline"
                      >
                        Usuń
                      </button>
                    )}
                  </div>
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
              const payload = {
                tytul: aktTytul.trim(),
                skrot: aktSkrot.trim(),
                kategoria: aktKategoria.trim(),
              };
              if (edytowanaAktualnoscId) {
                edytujAktualnoscMutation.mutate({ data: { id: edytowanaAktualnoscId, ...payload } });
              } else {
                dodajAktualnoscMutation.mutate({ data: payload });
              }
            }}
            className="border border-border bg-surface p-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-sm font-bold text-primary">
                {edytowanaAktualnoscId ? "Edycja ogłoszenia / komunikatu" : "Publikacja ogłoszenia lub komunikatu"}
              </h3>
              {edytowanaAktualnoscId && (
                <button
                  type="button"
                  onClick={wyczyscAktualnosc}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" /> Anuluj edycję
                </button>
              )}
            </div>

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
            <div className="mt-4 flex justify-end gap-2">
              {edytowanaAktualnoscId && (
                <button
                  type="button"
                  onClick={wyczyscAktualnosc}
                  className="border border-border bg-background px-4 py-2 font-bold uppercase text-muted-foreground hover:bg-muted"
                >
                  Anuluj
                </button>
              )}
              <button
                type="submit"
                disabled={dodajAktualnoscMutation.isPending || edytujAktualnoscMutation.isPending}
                className="bg-primary px-4 py-2 font-bold uppercase text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {edytowanaAktualnoscId ? "Zapisz zmiany" : "Opublikuj komunikat"}
              </button>
            </div>
          </form>

          <div className="border border-border bg-surface p-4 text-xs">
            <h4 className="font-serif font-bold text-primary mb-3">Aktualne ogłoszenia ({aktualnosci.length})</h4>
            <div className="divide-y divide-border">
              {aktualnosci.map((a) => (
                <div key={a.id} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-primary mr-2">{a.data}</span>
                    <span>{a.tytul}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEdytowanaAktualnoscId(a.id);
                        setAktTytul(a.tytul);
                        setAktKategoria(a.kategoria);
                        setAktSkrot(a.skrot);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edytuj
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setModalPotwierdzenia({
                            tytul: "Usunięcie ogłoszenia sądu",
                            podtytul: "Tablica ogłoszeń i aktualności",
                            tresc: `Czy na pewno usunąć ogłoszenie „${a.tytul}” ze strony głównej i tablicy ogłoszeń?`,
                            typ: "danger",
                            tekstAkcji: "Usuń ogłoszenie",
                            akcja: () => usunAktualnoscMutation.mutate({ data: { id: a.id } }),
                          });
                        }}
                        className="text-red-600 hover:underline"
                      >
                        Usuń
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- URZĘDOWE OKNO 1: ZARZĄDZENIE O ZWROCIE WNIOSKU KRS --- */}
      {modalZwrotuKrs && (
        <CourtDialog title={"Zarządzenie o zwrocie wniosku KRS"} busy={zwrocMutation.isPending} onClose={() => setModalZwrotuKrs(null)}> 
            <div className="mb-4 flex items-start justify-between border-b border-border pb-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Sąd Rejonowy Poznań – Stare Miasto w Poznaniu · VIII Wydział Gospodarczy KRS
                </div>
                <h3 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Zarządzenie o zwrocie wniosku KRS
                </h3>
              </div>
              <button
                type="button"
                disabled={zwrocMutation.isPending}
                onClick={() => { if (!(zwrocMutation.isPending)) setModalZwrotuKrs(null); }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" aria-hidden />
                <span className="sr-only">Zamknij okno</span>
              </button>
            </div>

            <div className="mb-4 border-l-2 border-primary bg-muted/40 p-3 text-xs space-y-1">
              <div>Sygnatura akt: <strong className="font-mono text-primary">{modalZwrotuKrs.sygnatura}</strong></div>
              <div>Podmiot: <strong>{modalZwrotuKrs.nazwa}</strong></div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (powodZwrotuWpis.trim().length < 5) {
                  toast.error("Wpisz uzasadnienie zwrotu (minimum 5 znaków).");
                  return;
                }
                zwrocMutation.mutate({ data: { id: modalZwrotuKrs.id, powod: powodZwrotuWpis.trim() } });
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="powod-zwrotu-krs" className="mb-1 block text-xs font-bold uppercase text-primary">
                  Przyczyna zarządzenia zwrotu (braki formalne / opłata / błędy):
                </label>
                <textarea
                  id="powod-zwrotu-krs"
                  rows={4}
                  required
                  value={powodZwrotuWpis}
                  onChange={(e) => setPowodZwrotuWpis(e.target.value)}
                  placeholder="np. Brak uiszczenia opłaty sądowej od wniosku o wpis do rejestru przedsiębiorców lub niekompletny skład zarządu..."
                  className="w-full border border-border bg-background p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary font-serif"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  disabled={zwrocMutation.isPending}
                onClick={() => { if (!(zwrocMutation.isPending)) setModalZwrotuKrs(null); }}
                  className="border border-border bg-background px-4 py-2 text-xs font-bold uppercase text-muted-foreground hover:bg-muted"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  disabled={zwrocMutation.isPending}
                  className="bg-primary px-5 py-2 text-xs font-bold uppercase tracking-wide text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {zwrocMutation.isPending ? "Zapisywanie…" : "Zarządź zwrot wniosku"}
                </button>
              </div>
            </form>
        </CourtDialog>
      )}

      {/* --- URZĘDOWE OKNO 2: POTWIERDZENIE AKCJI SĄDOWYCH --- */}
      {modalPotwierdzenia && (
        <CourtDialog title={modalPotwierdzenia.tytul} busy={decyzjaPending} onClose={() => setModalPotwierdzenia(null)}> 
            <div className="mb-4 flex items-start justify-between border-b border-border pb-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {modalPotwierdzenia.podtytul || "Sąd Rejonowy Poznań – Stare Miasto w Poznaniu"}
                </div>
                <h3 className="font-serif text-lg font-bold text-primary flex items-center gap-2">
                  {modalPotwierdzenia.typ === "success" ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-notice-foreground" />
                  )}
                  {modalPotwierdzenia.tytul}
                </h3>
              </div>
              <button
                type="button"
                disabled={decyzjaPending}
                onClick={() => { if (!(decyzjaPending)) setModalPotwierdzenia(null); }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" aria-hidden />
                <span className="sr-only">Zamknij okno</span>
              </button>
            </div>

            <p className="mb-6 text-xs leading-relaxed text-foreground">{modalPotwierdzenia.tresc}</p>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                type="button"
                disabled={decyzjaPending}
                onClick={() => { if (!(decyzjaPending)) setModalPotwierdzenia(null); }}
                className="border border-border bg-background px-4 py-2 text-xs font-bold uppercase text-muted-foreground hover:bg-muted"
              >
                Anuluj
              </button>
              <button
                type="button"
                onClick={() => modalPotwierdzenia.akcja()}
                disabled={decyzjaPending}
                className={`px-5 py-2 text-xs font-bold uppercase tracking-wide text-primary-foreground disabled:opacity-60 ${
                  modalPotwierdzenia.typ === "danger"
                    ? "bg-destructive hover:bg-destructive/90"
                    : modalPotwierdzenia.typ === "success"
                    ? "bg-primary hover:bg-primary/90"
                    : "bg-primary hover:bg-primary/90"
                }`}
              >
                {decyzjaPending ? "Zapisywanie…" : modalPotwierdzenia.tekstAkcji}
              </button>
            </div>
        </CourtDialog>
      )}
    </PageShell>
  );
}
