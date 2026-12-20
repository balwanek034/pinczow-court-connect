CREATE OR REPLACE FUNCTION public.zatwierdz_wniosek_krs(_wniosek_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public
AS $function$
DECLARE
  v_wniosek public.krs_wnioski%ROWTYPE;
  v_krs text;
  v_nip text;
  v_regon text;
BEGIN
  IF auth.uid() IS NULL OR NOT (COALESCE(public.has_role(auth.uid(), 'pracownik'), false) OR COALESCE(public.has_role(auth.uid(), 'admin'), false)) THEN
    RAISE EXCEPTION 'Brak uprawnień pracownika sądu';
  END IF;
  SELECT * INTO v_wniosek FROM public.krs_wnioski WHERE id = _wniosek_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Nie znaleziono wniosku'; END IF;
  IF v_wniosek.status <> 'OCZEKUJE NA ROZPOZNANIE' THEN RAISE EXCEPTION 'Wniosek został już rozpoznany'; END IF;
  v_krs := lpad(nextval('public.krs_numer_seq')::text, 10, '0');
  v_nip := '77' || lpad(nextval('public.krs_nip_seq')::text, 8, '0');
  v_regon := '38' || lpad(nextval('public.krs_regon_seq')::text, 7, '0');
  INSERT INTO public.krs_podmioty (krs, nazwa, forma_prawna, nip, regon, miejscowosc, adres, kapital, zarzad, sposob_reprezentacji, pkd)
  VALUES (v_krs, v_wniosek.nazwa, v_wniosek.forma_prawna, v_nip, v_regon, v_wniosek.miejscowosc, v_wniosek.adres, v_wniosek.kapital, v_wniosek.zarzad, v_wniosek.sposob_reprezentacji, v_wniosek.pkd);
  UPDATE public.krs_wnioski SET status = 'WPISANY DO KRS', krs_nadany = v_krs,
    uzasadnienie_decyzji = 'Postanowieniem referendarza sądowego orzeczono o wpisie podmiotu do rejestru przedsiębiorców.'
  WHERE id = _wniosek_id;
  RETURN v_krs;
END;
$function$;
REVOKE ALL ON FUNCTION public.zatwierdz_wniosek_krs(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.zatwierdz_wniosek_krs(uuid) TO authenticated, service_role;