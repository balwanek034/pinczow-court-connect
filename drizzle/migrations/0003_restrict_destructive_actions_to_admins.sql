DROP POLICY "Staff remove news" ON public.aktualnosci;
CREATE POLICY "Admins remove news" ON public.aktualnosci
  FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

DROP POLICY "Staff remove rulings" ON public.orzeczenia;
CREATE POLICY "Admins remove rulings" ON public.orzeczenia
  FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

DROP POLICY "Staff remove docket" ON public.wokanda;
CREATE POLICY "Admins remove docket" ON public.wokanda
  FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

DROP POLICY "Staff add KRS" ON public.krs_podmioty;
CREATE POLICY "Admins add KRS" ON public.krs_podmioty
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

DROP POLICY "Staff remove KRS" ON public.krs_podmioty;
CREATE POLICY "Admins remove KRS" ON public.krs_podmioty
  FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

DROP POLICY "Staff remove KRS applications" ON public.krs_wnioski;
CREATE POLICY "Admins remove KRS applications" ON public.krs_wnioski
  FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

ALTER FUNCTION public.zatwierdz_wniosek_krs(uuid) SECURITY DEFINER;
REVOKE ALL ON FUNCTION public.zatwierdz_wniosek_krs(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.zatwierdz_wniosek_krs(uuid) TO authenticated, service_role;