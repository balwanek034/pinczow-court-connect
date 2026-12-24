import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CourtDialog } from "@/components/court/CourtDialog";

afterEach(cleanup);

describe("Court decision window", () => {
  it("does not execute a decision until the user confirms it", () => {
    const confirm = vi.fn();
    const cancel = vi.fn();
    render(<CourtDialog title="Wykreślenie podmiotu z KRS" onClose={cancel}>
      <button onClick={cancel}>Anuluj</button>
      <button onClick={confirm}>Wykreśl podmiot</button>
    </CourtDialog>);
    expect(confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Anuluj" }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Wykreśl podmiot" }));
    expect(confirm).toHaveBeenCalledOnce();
  });

  it("allows Escape to cancel before a decision is being saved", () => {
    const close = vi.fn();
    render(<CourtDialog title="Zwrot wniosku KRS" onClose={close}><button>Anuluj</button></CourtDialog>);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(close).toHaveBeenCalledOnce();
  });

  it("keeps a pending decision open when Escape is pressed", () => {
    const close = vi.fn();
    render(<CourtDialog title="Zmiana hasła" onClose={close} busy><button disabled>Zapisuję…</button></CourtDialog>);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
  });
});