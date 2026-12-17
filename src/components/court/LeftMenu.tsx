import { Link } from "@tanstack/react-router";

type Item = {
  label: string;
  to?:
    | "/"
    | "/aktualnosci"
    | "/wydzialy"
    | "/wokanda"
    | "/kontakt"
    | "/godziny-urzedowania"
    | "/sedziowie"
    | "/sprawdz-zapytanie"
    | "/logowanie"
    | "/struktura-organizacyjna"
    | "/orzecznictwo";
  href?: string;
};

const GROUPS: { title: string; bg: string; items: Item[] }[] = [
  {
    title: "Ogłoszenia",
    bg: "bg-menu-1",
    items: [{ label: "Aktualności", to: "/aktualnosci" }],
  },
  {
    title: "Działalność sądu",
    bg: "bg-menu-2",
    items: [
      { label: "Godziny urzędowania", to: "/godziny-urzedowania" },
      { label: "Kontakt", to: "/kontakt" },
      { label: "Struktura organizacyjna", to: "/struktura-organizacyjna" },
      { label: "Wydziały", to: "/wydzialy" },
      { label: "Wokanda", to: "/wokanda" },
    ],
  },
  {
    title: "Obsługa interesanta",
    bg: "bg-menu-3",
    items: [
      { label: "Logowanie pracowników", to: "/logowanie" },
      { label: "Sędziowie i asesorzy", to: "/sedziowie" },
      { label: "Sprawdź odpowiedź sądu", to: "/sprawdz-zapytanie" },
      { label: "Krajowy Rejestr Sądowy", href: "https://wyszukiwarka-krs.ms.gov.pl/" },
      { label: "Orzecznictwo", to: "/orzecznictwo" },
      { label: "Krajowy Rejestr Karny", href: "" },
    ],
  },
];

const ITEM_CLASS =
  "flex items-center gap-3 border-t border-menu-foreground/15 px-4 py-2.5 text-[13px] text-menu-foreground hover:bg-menu-foreground/10";

export function LeftMenuLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Menu" className="space-y-2.5">
      {GROUPS.map((g) => (
        <div key={g.title} className={`${g.bg} border border-menu-foreground/0`}>
          <div className="px-4 py-3 font-serif text-base text-menu-foreground">{g.title}</div>
          <ul>
            {g.items.map((i) => (
              <li key={i.label}>
                {i.to ? (
                  <Link to={i.to} onClick={onNavigate} className={ITEM_CLASS}>
                    <span aria-hidden>›</span>
                    {i.label}
                  </Link>
                ) : (
                  <a href={i.href} target="_blank" rel="noreferrer" className={ITEM_CLASS}>
                    <span aria-hidden>›</span>
                    {i.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function LeftMenu() {
  return (
    <aside className="hidden lg:block">
      <LeftMenuLinks />
    </aside>
  );
}
