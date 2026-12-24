import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Shared court window: keyboard focus stays inside; pending decisions cannot be dismissed. */
export function CourtDialog({ title, onClose, busy = false, children }: {
  title: string;
  onClose: () => void;
  busy?: boolean;
  children: ReactNode;
}) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent
        className="block max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-none border-t-4 border-t-primary bg-surface p-6 shadow-2xl sm:rounded-none [&>button]:hidden"
        aria-busy={busy}
        onEscapeKeyDown={(event) => { if (busy) event.preventDefault(); }}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">Potwierdź decyzję albo wybierz Anuluj, aby wrócić bez zapisywania zmian.</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}