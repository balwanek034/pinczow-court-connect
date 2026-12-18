CREATE TABLE public.aktualnosci (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tytul text NOT NULL,
  data text NOT NULL DEFAULT to_char(now() AT TIME ZONE 'Europe/Warsaw', 'DD.MM.YYYY'),
  kategoria text NOT NULL DEFAULT 'Komunikat',
  skrot text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX aktualnosci_created_at_idx ON public.aktualnosci (created_at DESC, id);
GRANT SELECT ON public.aktualnosci TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.aktualnosci TO authenticated;
GRANT ALL ON public.aktualnosci TO service_role;
ALTER TABLE public.aktualnosci ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read news anon" ON public.aktualnosci FOR SELECT TO anon USING (true);
CREATE POLICY "Public read news authenticated" ON public.aktualnosci FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff add news" ON public.aktualnosci FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff edit news" ON public.aktualnosci FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff remove news" ON public.aktualnosci FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.orzeczenia (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sygnatura text NOT NULL,
  data_orzeczenia text NOT NULL,
  wydzial text NOT NULL,
  rodzaj text NOT NULL,
  status_prawomocnosci text NOT NULL DEFAULT 'PRAWOMOCNE',
  sedzia text NOT NULL,
  protokolant text NOT NULL DEFAULT '',
  tryb text NOT NULL DEFAULT 'na rozprawie',
  strony text NOT NULL DEFAULT '',
  przedmiot text NOT NULL,
  sentencja text NOT NULL,
  uzasadnienie text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orzeczenia_created_at_idx ON public.orzeczenia (created_at DESC, id);
GRANT SELECT ON public.orzeczenia TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.orzeczenia TO authenticated;
GRANT ALL ON public.orzeczenia TO service_role;
ALTER TABLE public.orzeczenia ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read rulings anon" ON public.orzeczenia FOR SELECT TO anon USING (true);
CREATE POLICY "Public read rulings authenticated" ON public.orzeczenia FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff add rulings" ON public.orzeczenia FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff edit rulings" ON public.orzeczenia FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff remove rulings" ON public.orzeczenia FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.wokanda (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sygnatura text NOT NULL,
  data text NOT NULL,
  godzina text NOT NULL,
  sala text NOT NULL,
  wydzial text NOT NULL,
  przewodniczacy text NOT NULL,
  rodzaj_sprawy text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX wokanda_data_godzina_idx ON public.wokanda (data, godzina, id);
GRANT SELECT ON public.wokanda TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.wokanda TO authenticated;
GRANT ALL ON public.wokanda TO service_role;
ALTER TABLE public.wokanda ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read docket anon" ON public.wokanda FOR SELECT TO anon USING (true);
CREATE POLICY "Public read docket authenticated" ON public.wokanda FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff add docket" ON public.wokanda FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff edit docket" ON public.wokanda FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff remove docket" ON public.wokanda FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE SEQUENCE public.krs_numer_seq START WITH 100000;
CREATE SEQUENCE public.krs_nip_seq START WITH 10000000;
CREATE SEQUENCE public.krs_regon_seq START WITH 1000000;
CREATE SEQUENCE public.krs_wnioski_seq START WITH 100;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

CREATE TABLE public.krs_podmioty (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  krs text NOT NULL UNIQUE DEFAULT lpad(nextval('public.krs_numer_seq')::text, 10, '0'),
  nazwa text NOT NULL,
  forma_prawna text NOT NULL,
  nip text NOT NULL,
  regon text NOT NULL,
  miejscowosc text NOT NULL DEFAULT 'POZNAŃ',
  adres text NOT NULL,
  kapital text NOT NULL DEFAULT '50 000,00 PLN',
  zarzad text NOT NULL,
  sposob_reprezentacji text NOT NULL DEFAULT '',
  pkd text NOT NULL DEFAULT '',
  data_rejestracji text NOT NULL DEFAULT to_char(now() AT TIME ZONE 'Europe/Warsaw', 'DD.MM.YYYY'),
  status text NOT NULL DEFAULT 'AKTYWNY',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX krs_podmioty_created_at_idx ON public.krs_podmioty (created_at DESC, id);
GRANT SELECT ON public.krs_podmioty TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.krs_podmioty TO authenticated;
GRANT ALL ON public.krs_podmioty TO service_role;
ALTER TABLE public.krs_podmioty ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read KRS anon" ON public.krs_podmioty FOR SELECT TO anon USING (true);
CREATE POLICY "Public read KRS authenticated" ON public.krs_podmioty FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff add KRS" ON public.krs_podmioty FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff edit KRS" ON public.krs_podmioty FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff remove KRS" ON public.krs_podmioty FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.krs_wnioski (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sygnatura text NOT NULL UNIQUE DEFAULT 'VIII Ns-Rej.KRS ' || nextval('public.krs_wnioski_seq')::text || '/' || to_char(now(), 'YY'),
  data_wplywu text NOT NULL DEFAULT to_char(now() AT TIME ZONE 'Europe/Warsaw', 'DD.MM.YYYY, HH24:MI:SS'),
  nazwa text NOT NULL,
  forma_prawna text NOT NULL,
  adres text NOT NULL,
  miejscowosc text NOT NULL,
  kapital text NOT NULL,
  zarzad text NOT NULL,
  sposob_reprezentacji text NOT NULL,
  pkd text NOT NULL,
  wnioskodawca text NOT NULL,
  pesel_wnioskodawcy text NOT NULL,
  kontakt text NOT NULL,
  oplata_sadowa text NOT NULL DEFAULT '500,00 zł (wpis sądowy) + 100,00 zł (MSiG) – uiszczono',
  status text NOT NULL DEFAULT 'OCZEKUJE NA ROZPOZNANIE',
  krs_nadany text,
  uzasadnienie_decyzji text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX krs_wnioski_created_at_idx ON public.krs_wnioski (created_at DESC, id);
GRANT SELECT, UPDATE, DELETE ON public.krs_wnioski TO authenticated;
GRANT ALL ON public.krs_wnioski TO service_role;
ALTER TABLE public.krs_wnioski ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read KRS applications" ON public.krs_wnioski FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff decide KRS applications" ON public.krs_wnioski FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Staff remove KRS applications" ON public.krs_wnioski FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.zatwierdz_wniosek_krs(_wniosek_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_wniosek public.krs_wnioski%ROWTYPE;
  v_krs text;
  v_nip text;
  v_regon text;
BEGIN
  IF NOT ((select public.has_role((select auth.uid()), 'pracownik')) OR (select public.has_role((select auth.uid()), 'admin'))) THEN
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

  UPDATE public.krs_wnioski
  SET status = 'WPISANY DO KRS', krs_nadany = v_krs,
      uzasadnienie_decyzji = 'Postanowieniem referendarza sądowego orzeczono o wpisie podmiotu do rejestru przedsiębiorców.'
  WHERE id = _wniosek_id;

  RETURN v_krs;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.zatwierdz_wniosek_krs(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.zatwierdz_wniosek_krs(uuid) TO authenticated, service_role;

INSERT INTO public.krs_podmioty (krs, nazwa, forma_prawna, nip, regon, miejscowosc, adres, kapital, zarzad, sposob_reprezentacji, pkd, data_rejestracji) VALUES
('0000849201', 'WIELKOPOLSKA KOMPANIA LOGISTYCZNA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ', 'SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ', '7773249102', '389124019', 'POZNAŃ', 'ul. Garbary 45', '100 000,00 PLN', 'Piotr Wiśniewski (PESEL: 85041209123) – Prezes Zarządu', 'Do składania oświadczeń w imieniu spółki uprawniony jest każdy członek zarządu samodzielnie.', '49.41.Z - Transport drogowy towarów (przeważająca), 52.10.B - Magazynowanie i przechowywanie towarów', '14.03.2021'),
('0000912431', 'STARE MIASTO SECURITY SERVICES SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ', 'SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ', '7781920381', '391029341', 'POZNAŃ', 'ul. Wrocławska 12/4', '50 000,00 PLN', 'Marek Kamiński (PESEL: 88100504192) – Prezes Zarządu, Tomasz Nowak (PESEL: 91021408122) – Wiceprezes Zarządu', 'W przypadku zarządu wieloosobowego do składania oświadczeń wymagane jest współdziałanie dwóch członków zarządu.', '80.10.Z - Działalność ochroniarska (przeważająca), 80.20.Z - Działalność w zakresie systemów bezpieczeństwa', '02.09.2022');
