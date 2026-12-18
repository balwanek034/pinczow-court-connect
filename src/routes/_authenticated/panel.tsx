zimport { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CalendarDays,
  Gavel,
  LogOut,
  Megaphone,
  ShieldCheck,
  Plus,
  Trash2,
  FileText,
  Mail,
  Building2,
  Clock,
  Check,
} from "lucide-react";
import { useNoweZapytania } from "@/lib/zapytania-licznik";
import { PageShell } from "@/components/court/PageShell";
import { useWyloguj } from "@/components/court/UserMenu";
import { NAZWY_ROL, useAuth } from "@/hooks/useAuth";
import {
  pobierzWnioskiKrs,
  zatwierdzWniosekKrs,
  zwrocWniosekKrs,
  usunWniosekKrs,
  pobierzPodmiotyKrs,
  dodajPodmiotKrs,
  usunPodmiotKrs,
  pobierzWokande,
  dodajWokande,
  usunWokande,
  pobierzOrzeczenia,
  dodajOrzeczenie,
  usunOrzeczenie,
  pobierzAktualnosci,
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

const KAFEL =
  "flex items-center gap-3 bg-surface p-4 font-serif text-primary transition-colors hover:bg-primary hover:text-primary-foreground";

function Panel() {
  const { profil, user, role, isAdmin, isPracownik, loading } = useAuth();
  const wyloguj = useWyloguj();
  const noweZapytania = useNoweZapytania();
  const queryClient = useQueryClient();

  const [aktywnaZakladka, setAktywnaZakladka] = useState<"krs" | "wokanda" | "orzecznictwo" | "aktualnosci">("krs");
  const [komunikat, setKomunikat] = useState<string | null>(null);
  // Formularz bezpośredniego wpisu do KRS przez pracownika
  const [krsNazwa, setKrsNazwa] = useState("");
  const [krsForma, setKrsForma] = useState("SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ");
  const [krsNip, setKrsNip] = useState("");
  const [krsRegon, setKrsRegon] = useState("");
  const [krsAdres, setKrsAdres] = useState("");
  const [krsKapital, setKrsKapital] = useState("50 000,00 PLN");
  const [krsZarzad, setKrsZarzad] = useState("");

  const dodajPodmiotFn = useServerFn(dodajPodmiotKrs);
  const usunPodmiotFn = useServerFn(usunPodmiotKrs);

  const dodajPodmiotMutation = useMutation({
    mutationFn: dodajPodmiotFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["krs-podmioty"] });
      setKrsNazwa("");
      setKrsNip("");
      setKrsRegon("");
      setKrsAdres("");
      setKrsZarzad("");
      setKomunikat("Wpisano podmiot do rejestru KRS.");
    },
  });

  const usunPodmiotMutation = useMutation({
    mutationFn: usunPodmiotFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["krs-podmioty"] });
      setKomunikat("Wykreślono podmiot z rejestru KRS.");
    },
  });

  // Pobieranie danych z bazy
  const { data: krsWnioski = [] } = useQuery({ queryKey: ["krs-wnioski"], queryFn: useServerFn(pobierzWnioskiKrs) });
  const { data: krsPodmioty = [] } = useQuery({ queryKey: ["krs-podmioty"], queryFn: useServerFn(pobierzPodmiotyKrs) });
  const { data: wokandy = [] } = useQuery({ queryKey: ["wokanda"], queryFn: useServerFn(pobierzWokande) });
  const { data: orzeczenia = [] } = useQuery({ queryKey: ["orzeczenia"], queryFn: useServerFn(pobierzOrzeczenia) });
  const { data: aktualnosci = [] } = useQuery({ queryKey: ["aktualnosci"], queryFn: useServerFn(pobierzAktualnosci) });

  // Mutacje KRS
  const zatwierdzFn = useServerFn(zatwierdzWniosekKrs);
  const zwrocFn = useServerFn(zwrocWniosekKrs);
  const usunWniosekFn = useServerFn(usunWniosekKrs);

  const zatwierdzMutation = useMutation({
    mutationFn: zatwierdzFn,
    onSuccess: (krs) => {
      queryClient.invalidateQueries({ queryKey: ["krs-wnioski"] });
      queryClient.invalidateQueries({ queryKey: ["krs-podmioty"] });
      setKomunikat(`Wydano postanowienie o wpisie spółki do KRS. Nadano numer KRS: ${krs}`);
    },
  });

  const zwrocMutation = useMutation({
    mutationFn: zwrocFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["krs-wnioski"] });
      setKomunikat("Zarządzono zwrot wniosku z powodu braków formalnych.");
    },
  });

  const usunWniosekMutation = useMutation({
    mutationFn: usunWniosekFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["krs-wnioski"] });
      setKomunikat("Usunięto wniosek z ewidencji.");
    },
  });

  // Formularz Wokandy
  const [sygnatura, setSygnatura] = useState("");
  const [dataSprawy, setDataSprawy] = useState("");
  const [godzina, setGodzina] = useState("");
  const [sala, setSala] = useState("");
  const [wydzialWokandy, setWydzialWokandy] = useState("I Wydział Cywilny");
  const [sedziaWokandy, setSedziaWokandy] = useState("");
  const [przedmiotWokandy, setPrzedmiotWokandy] = useState("");

  const dodajWokandeFn = useServerFn(dodajWokande);
  const usunWokandeFn = useServerFn(usunWokande);

  const dodajWokandeMutation = useMutation({
    mutationFn: dodajWokandeFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wokanda"] });
      setSygnatura("");
      setDataSprawy("");
      setGodzina("");
      setSala("");
      setSedziaWokandy("");
      setPrzedmiotWokandy("");
      setKomunikat("Dodano sprawę do wokandy.");
    },
  });

  // Formularz Orzeczenia
  const [orzeczenieSygn, setOrzeczenieSygn] = useState("");
  const [orzeczenieData, setOrzeczenieData] = useState("");
  const [orzeczenieWydzial, setOrzeczenieWydzial] = useState("I Wydział Cywilny");
  const [orzeczenieRodzaj, setOrzeczenieRodzaj] = useState<"Wyrok" | "Postanowienie">("Wyrok");
  const [orzeczenieSedzia, setOrzeczenieSedzia] = useState("");
  const [orzeczeniePrzedmiot, setOrzeczeniePrzedmiot] = useState("");
  const [orzeczenieSentencja, setOrzeczenieSentencja] = useState("");
  const [orzeczenieUzasadnienie, setOrzeczenieUzasadnienie] = useState("");

  const dodajOrzeczenieFn = useServerFn(dodajOrzeczenie);
  const usunOrzeczenieFn = useServerFn(usunOrzeczenie);

  const dodajOrzeczenieMutation = useMutation({
    mutationFn: dodajOrzeczenieFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orzeczenia"] });
      setOrzeczenieSygn("");
      setOrzeczenieData("");
      setOrzeczenieSedzia("");
      setOrzeczeniePrzedmiot("");
      setOrzeczenieSentencja("");
      setOrzeczenieUzasadnienie("");
      setKomunikat("Opublikowano orzeczenie w bazie.");
    },
  });

  // Formularz Aktualności
  const [aktTytul, setAktTytul] = useState("");
  const [aktSkrot, setAktSkrot] = useState("");
  const [aktKategoria, setAktKategoria] = useState("Komunikat Prezesa Sądu");

  const dodajAktualnoscFn = useServerFn(dodajAktualnosc);
  const usunAktualnoscFn = useServerFn(usunAktualnosc);

  const dodajAktualnoscMutation = useMutation({
    mutationFn: dodajAktualnoscFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aktualnosci"] });
      setAktTytul("");
      setAktSkrot("");
      setKomunikat("Opublikowano komunikat na stronie głównej.");
    },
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
      {komunikat && (
        <div className="mb-4 flex items-center justify-between border-l-4 border-primary bg-primary/10 p-3 text-xs font-bold text-primary">
          <span>{komunikat}</span>
          <button onClick={() => setKomunikat(null)} className="text-muted-foreground hover:text-foreground">×</button>
        </div>
      )}

      {/* Górny pasek informacji */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-4">
        <div>
          <span className="text-xs text-muted-foreground">Zalogowany jako:</span>
          <h2 className="font-serif text-base font-bold text-primary">
            {profil?.imie_nazwisko || user?.email}
          </h2>
          <span className="inline-block rounded bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary uppercase">
            {role ? NAZWY_ROL[role] : "Pracownik"}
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
                    <div className="sm:col-span-2"><b>PKD:</b> {w.pkd}</div>
                  </div>

                  {w.status === "OCZEKUJE NA ROZPOZNANIE" && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                      <button
                        onClick={() => zatwierdzMutation.mutate({ data: { wniosekId: w.id } })}
                        disabled={zatwierdzMutation.isPending}
                        className="inline-flex items-center gap-1.5 bg-primary px-3 py-1.5 font-bold uppercase text-primary-foreground hover:bg-primary/90"
                      >
                        <Check className="h-3.5 w-3.5" /> Wydaj postanowienie o wpisie do KRS
                      </button>
                      <button
                        onClick={() => {
                          const powod = prompt("Podaj przyczynę zwrotu wniosku (braki formalne):");
                          if (powod && powod.trim()) {
                            zwrocMutation.mutate({ data: { wniosekId: w.id, powod: powod.trim() } });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 border border-red-300 bg-red-50 px-3 py-1.5 font-bold uppercase text-red-900 hover:bg-red-100"
                      >
                        Zwróć wniosek (braki)
                      </button>
                    </div>
                  )}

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
                </div>
              ))}

              {krsWnioski.length === 0 && (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  Brak wpływających wniosków KRS w bazie danych.
                </div>
              )}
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
                  type="text"
                  required
                  placeholder="np. 09:30"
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
                  <option>II Wydział Cywilny</option>
                  <option>III Wydział Karny</option>
                  <option>IV Wydział Rodzinny i Nieletnich</option>
                  <option>V Wydział Ksiąg Wieczystych</option>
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
                  <button
                    onClick={() => usunWokandeMutation.mutate({ data: { id: w.id } })}
                    className="text-red-600 hover:underline"
                  >
                    Usuń
                  </button>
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
                  protokolant: "st. sekr. sądowy",
                  tryb: "na rozprawie",
                  strony: "w sprawie gospodarczej",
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
                  onChange={(e) => setOrzeczenieRodzaj(e.target.value as any)}
                  className="w-full border border-border bg-background px-3 py-1.5"
                >
                  <option value="Wyrok">Wyrok</option>
                  <option value="Postanowienie">Postanowienie</option>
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
              <div className="sm:col-span-2">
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
                  <button
                    onClick={() => usunOrzeczenieMutation.mutate({ data: { id: o.id } })}
                    className="text-red-600 hover:underline"
                  >
                    Usuń
                  </button>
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
                  kategoria: aktKategoria,
                  data: new Date().toLocaleDateString("pl-PL"),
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
                  <button
                    onClick={() => usunAktualnoscMutation.mutate({ data: { id: a.id } })}
                    className="text-red-600 hover:underline"
                  >
                    Usuń
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
