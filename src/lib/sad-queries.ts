import { queryOptions } from "@tanstack/react-query";
import {
  pobierzAktualnosci,
  pobierzOrzeczenia,
  pobierzPodmiotyKrs,
  pobierzWnioskiKrs,
  pobierzWokande,
} from "@/lib/sad.functions";

export const aktualnosciQueryOptions = () =>
  queryOptions({ queryKey: ["sad", "aktualnosci"], queryFn: () => pobierzAktualnosci(), staleTime: 10_000 });

export const orzeczeniaQueryOptions = () =>
  queryOptions({ queryKey: ["sad", "orzeczenia"], queryFn: () => pobierzOrzeczenia(), staleTime: 10_000 });

export const wokandaQueryOptions = () =>
  queryOptions({ queryKey: ["sad", "wokanda"], queryFn: () => pobierzWokande(), staleTime: 10_000 });

export const podmiotyKrsQueryOptions = () =>
  queryOptions({ queryKey: ["sad", "krs"], queryFn: () => pobierzPodmiotyKrs(), staleTime: 10_000 });

export const wnioskiKrsQueryOptions = () =>
  queryOptions({ queryKey: ["sad", "krs-wnioski"], queryFn: () => pobierzWnioskiKrs(), staleTime: 5_000 });
