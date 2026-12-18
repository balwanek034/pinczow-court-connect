export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      aktualnosci: {
        Row: {
          created_at: string
          data: string
          id: string
          kategoria: string
          skrot: string
          tytul: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string
          id?: string
          kategoria?: string
          skrot: string
          tytul: string
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          kategoria?: string
          skrot?: string
          tytul?: string
        }
        Relationships: []
      }
      krs_podmioty: {
        Row: {
          adres: string
          created_at: string
          data_rejestracji: string
          forma_prawna: string
          id: string
          kapital: string
          krs: string
          miejscowosc: string
          nazwa: string
          nip: string
          pkd: string
          regon: string
          sposob_reprezentacji: string
          status: string
          zarzad: string
        }
        ComputedFields: never
        Insert: {
          adres: string
          created_at?: string
          data_rejestracji?: string
          forma_prawna: string
          id?: string
          kapital?: string
          krs?: string
          miejscowosc?: string
          nazwa: string
          nip: string
          pkd?: string
          regon: string
          sposob_reprezentacji?: string
          status?: string
          zarzad: string
        }
        Update: {
          adres?: string
          created_at?: string
          data_rejestracji?: string
          forma_prawna?: string
          id?: string
          kapital?: string
          krs?: string
          miejscowosc?: string
          nazwa?: string
          nip?: string
          pkd?: string
          regon?: string
          sposob_reprezentacji?: string
          status?: string
          zarzad?: string
        }
        Relationships: []
      }
      krs_wnioski: {
        Row: {
          adres: string
          created_at: string
          data_wplywu: string
          forma_prawna: string
          id: string
          kapital: string
          kontakt: string
          krs_nadany: string | null
          miejscowosc: string
          nazwa: string
          oplata_sadowa: string
          pesel_wnioskodawcy: string
          pkd: string
          sposob_reprezentacji: string
          status: string
          sygnatura: string
          uzasadnienie_decyzji: string | null
          wnioskodawca: string
          zarzad: string
        }
        ComputedFields: never
        Insert: {
          adres: string
          created_at?: string
          data_wplywu?: string
          forma_prawna: string
          id?: string
          kapital: string
          kontakt: string
          krs_nadany?: string | null
          miejscowosc: string
          nazwa: string
          oplata_sadowa?: string
          pesel_wnioskodawcy: string
          pkd: string
          sposob_reprezentacji: string
          status?: string
          sygnatura?: string
          uzasadnienie_decyzji?: string | null
          wnioskodawca: string
          zarzad: string
        }
        Update: {
          adres?: string
          created_at?: string
          data_wplywu?: string
          forma_prawna?: string
          id?: string
          kapital?: string
          kontakt?: string
          krs_nadany?: string | null
          miejscowosc?: string
          nazwa?: string
          oplata_sadowa?: string
          pesel_wnioskodawcy?: string
          pkd?: string
          sposob_reprezentacji?: string
          status?: string
          sygnatura?: string
          uzasadnienie_decyzji?: string | null
          wnioskodawca?: string
          zarzad?: string
        }
        Relationships: []
      }
      orzeczenia: {
        Row: {
          created_at: string
          data_orzeczenia: string
          id: string
          protokolant: string
          przedmiot: string
          rodzaj: string
          sedzia: string
          sentencja: string
          status_prawomocnosci: string
          strony: string
          sygnatura: string
          tryb: string
          uzasadnienie: string
          wydzial: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_orzeczenia: string
          id?: string
          protokolant?: string
          przedmiot: string
          rodzaj: string
          sedzia: string
          sentencja: string
          status_prawomocnosci?: string
          strony?: string
          sygnatura: string
          tryb?: string
          uzasadnienie?: string
          wydzial: string
        }
        Update: {
          created_at?: string
          data_orzeczenia?: string
          id?: string
          protokolant?: string
          przedmiot?: string
          rodzaj?: string
          sedzia?: string
          sentencja?: string
          status_prawomocnosci?: string
          strony?: string
          sygnatura?: string
          tryb?: string
          uzasadnienie?: string
          wydzial?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          stanowisko: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          full_name?: string
          id: string
          stanowisko?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          stanowisko?: string
        }
        Relationships: []
      }
      sedziowie: {
        Row: {
          created_at: string
          funkcja: string
          id: string
          imie_nazwisko: string
          kolejnosc: number
          rodzaj: string
          wydzial: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          funkcja?: string
          id?: string
          imie_nazwisko: string
          kolejnosc?: number
          rodzaj: string
          wydzial?: string
        }
        Update: {
          created_at?: string
          funkcja?: string
          id?: string
          imie_nazwisko?: string
          kolejnosc?: number
          rodzaj?: string
          wydzial?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wokanda: {
        Row: {
          created_at: string
          data: string
          godzina: string
          id: string
          przewodniczacy: string
          rodzaj_sprawy: string
          sala: string
          sygnatura: string
          wydzial: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          godzina: string
          id?: string
          przewodniczacy: string
          rodzaj_sprawy: string
          sala: string
          sygnatura: string
          wydzial: string
        }
        Update: {
          created_at?: string
          data?: string
          godzina?: string
          id?: string
          przewodniczacy?: string
          rodzaj_sprawy?: string
          sala?: string
          sygnatura?: string
          wydzial?: string
        }
        Relationships: []
      }
      zapytania: {
        Row: {
          created_at: string
          id: string
          imie_nazwisko: string
          kategoria: string
          kod_hash: string
          kontakt: string
          numer: string
          status: string
          sygnatura: string
          temat: string
          updated_at: string
          wydzial: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          imie_nazwisko: string
          kategoria: string
          kod_hash: string
          kontakt?: string
          numer?: string
          status?: string
          sygnatura?: string
          temat: string
          updated_at?: string
          wydzial?: string
        }
        Update: {
          created_at?: string
          id?: string
          imie_nazwisko?: string
          kategoria?: string
          kod_hash?: string
          kontakt?: string
          numer?: string
          status?: string
          sygnatura?: string
          temat?: string
          updated_at?: string
          wydzial?: string
        }
        Relationships: []
      }
      zapytania_wiadomosci: {
        Row: {
          autor: string
          autor_id: string | null
          autor_nazwa: string
          created_at: string
          id: string
          tresc: string
          zapytanie_id: string
        }
        ComputedFields: never
        Insert: {
          autor: string
          autor_id?: string | null
          autor_nazwa?: string
          created_at?: string
          id?: string
          tresc: string
          zapytanie_id: string
        }
        Update: {
          autor?: string
          autor_id?: string | null
          autor_nazwa?: string
          created_at?: string
          id?: string
          tresc?: string
          zapytanie_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zapytania_wiadomosci_zapytanie_id_fkey"
            columns: ["zapytanie_id"]
            isOneToOne: false
            referencedRelation: "zapytania"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      zatwierdz_wniosek_krs: { Args: { _wniosek_id: string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "pracownik"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "pracownik"],
    },
  },
} as const
