export interface AktualnoscItem {
  id: string;
  tytul: string;
  data: string;
  kategoria: string;
  skrot: string;
}

export interface OrzeczenieItem {
  id: string;
  sygnatura: string;
  data_orzeczenia: string;
  wydzial: string;
  rodzaj: "Wyrok" | "Postanowienie" | "Uchwała";
  status_prawomocnosci: "PRAWOMOCNE" | "NIEPRAWOMOCNE";
  sedzia: string;
  protokolant: string;
  tryb: "na rozprawie" | "na posiedzeniu niejawnym";
  strony: string;
  przedmiot: string;
  sentencja: string;
  uzasadnienie: string;
}

export interface WokandaItem {
  id: string;
  sygnatura: string;
  data: string;
  godzina: string;
  sala: string;
  wydzial: string;
  przewodniczacy: string;
  rodzaj_sprawy: string;
}

export type StatusPodmiotuKRS = "AKTYWNY" | "W LIKWIDACJI" | "WYKREŚLONY";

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
  status: StatusPodmiotuKRS;
}

export type StatusWnioskuKRS = "OCZEKUJE NA ROZPOZNANIE" | "WPISANY DO KRS" | "ZWROT WNIOSKU";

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
  status: StatusWnioskuKRS;
  krsNadany: string | null;
  uzasadnienieDecyzji: string | null;
}

export interface PublicznyStatusWnioskuKRS {
  sygnatura: string;
  dataWplywu: string;
  nazwa: string;
  status: StatusWnioskuKRS;
  krsNadany: string | null;
  uzasadnienieDecyzji: string | null;
}
