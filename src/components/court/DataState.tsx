import { useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { PageShell } from "@/components/court/PageShell";

export function BladDanych({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const komunikat = error instanceof Error ? error.message : "Nie udało się wczytać danych.";

  return (
    <PageShell crumbs={["Błąd wczytywania"]} title="Nie udało się wczytać danych">
      <p className="mb-4 text-sm text-muted-foreground">{komunikat}</p>
      <button
        type="button"
        onClick={() => void router.invalidate().then(() => reset())}
        className="bg-primary px-4 py-2 text-xs font-bold uppercase text-primary-foreground"
      >
        Spróbuj ponownie
      </button>
    </PageShell>
  );
}

export function NieZnalezionoDanych() {
  return (
    <PageShell crumbs={["Nie znaleziono"]} title="Nie znaleziono strony">
      <p className="text-sm text-muted-foreground">Wybrana strona lub wpis nie istnieje.</p>
    </PageShell>
  );
}
