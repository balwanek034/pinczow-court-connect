import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { Database } from "@/integrations/supabase/types";
import { assertAdmin, assertPracownik } from "@/lib/sad-auth.server";

type Rola = "admin" | "pracownik";

function klientZRolami(role: Partial<Record<Rola, boolean>>, blad?: string) {
  return {
    rpc: async (_funkcja: string, argumenty: { _user_id: string; _role: Rola }) => ({
      data: blad ? null : (role[argumenty._role] ?? false),
      error: blad ? { message: blad } : null,
    }),
  } as unknown as SupabaseClient<Database>;
}

describe("uprawnienia administratora", () => {
  it("zezwala administratorowi na operacje zastrzeżone", async () => {
    await expect(assertAdmin(klientZRolami({ admin: true }), "admin-id")).resolves.toBeUndefined();
  });

  it("odmawia pracownikowi bez roli administratora", async () => {
    await expect(assertAdmin(klientZRolami({ pracownik: true }), "pracownik-id")).rejects.toThrow(
      "Brak uprawnień administratora.",
    );
  });

  it("odmawia, gdy nie można zweryfikować roli", async () => {
    await expect(assertAdmin(klientZRolami({ admin: true }, "błąd bazy"), "admin-id")).rejects.toThrow(
      "Brak uprawnień administratora.",
    );
  });
});

describe("uprawnienia pracownika", () => {
  it("zezwala pracownikowi na zwykłe operacje", async () => {
    await expect(assertPracownik(klientZRolami({ pracownik: true }), "pracownik-id")).resolves.toBeUndefined();
  });

  it("traktuje administratora jako uprawnionego pracownika", async () => {
    await expect(assertPracownik(klientZRolami({ admin: true }), "admin-id")).resolves.toBeUndefined();
  });

  it("odmawia użytkownikowi bez roli", async () => {
    await expect(assertPracownik(klientZRolami({}), "uzytkownik-id")).rejects.toThrow(
      "Brak uprawnień pracownika sądu.",
    );
  });
});
