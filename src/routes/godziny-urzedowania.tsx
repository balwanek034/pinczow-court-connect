import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/court/PageShell";
import { GODZINY, SAD, WYDZIALY } from "@/data/sad";

export const Route = createFileRoute("/godziny-urzedowania")({
  head: () => ({
    meta: [
      { title: "Godziny urzędowania i telefony – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu" },
      { name: "description", content: "Adres, telefony, godziny urzędowania i informacja telefoniczna Sądu Rejonowego Poznań – Stare Miasto w Poznaniu." },
      { property: "og:title", content: "Godziny urzędowania – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu" },
      { property: "og:description", content: "Adres, telefony i godziny urzędowania Sądu Rejonowego Poznań – Stare Miasto w Poznaniu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GodzinyUrzedowania,
});

const DODATKOWE = [
  ["Wydział Ksiąg Wieczystych – informacja", ""],
  ["Wykonywanie orzeczeń karnych", ""],
  ["Zamawianie akt do czytelni", ""],
  ["Zespół Kuratorskiej Służby Sądowej – sprawy rodzinne", ""],
  ["Zespół Kuratorskiej Służby Sądowej – sprawy karne", ""],
];

function GodzinyUrzedowania() {
  return (
    <PageShell crumbs={["Godziny urzędowania"]} title="Godziny urzędowania i dane teleadresowe">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="text-sm leading-relaxed">
          <h2 className="mb-2 font-bold text-primary">{SAD.nazwa}</h2>
          <p>{SAD.adres}</p>
          <p>{SAD.kod}</p>
          <p className="mt-2 text-muted-foreground">II Wydział Cywilny: {SAD.adresCywilnyII}, 61-693 Poznań</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted-foreground">Tel. centrala:</dt>
            <dd className="font-bold">{SAD.centrala}</dd>
            <dt className="text-muted-foreground">Punkt Informacyjny:</dt>
            <dd>{SAD.informacja}</dd>
            <dt className="text-muted-foreground">Faks (Oddz. Adm.):</dt>
            <dd>{SAD.faksAdm}</dd>
            <dt className="text-muted-foreground">Faks (Wydz. Karny):</dt>
            <dd>{SAD.faksKarny}</dd>
            <dt className="text-muted-foreground">E-mail:</dt>
            <dd>
              <a className="gov-link" href={`mailto:${SAD.email}`}>{SAD.email}</a>
            </dd>
            <dt className="text-muted-foreground">NIP / REGON:</dt>
            <dd>{SAD.nip} / {SAD.regon}</dd>
          </dl>
        </div>
        <div className="min-h-[240px] border border-border">
          <iframe
            title="Mapa – Sąd Rejonowy Poznań – Stare Miasto w Poznaniu"
            className="h-full min-h-[240px] w-full"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=16.915%2C52.402%2C16.940%2C52.416&layer=mapnik&marker=52.4092%2C16.9274"
          />
        </div>
      </div>

      <h3 className="mt-8 mb-3 font-bold text-primary">Godziny urzędowania</h3>
      <table className="w-full border border-border text-sm">
        <thead>
          <tr className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <th className="px-3 py-2">Dzień</th>
            <th className="px-3 py-2">Godziny urzędowania</th>
            <th className="px-3 py-2">Przyjmowanie interesantów</th>
          </tr>
        </thead>
        <tbody>
          {GODZINY.map((g) => (
            <tr key={g.dzien} className="border-t border-border">
              <td className="px-3 py-2 font-bold">{g.dzien}</td>
              <td className="px-3 py-2">{g.urzedowanie}</td>
              <td className="px-3 py-2">{g.interesanci}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mt-8 mb-3 font-bold text-primary">Telefony do wydziałów i komórek</h3>
      <table className="w-full border border-border text-sm">
        <tbody>
          {WYDZIALY.map((w) => (
            <tr key={w.id} className="border-t border-border first:border-t-0">
              <td className="px-3 py-2">{w.numer} {w.nazwa} – sekretariat</td>
              <td className="whitespace-nowrap px-3 py-2 font-bold">{w.tel}</td>
            </tr>
          ))}
          {DODATKOWE.map(([k, v]) => (
            <tr key={k} className="border-t border-border">
              <td className="px-3 py-2">{k}</td>
              <td className="whitespace-nowrap px-3 py-2 font-bold">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 border-l-4 border-primary bg-muted p-4 text-sm leading-relaxed">
        Informacji telefonicznych udziela Biuro Obsługi Interesantów Sądu pod numerem {SAD.centrala}. Biuro nie udziela porad prawnych.
      </div>
    </PageShell>
  );
}
