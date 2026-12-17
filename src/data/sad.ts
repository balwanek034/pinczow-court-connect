// Dane teleadresowe pochodzą z publicznie dostępnych informacji o Sądzie Rejonowym Poznań – Stare Miasto w Poznaniu.

export const SAD = {
  nazwa: "Sąd Rejonowy Poznań – Stare Miasto w Poznaniu",
  nadrzedny: "Sąd Okręgowy w Poznaniu",
  apelacja: "Apelacja poznańska",
  adres: "ul. Młyńska 1a",
  adresKarny: "ul. Młyńska 1a",
  adresCywilnyII: "ul. Trójpole 21",
  kod: "61-729 Poznań",
  centrala: "61 666 08 50",
  informacja: "61 666 08 50 (wew. 2)",
  faksAdm: "—",
  faksKarny: "—",
  email: "boi@poznan-staremiasto.sr.gov.pl",
  nip: "7781450568",
  regon: "300705978",
  portal: "https://poznan-staremiasto.sr.gov.pl/",
};

export const GODZINY = [
  { dzien: "Poniedziałek", urzedowanie: "7:30 – 18:00", interesanci: "7:45 – 18:00" },
  { dzien: "Wtorek – Piątek", urzedowanie: "7:30 – 15:30", interesanci: "7:45 – 15:15" },
];

export type Wydzial = {
  id: string;
  numer: string;
  nazwa: string;
  skrot: string;
  sekretariat: string;
  adres: string;
  tel: string;
  faks: string;
  email: string;
  przewodniczacy: string;
  wlasciwosc: string;
};

export const WYDZIALY: Wydzial[] = [
  {
    id: "cywilny",
    przewodniczacy: "vacat",
    numer: "I",
    nazwa: "Wydział Cywilny",
    skrot: "C",
    sekretariat: "II piętro, pok. 218",
    tel: "61 46 82 633",
    faks: "61 46 82 628",
    email: "wydzial1@poznan-staremiasto.sr.gov.pl",
    adres: "ul. Młyńska 1a",
    wlasciwosc:
      "Rozpoznawanie spraw cywilnych w I instancji, w tym spraw o zapłatę, z zakresu prawa pracy, spadkowych, nieprocesowych oraz postępowanie zabezpieczające i egzekucyjne.",
  },
  {
    id: "cywilny-ii",
    przewodniczacy: "vacat",
    numer: "II",
    nazwa: "Wydział Cywilny",
    skrot: "C",
    sekretariat: "I piętro, pok. 104",
    tel: "61 29 55 486",
    faks: "—",
    email: "wydzial2@poznan-staremiasto.sr.gov.pl",
    adres: "ul. Trójpole 21",
    wlasciwosc:
      "Rozpoznawanie spraw cywilnych w I instancji oraz prowadzenie postępowań nieprocesowych należących do właściwości wydziału.",
  },
  {
    id: "karny",
    przewodniczacy: "SSR Patryk Leszczyński",
    numer: "III",
    nazwa: "Wydział Karny",
    skrot: "K",
    sekretariat: "sekretariat wydziału",
    adres: "ul. Młyńska 1a",
    tel: "61 666 08 50 (wew. 2)",
    faks: "—",
    email: "boi@poznan-staremiasto.sr.gov.pl",
    wlasciwosc:
      "Rozpoznawanie spraw karnych i karnych skarbowych, spraw o wykroczenia oraz wykonywanie orzeczeń wydanych w tych sprawach.",
  },
  {
    id: "rodzinny",
    przewodniczacy: "vacat",
    numer: "IV",
    nazwa: "Wydział Rodzinny i Nieletnich",
    skrot: "RC / Nkd",
    sekretariat: "I piętro, pok. 138",
    adres: "ul. Młyńska 1a",
    tel: "61 46 82 682",
    faks: "61 46 82 687",
    email: "wydzial4@poznan-staremiasto.sr.gov.pl",
    wlasciwosc:
      "Sprawy z zakresu prawa rodzinnego i opiekuńczego, sprawy nieletnich, sprawy osób uzależnionych oraz sprawy z ustawy o ochronie zdrowia psychicznego.",
  },
  {
    id: "ksiegi",
    przewodniczacy: "vacat",
    numer: "V",
    nazwa: "Wydział Ksiąg Wieczystych",
    skrot: "Kw",
    sekretariat: "parter, pok. 38",
    adres: "ul. Młyńska 1a",
    tel: "61 666 08 50 (wew. 4)",
    faks: "61 46 82 714",
    email: "wydzial5@poznan-staremiasto.sr.gov.pl",
    wlasciwosc:
      "Prowadzenie ksiąg wieczystych dla nieruchomości położonych na obszarze właściwości wydziału, zakładanie ksiąg, dokonywanie wpisów oraz wydawanie odpisów i wyciągów.",
  },
];

// Imiona i nazwiska kierownictwa są przykładowe (strona demonstracyjna).
export type Funkcja = { funkcja: string; osoba: string; opis: string; przyjecia?: string };

