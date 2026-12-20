import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("Brak uprawnień administratora.");
}

export async function assertPracownik(supabase: SupabaseClient<Database>, userId: string) {
  const [pracownik, admin] = await Promise.all([
    supabase.rpc("has_role", { _user_id: userId, _role: "pracownik" }),
    supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
  ]);
  if (pracownik.error || admin.error || (!pracownik.data && !admin.data)) {
    throw new Error("Brak uprawnień pracownika sądu.");
  }
}
