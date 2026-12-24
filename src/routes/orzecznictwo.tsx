import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, type FormEvent } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Search,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  ArrowLeft,
  RotateCcw,
  Scale,
} from "lucide-react";
import godlo from "@/assets/godlo.png";
import { orzeczeniaQueryOptions } from "@/lib/sad-queries";
import { BladDanych, NieZnalezionoDanych } from "@/components/court/DataState";

export const Route = createFileRoute("/orzecznictwo")({
  loader: ({ context }) => context.queryClient.ensureQueryData(orzeczeniaQueryOptions()),
  errorComponent: BladDanych,
  notFoundComponent: NieZnalezionoDanych,
  head: () => ({
    meta: [
      { title: "Portal Orzeczeń – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu" },
      {
        name: "description",
        content: "Baza orzeczeń i rozstrzygnięć Sądu Rejonowego Poznań – Stare Miasto w Poznaniu.",
      },
      { property: "og:title", content: "Portal Orzeczeń – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu" },
      { property: "og:description", content: "Orzecznictwo Sądu Rejonowego Poznań – Stare Miasto w Poznaniu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Orzecznictwo,
});

const WYDZIALY = [
  "I Wydział Cywilny",
  "IV Wydział Rodzinny i Nieletnich",
  "V Wydział Ksiąg Wieczystych",
  "VII Wydział Karny",
  "VIII Wydział Gospodarczy, ds. Upadłościowych i Restrukturyzacyjnych i Pracy",
] as const;

type Zakladka = "Wszystkie" | "Wyrok" | "Postanowienie" | "Uchwała";

const ZAKLADKI: { id: Zakladka; etykieta: string }[] = [
  { id: "Wszystkie", etykieta: "Wszystkie orzeczenia" },
  { id: "Wyrok", etykieta: "Wyroki" },
  { id: "Postanowienie", etykieta: "Postanowienia" },
  { id: "Uchwała", etykieta: "Uchwały" },
];

function Orzecznictwo() {
  const { data: orzeczenia } = useSuspenseQuery(orzeczeniaQueryOptions());

  const [zakladka, setZakladka] = useState<Zakladka>("Wszystkie");

  const [szukaneSlowa, setSzukaneSlowa] = useState("");
  const [sygnatura, setSygnatura] = useState("");
  const [wydzial, setWydzial] = useState("Wszystkie");
  const [sedzia, setSedzia] = useState("");
  const [prawomocnosc, setPrawomocnosc] = useState("Wszystkie");
  const [dataOd, setDataOd] = useState("");
  const [dataDo, setDataDo] = useState("");
  const [rozwinFormularz, setRozwinFormularz] = useState(false);

  const [aktywneSlowa, setAktywneSlowa] = useState("");
  const [aktywnaSygnatura, setAktywnaSygnatura] = useState("");
  const [aktywnyWydzial, setAktywnyWydzial] = useState("Wszystkie");
  const [aktywnySedzia, setAktywnySedzia] = useState("");
  const [aktywnaPrawomocnosc, setAktywnaPrawomocnosc] = useState("Wszystkie");
  const [aktywnaDataOd, setAktywnaDataOd] = useState("");
  const [aktywnaDataDo, setAktywnaDataDo] = useState("");

  const [otwarteId, setOtwarteId] = useState<Record<string, boolean>>({});

  const toggleRozwiniecie = (id: string) => {
    setOtwarteId((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSzukaj = (e: FormEvent) => {
    e.preventDefault();
    setAktywneSlowa(szukaneSlowa);
    setAktywnaSygnatura(sygnatura);
    setAktywnyWydzial(wydzial);
    setAktywnySedzia(sedzia);
    setAktywnaPrawomocnosc(prawomocnosc);
    setAktywnaDataOd(dataOd);
    setAktywnaDataDo(dataDo);
  };

  const handleWyczysc = () => {
    setZakladka("Wszystkie");
    setSzukaneSlowa("");
    setSygnatura("");
    setWydzial("Wszystkie");
    setSedzia("");
    setPrawomocnosc("Wszystkie");
    setDataOd("");
    setDataDo("");
    setAktywneSlowa("");
    setAktywnaSygnatura("");
    setAktywnyWydzial("Wszystkie");
    setAktywnySedzia("");
    setAktywnaPrawomocnosc("Wszystkie");
    setAktywnaDataOd("");
    setAktywnaDataDo("");
  };

  const wybierzWydzial = (nazwa: string) => {
    const nowy = aktywnyWydzial === nazwa ? "Wszystkie" : nazwa;
    setWydzial(nowy);
    setAktywnyWydzial(nowy);
  };

  const ostatniaAktualizacja = useMemo(() => {
    if (orzeczenia.length === 0) return "brak wpisów";
    const daty = orzeczenia
      .map((o) => o.data_orzeczenia)
      .filter(Boolean)
      .sort()
      .reverse();
    const najnowsza = daty[0];
    if (!najnowsza) return "brak wpisów";
    const d = new Date(najnowsza + "T12:00:00");
    if (Number.isNaN(d.getTime())) return najnowsza;
    return d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
  }, [orzeczenia]);

  const licznikWydzialow = useMemo(() => {
    const mapa: Record<string, number> = {};
    for (const o of orzeczenia) {
      mapa[o.wydzial] = (mapa[o.wydzial] ?? 0) + 1;
    }
    return mapa;
  }, [orzeczenia]);

  const przefiltrowane = useMemo(() => {
    const qSlowa = aktywneSlowa.trim().toLowerCase();
    const qSyg = aktywnaSygnatura.trim().toLowerCase();
    const qSedzia = aktywnySedzia.trim().toLowerCase();

    return orzeczenia.filter((o) => {
      if (zakladka !== "Wszystkie" && o.rodzaj !== zakladka) return false;
      if (aktywnyWydzial !== "Wszystkie" && o.wydzial !== aktywnyWydzial) return false;
      if (aktywnaPrawomocnosc !== "Wszystkie" && o.status_prawomocnosci !== aktywnaPrawomocnosc) {
        return false;
      }
      if (qSyg && !o.sygnatura.toLowerCase().includes(qSyg)) return false;
      if (qSedzia && !o.sedzia.toLowerCase().includes(qSedzia)) return false;
      if (aktywnaDataOd && o.data_orzeczenia < aktywnaDataOd) return false;
      if (aktywnaDataDo && o.data_orzeczenia > aktywnaDataDo) return false;
      if (qSlowa) {
        const tekst = `${o.sygnatura} ${o.przedmiot} ${o.strony} ${o.sentencja} ${o.uzasadnienie} ${o.sedzia}`.toLowerCase();
        if (!tekst.includes(qSlowa)) return false;
      }
      return true;
    });
  }, [
    orzeczenia,
    zakladka,
    aktywneSlowa,
    aktywnaSygnatura,
    aktywnyWydzial,
    aktywnySedzia,
    aktywnaPrawomocnosc,
    aktywnaDataOd,
    aktywnaDataDo,
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f1f3]">
      <header className="border-b-4 border-[#4d1122] bg-gradient-to-r from-[#5a1428] via-[#741a33] to-[#4d1122] text-white shadow-sm">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div className="flex items-center gap-4">
            <img
              src={godlo}
              alt="Godło Rzeczypospolitej Polskiej"
              width={573}
              height={666}
              className="h-16 w-auto shrink-0 drop-shadow"
            />
            <div>
              <p className="font-serif text-xl font-bold tracking-wider uppercase sm:text-2xl">
                Portal Orzeczeń
              </p>
              <p className="text-xs tracking-wide text-white/90 uppercase sm:text-sm">
                Sądu Rejonowego Poznań – Stare Miasto w Poznaniu
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 border border-white/40 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Powrót do strony sądu
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-4">
            <div className="overflow-hidden border border-[#d6c9ce] bg-white shadow-xs">
              <div className="bg-[#6b1a30] px-4 py-2.5 text-xs font-bold tracking-wider text-white uppercase">
                Wyszukiwanie
              </div>
              <nav className="divide-y divide-[#ece4e7]">
                {ZAKLADKI.map((z) => {
                  const aktywna = zakladka === z.id;
                  const liczba =
                    z.id === "Wszystkie"
                      ? orzeczenia.length
                      : orzeczenia.filter((o) => o.rodzaj === z.id).length;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setZakladka(z.id)}
                      className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition ${
                        aktywna
                          ? "border-l-4 border-[#6b1a30] bg-[#f7eef1] font-bold text-[#5a1428]"
                          : "border-l-4 border-transparent text-[#3a2a30] hover:bg-[#faf5f7]"
                      }`}
                    >
                      <span>{z.etykieta}</span>
                      <span className="text-xs text-[#7d626c]">{liczba}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border border-[#d6c9ce] bg-white p-4 text-xs text-[#4a3940] shadow-xs">
              <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#5a1428]">
                <Scale className="h-3.5 w-3.5" />
                Apelacja poznańska
              </p>
              <p className="leading-relaxed">
                Liczba dokumentów w bazie:{" "}
                <strong className="text-[#5a1428]">{orzeczenia.length}</strong>
              </p>
              <p className="mt-1 leading-relaxed">
                Ostatnia aktualizacja:{" "}
                <strong className="text-[#2e2025]">{ostatniaAktualizacja}</strong>
              </p>
            </div>
          </aside>

          <div className="space-y-6">
            <form
              onSubmit={handleSzukaj}
              className="border border-[#d6c9ce] bg-white p-5 shadow-xs"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="po-slowa"
                    className="mb-1 block text-xs font-bold text-[#4a2b36]"
                  >
                    Szukane słowa:
                  </label>
                  <input
                    id="po-slowa"
                    type="text"
                    value={szukaneSlowa}
                    onChange={(e) => setSzukaneSlowa(e.target.value)}
                    placeholder="np. zapłata, eksmisja, odszkodowanie..."
                    className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="po-sygnatura"
                    className="mb-1 block text-xs font-bold text-[#4a2b36]"
                  >
                    Sygnatura:
                  </label>
                  <input
                    id="po-sygnatura"
                    type="text"
                    value={sygnatura}
                    onChange={(e) => setSygnatura(e.target.value)}
                    placeholder="np. I C 45/26"
                    className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setRozwinFormularz((prev) => !prev)}
                className="mt-4 flex w-full cursor-pointer items-center justify-between bg-[#6b1a30] px-4 py-2 text-xs font-bold tracking-wide text-white transition hover:bg-[#561426]"
              >
                <span>
                  {rozwinFormularz
                    ? "Zwiń formularz wyszukiwania"
                    : "Rozwiń formularz wyszukiwania"}
                </span>
                {rozwinFormularz ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {rozwinFormularz && (
                <div className="mt-4 grid gap-4 border border-[#e6dbe0] bg-[#faf6f8] p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="po-wydzial"
                      className="mb-1 block text-xs font-bold text-[#4a2b36]"
                    >
                      Wydział sądu:
                    </label>
                    <select
                      id="po-wydzial"
                      value={wydzial}
                      onChange={(e) => setWydzial(e.target.value)}
                      className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                    >
                      <option value="Wszystkie">Wszystkie wydziały</option>
                      {WYDZIALY.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="po-sedzia"
                      className="mb-1 block text-xs font-bold text-[#4a2b36]"
                    >
                      Sędzia / przewodniczący:
                    </label>
                    <input
                      id="po-sedzia"
                      type="text"
                      value={sedzia}
                      onChange={(e) => setSedzia(e.target.value)}
                      placeholder="nazwisko sędziego"
                      className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="po-prawomocnosc"
                      className="mb-1 block text-xs font-bold text-[#4a2b36]"
                    >
                      Status:
                    </label>
                    <select
                      id="po-prawomocnosc"
                      value={prawomocnosc}
                      onChange={(e) => setPrawomocnosc(e.target.value)}
                      className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                    >
                      <option value="Wszystkie">Wszystkie</option>
                      <option value="PRAWOMOCNE">Prawomocne</option>
                      <option value="NIEPRAWOMOCNE">Nieprawomocne</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="po-data-od"
                      className="mb-1 block text-xs font-bold text-[#4a2b36]"
                    >
                      Data orzeczenia od:
                    </label>
                    <input
                      id="po-data-od"
                      type="date"
                      value={dataOd}
                      onChange={(e) => setDataOd(e.target.value)}
                      className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="po-data-do"
                      className="mb-1 block text-xs font-bold text-[#4a2b36]"
                    >
                      Data orzeczenia do:
                    </label>
                    <input
                      id="po-data-do"
                      type="date"
                      value={dataDo}
                      onChange={(e) => setDataDo(e.target.value)}
                      className="w-full border border-[#cbb9c0] bg-white px-3 py-2 text-sm text-[#2e2025] focus:border-[#6b1a30] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#664e57]">
                  Znaleziono orzeczeń:{" "}
                  <strong className="text-[#5a1428]">{przefiltrowane.length}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleWyczysc}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#cbb9c0] bg-white px-4 py-2 text-xs font-bold text-[#5a1428] transition hover:bg-[#f7eef1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Wyczyść formularz
                  </button>
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-1.5 bg-[#6b1a30] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#521224]"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Szukaj
                  </button>
                </div>
              </div>
            </form>

            <section className="border border-[#d6c9ce] bg-white p-5 shadow-xs">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-base font-bold text-[#5a1428]">
                  Wydziały Sądu Rejonowego Poznań – Stare Miasto
                </h2>
                {aktywnyWydzial !== "Wszystkie" && (
                  <button
                    type="button"
                    onClick={() => {
                      setWydzial("Wszystkie");
                      setAktywnyWydzial("Wszystkie");
                    }}
                    className="cursor-pointer text-xs font-semibold text-[#6b1a30] underline"
                  >
                    Pokaż wszystkie wydziały
                  </button>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {WYDZIALY.map((w) => {
                  const wybrany = aktywnyWydzial === w;
                  const liczba = licznikWydzialow[w] ?? 0;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => wybierzWydzial(w)}
                      className={`flex cursor-pointer items-center justify-between border px-3 py-2.5 text-left text-xs transition ${
                        wybrany
                          ? "border-[#5a1428] bg-[#6b1a30] font-bold text-white"
                          : "border-[#dfd0d6] bg-[#faf4f6] text-[#452732] hover:border-[#9e5d71] hover:bg-[#f2e2e8]"
                      }`}
                    >
                      <span>{w}</span>
                      <span
                        className={`ml-2 px-1.5 py-0.5 text-[11px] font-bold ${
                          wybrany ? "bg-white/20 text-white" : "bg-white text-[#6b1a30]"
                        }`}
                      >
                        {liczba}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {przefiltrowane.length === 0 ? (
              <div className="border border-[#d6c9ce] bg-white p-8 text-center text-sm text-[#664e57]">
                Brak orzeczeń spełniających wybrane kryteria wyszukiwania.
              </div>
            ) : (
              <div className="space-y-4">
                {przefiltrowane.map((o) => {
                  const czyOtwarte = !!otwarteId[o.id];

                  return (
                    <article
                      key={o.id}
                      className="border border-[#d6c9ce] bg-white shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => toggleRozwiniecie(o.id)}
                        className="flex w-full cursor-pointer flex-col p-4 text-left transition-colors hover:bg-[#faf5f7]"
                      >
                        <div className="mb-2 flex w-full flex-wrap items-center justify-between gap-2 border-b border-[#ece4e7] pb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-serif font-bold text-[#6b1a30]">
                              {o.sygnatura}
                            </span>
                            <span className="bg-[#f4e5ea] px-2 py-0.5 text-[10px] font-bold uppercase text-[#5a1428]">
                              {o.rodzaj}
                            </span>
                            <span className="bg-[#f3f0f1] px-2 py-0.5 text-[10px] text-[#554249]">
                              {o.wydzial}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-[#664e57]">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{o.data_orzeczenia}</span>
                          </div>
                        </div>

                        <div className="flex w-full flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="font-serif text-sm font-semibold text-[#23181c]">
                              {o.przedmiot}
                            </p>
                            <p className="mt-1 text-xs text-[#664e57]">
                              Skład: <strong>{o.sedzia}</strong>
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 border border-[#b68292] px-3 py-1.5 text-xs font-bold uppercase text-[#6b1a30]">
                            <FileText className="h-3.5 w-3.5" />
                            <span>{czyOtwarte ? "Ukryj treść" : "Otwórz orzeczenie"}</span>
                            {czyOtwarte ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </div>
                        </div>
                      </button>

                      {czyOtwarte && (
                        <div className="border-t border-[#d6c9ce] bg-neutral-100 p-3 sm:p-6">
                          <div className="mx-auto max-w-3xl border border-neutral-300 bg-white p-6 font-serif text-neutral-900 shadow-md sm:p-12">
                            <div className="text-right">
                              <span className="font-sans text-[11px] font-bold tracking-wider text-neutral-400">
                                {o.status_prawomocnosci === "NIEPRAWOMOCNE"
                                  ? "ORZECZENIE NIEPRAWOMOCNE"
                                  : "ORZECZENIE PRAWOMOCNE"}
                              </span>
                            </div>

                            <div className="mt-4 mb-6">
                              <p className="font-serif text-[13.5px] italic">{o.sygnatura}</p>
                            </div>

                            <div className="mb-4 text-center">
                              <h2 className="font-serif text-lg uppercase tracking-wider text-[#7A1A26] italic">
                                {o.rodzaj}
                              </h2>

                              {o.rodzaj === "Wyrok" && (
                                <h3 className="mt-2 font-sans text-xs uppercase tracking-widest text-neutral-800">
                                  W IMIENIU RZECZYPOSPOLITEJ POLSKIEJ
                                </h3>
                              )}
                            </div>

                            <div className="space-y-1.5 text-[13.5px] leading-relaxed text-neutral-800 italic">
                              <p>Dnia {o.data_orzeczenia}</p>
                              <p>
                                <strong>
                                  Sąd Rejonowy Poznań – Stare Miasto w Poznaniu {o.wydzial}
                                </strong>{" "}
                                w następującym składzie:
                              </p>
                              <p>Przewodniczący: {o.sedzia}</p>
                              {o.protokolant && <p>Protokolant: {o.protokolant}</p>}
                              <p>po rozpoznaniu w dniu {o.data_orzeczenia} w Poznaniu</p>
                              <p>{o.tryb}</p>
                              <p>{o.strony}</p>
                              <p>{o.przedmiot}</p>
                            </div>

                            <div className="my-6 border-y border-neutral-200 py-4 text-justify text-[13.5px] leading-relaxed text-neutral-900 italic">
                              <p>{o.sentencja}</p>
                              <p className="mt-4 text-right text-xs font-semibold not-italic">
                                {o.sedzia}
                              </p>
                            </div>

                            {o.uzasadnienie && (
                              <div className="mt-8 pt-4">
                                <h4 className="mb-6 text-center font-serif text-base uppercase tracking-wider text-[#7A1A26] italic">
                                  UZASADNIENIE
                                </h4>

                                <div className="space-y-3 whitespace-pre-line text-justify text-[13.5px] leading-relaxed text-neutral-800 italic">
                                  {o.uzasadnienie}
                                </div>

                                <div className="mt-8 text-right text-xs font-semibold not-italic">
                                  {o.sedzia}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-10 border-t-4 border-[#4d1122] bg-gradient-to-r from-[#4d1122] via-[#6b1a30] to-[#3f0d1b] text-white">
        <div className="mx-auto grid max-w-[1180px] gap-6 px-4 py-8 text-xs sm:grid-cols-3">
          <div>
            <p className="mb-2 font-bold uppercase tracking-widest text-white/70">
              Portal Orzeczeń
            </p>
            <p className="font-serif text-sm font-bold">
              Sąd Rejonowy Poznań – Stare Miasto w Poznaniu
            </p>
            <p className="mt-1 text-white/80">ul. Młyńska 1a, 61-729 Poznań</p>
            <p className="mt-1 text-white/70">Apelacja poznańska</p>
          </div>
          <div>
            <p className="mb-2 font-bold uppercase tracking-widest text-white/70">
              Na skróty
            </p>
            <ul className="space-y-1.5 text-white/90">
              <li>
                <Link to="/" className="hover:underline">
                  Strona główna sądu
                </Link>
              </li>
              <li>
                <Link to="/wokanda" className="hover:underline">
                  Wokanda
                </Link>
              </li>
              <li>
                <Link to="/krs" className="hover:underline">
                  Krajowy Rejestr Sądowy
                </Link>
              </li>
              <li>
                <Link to="/kontakt" className="hover:underline">
                  Kontakt z sądem
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-2 font-bold uppercase tracking-widest text-white/70">
              Informacja
            </p>
            <p className="leading-relaxed text-white/80">
              Publiczna baza wyroków, postanowień i uchwał wydanych w Sądzie Rejonowym
              Poznań – Stare Miasto w Poznaniu.
            </p>
          </div>
        </div>
        <div className="border-t border-white/15">
          <div className="mx-auto max-w-[1180px] px-4 py-3 text-[11px] text-white/70">
            Strona fikcyjna stworzona na potrzeby projektu Poznań Roleplay. Wszelkie dane
            są demonstracyjne.
          </div>
        </div>
      </footer>
    </div>
  );
}