// Kolejność: Prezes, Wiceprezes, pozostali.
export const KIEROWNICTWO: [Funkcja, Funkcja, ...Funkcja[]] = [
  {
    funkcja: "Prezes Sądu Rejonowego Poznań – Stare Miasto w Poznaniu",
    osoba: "SSR Tadeusz Mrokowski",
    opis: "Kieruje sądem i reprezentuje go na zewnątrz, sprawuje nadzór administracyjny nad działalnością wydziałów oraz pełni czynności zwierzchnika służbowego sędziów i asesorów.",
    przyjecia: "Skargi i wnioski: poniedziałek 15:00 – 17:00, pok. nr 30, I piętro (ul. Młyńska 1a)",
  },
  {
    funkcja: "Wiceprezes Sądu Rejonowego Poznań – Stare Miasto w Poznaniu",
    osoba: "vacat",
    opis: "Zastępuje Prezesa Sądu w czasie jego nieobecności oraz wykonuje czynności z zakresu nadzoru administracyjnego powierzone zarządzeniem Prezesa.",
    przyjecia: "W zastępstwie Prezesa – w tych samych godzinach, pok. nr 30",
  },
  {
    funkcja: "Kierownik Finansowy",
    osoba: "vacat",
    opis: "Kieruje działalnością administracyjną i finansową sądu, w tym gospodarką finansową, majątkiem i inwestycjami.",
  },
];

// Kategorie formularza kontaktowego (zapytania obywateli).
export const KATEGORIE_ZAPYTAN = [
  "Informacja o stanie sprawy",
  "Termin rozprawy / posiedzenia",
  "Dostęp do akt i kopie dokumentów",
  "Wniosek lub pismo w sprawie",
  "Skarga lub wniosek do Prezesa Sądu",
  "Księgi wieczyste",
  "Inne pytanie",
];

export const NAZWY_STATUSU: Record<"nowe" | "w_toku" | "zamkniete", string> = {
  nowe: "Przyjęte – oczekuje na rozpatrzenie",
  w_toku: "W trakcie rozpatrywania",
  zamkniete: "Zakończone",
};

export const OBSZAR =
  "miasto Poznań oraz gminy: Czerwonak, Dopiewo, Komorniki, Luboń, Murowana Goślina, Puszczykowo, Suchy Las, Swarzędz i Tarnowo Podgórne – według właściwości poszczególnych wydziałów";

export type Aktualnosc = {
  id: string;
  data: string; // ISO
  tytul: string;
  lead: string;
  kategoria: "Komunikat" | "Ogłoszenie" | "Wydarzenie" | "Zarządzenie" | "Praca";
  wazne?: boolean;
};

export const AKTUALNOSCI: Aktualnosc[] = [
  {
    id: "11-listopada-2026",
    data: "2026-11-06",
    tytul: "Komunikat w sprawie pracy Sądu w dniu 11 listopada 2026 r.",
    lead:
      "Uprzejmie informujemy, że w dniu 11 listopada 2026 r. (środa) – Narodowe Święto Niepodległości – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu będzie nieczynny. Biuro Podawcze oraz Punkt Informacyjny wznowią pracę 12 listopada 2026 r. od godz. 7:45.",
    kategoria: "Komunikat",
    wazne: true,
  },
  {
    id: "staz-2026",
    data: "2026-11-03",
    tytul: "Ogłoszenie o naborze na stanowisko stażysty w III Wydziale Karnym (nr ref. Adm-1110-4/26)",
    lead:
      "Prezes Sądu Rejonowego Poznań – Stare Miasto w Poznaniu ogłasza nabór na 1 stanowisko stażysty w pełnym wymiarze czasu pracy. Termin składania dokumentów upływa 20 listopada 2026 r. (decyduje data wpływu do Sądu).",
    kategoria: "Praca",
  },
  {
    id: "portal-informacyjny",
    data: "2026-10-28",
    tytul: "Przypomnienie o możliwości korzystania z Portalu Informacyjnego Sądów Powszechnych",
    lead:
      "Strony, pełnomocnicy i obrońcy mogą uzyskać dostęp do informacji o stanie sprawy, terminach posiedzeń oraz elektronicznych doręczeń za pośrednictwem Portalu Informacyjnego. Logowanie możliwe jest m.in. przez profil zaufany.",
    kategoria: "Komunikat",
  },
  {
    id: "dzien-mediacji-2026",
    data: "2026-10-12",
    tytul: "Międzynarodowy Dzień Mediacji – dyżury mediatorów w budynku Sądu",
    lead:
      "W dniu 16 października 2026 r. w godzinach 9:00–14:00 w holu Sądu przy ul. Młyńskiej 1a dyżurować będą mediatorzy stali, którzy bezpłatnie udzielą informacji o mediacji w sprawach cywilnych, rodzinnych i karnych.",
    kategoria: "Wydarzenie",
  },
  {
    id: "zarzadzenie-wigilia",
    data: "2026-10-05",
    tytul: "Zarządzenie Prezesa Sądu w sprawie ustalenia dni wolnych od pracy w 2026 r.",
    lead:
      "Na podstawie art. 130 § 2 Kodeksu pracy, w zamian za święto 15 sierpnia 2026 r. przypadające w sobotę, ustala się dzień 10 listopada 2026 r. dniem wolnym od pracy dla pracowników Sądu. W tym dniu sprawy pilne obsługiwane będą przez dyżur.",
    kategoria: "Zarządzenie",
  },
  {
    id: "przetarg-opal",
    data: "2026-09-22",
    tytul: "Zapytanie ofertowe na dostawę materiałów biurowych i tonerów w 2027 r.",
    lead:
      "Sąd Rejonowy Poznań – Stare Miasto w Poznaniu zaprasza do złożenia oferty na sukcesywną dostawę materiałów biurowych oraz materiałów eksploatacyjnych do urządzeń drukujących. Oferty należy składać do 6 października 2026 r.",
    kategoria: "Ogłoszenie",
  },
];

export function formatDataPL(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
}
