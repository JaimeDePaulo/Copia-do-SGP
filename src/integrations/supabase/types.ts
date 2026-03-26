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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      agentes: {
        Row: {
          contacto: string | null
          created_at: string
          data_ingresso: string | null
          estado: Database["public"]["Enums"]["estado_agente"]
          id: string
          nife: string | null
          nome: string
          numero_bi: string
          patente: string
          turno: string | null
          unidade: string
          updated_at: string
        }
        Insert: {
          contacto?: string | null
          created_at?: string
          data_ingresso?: string | null
          estado?: Database["public"]["Enums"]["estado_agente"]
          id?: string
          nife?: string | null
          nome: string
          numero_bi: string
          patente: string
          turno?: string | null
          unidade: string
          updated_at?: string
        }
        Update: {
          contacto?: string | null
          created_at?: string
          data_ingresso?: string | null
          estado?: Database["public"]["Enums"]["estado_agente"]
          id?: string
          nife?: string | null
          nome?: string
          numero_bi?: string
          patente?: string
          turno?: string | null
          unidade?: string
          updated_at?: string
        }
        Relationships: []
      }
      armas: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["estado_arma"]
          id: string
          id_agente_atual: string | null
          marca: string
          modelo: string | null
          numero_serie: string
          tipo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_arma"]
          id?: string
          id_agente_atual?: string | null
          marca: string
          modelo?: string | null
          numero_serie: string
          tipo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_arma"]
          id?: string
          id_agente_atual?: string | null
          marca?: string
          modelo?: string | null
          numero_serie?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "armas_id_agente_atual_fkey"
            columns: ["id_agente_atual"]
            isOneToOne: false
            referencedRelation: "agentes"
            referencedColumns: ["id"]
          },
        ]
      }
      calendario_trabalho: {
        Row: {
          created_at: string
          data: string
          hora_fim: string
          hora_inicio: string
          id: string
          id_agente: string
          tipo_servico: Database["public"]["Enums"]["tipo_servico"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          data: string
          hora_fim: string
          hora_inicio: string
          id?: string
          id_agente: string
          tipo_servico: Database["public"]["Enums"]["tipo_servico"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: string
          hora_fim?: string
          hora_inicio?: string
          id?: string
          id_agente?: string
          tipo_servico?: Database["public"]["Enums"]["tipo_servico"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendario_trabalho_id_agente_fkey"
            columns: ["id_agente"]
            isOneToOne: false
            referencedRelation: "agentes"
            referencedColumns: ["id"]
          },
        ]
      }
      equipamentos: {
        Row: {
          created_at: string
          data_registo: string | null
          descricao: string
          estado: Database["public"]["Enums"]["estado_equipamento"]
          id: string
          localizacao: string | null
          tipo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_registo?: string | null
          descricao: string
          estado?: Database["public"]["Enums"]["estado_equipamento"]
          id?: string
          localizacao?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_registo?: string | null
          descricao?: string
          estado?: Database["public"]["Enums"]["estado_equipamento"]
          id?: string
          localizacao?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      ocorrencia_pessoas: {
        Row: {
          id: string
          id_ocorrencia: string
          id_pessoa: string
        }
        Insert: {
          id?: string
          id_ocorrencia: string
          id_pessoa: string
        }
        Update: {
          id?: string
          id_ocorrencia?: string
          id_pessoa?: string
        }
        Relationships: [
          {
            foreignKeyName: "ocorrencia_pessoas_id_ocorrencia_fkey"
            columns: ["id_ocorrencia"]
            isOneToOne: false
            referencedRelation: "ocorrencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencia_pessoas_id_pessoa_fkey"
            columns: ["id_pessoa"]
            isOneToOne: false
            referencedRelation: "pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      ocorrencias: {
        Row: {
          codigo: string
          created_at: string
          data: string
          descricao: string | null
          estado: Database["public"]["Enums"]["estado_ocorrencia"]
          id: string
          id_agente: string | null
          local: string | null
          tipo: string
          updated_at: string
        }
        Insert: {
          codigo: string
          created_at?: string
          data?: string
          descricao?: string | null
          estado?: Database["public"]["Enums"]["estado_ocorrencia"]
          id?: string
          id_agente?: string | null
          local?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          codigo?: string
          created_at?: string
          data?: string
          descricao?: string | null
          estado?: Database["public"]["Enums"]["estado_ocorrencia"]
          id?: string
          id_agente?: string | null
          local?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ocorrencias_id_agente_fkey"
            columns: ["id_agente"]
            isOneToOne: false
            referencedRelation: "agentes"
            referencedColumns: ["id"]
          },
        ]
      }
      pessoas: {
        Row: {
          contacto: string | null
          created_at: string
          endereco: string | null
          id: string
          nome: string
          numero_bi: string | null
          tipo: Database["public"]["Enums"]["tipo_pessoa"]
          updated_at: string
        }
        Insert: {
          contacto?: string | null
          created_at?: string
          endereco?: string | null
          id?: string
          nome: string
          numero_bi?: string | null
          tipo: Database["public"]["Enums"]["tipo_pessoa"]
          updated_at?: string
        }
        Update: {
          contacto?: string | null
          created_at?: string
          endereco?: string | null
          id?: string
          nome?: string
          numero_bi?: string | null
          tipo?: Database["public"]["Enums"]["tipo_pessoa"]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          nome: string
          numero_mecanografico: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id: string
          nome?: string
          numero_mecanografico?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          numero_mecanografico?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      viaturas: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["estado_viatura"]
          id: string
          marca: string
          matricula: string
          modelo: string
          numero_chassi: string | null
          unidade_atribuida: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_viatura"]
          id?: string
          marca: string
          matricula: string
          modelo: string
          numero_chassi?: string | null
          unidade_atribuida?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_viatura"]
          id?: string
          marca?: string
          matricula?: string
          modelo?: string
          numero_chassi?: string | null
          unidade_atribuida?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "comando_provincial" | "chefe_esquadra" | "operador"
      estado_agente: "Ativo" | "Inativo" | "Suspenso" | "Licença" | "Reformado"
      estado_arma: "Atribuída" | "Armazém" | "Manutenção" | "Abatida"
      estado_equipamento: "Disponível" | "Atribuído" | "Manutenção" | "Abatido"
      estado_ocorrencia: "Aberta" | "Em Investigação" | "Encerrada"
      estado_viatura: "Operacional" | "Manutenção" | "Inoperacional" | "Abatida"
      tipo_pessoa: "Vítima" | "Suspeito" | "Testemunha"
      tipo_servico: "Patrulha" | "Trânsito" | "Ronda" | "Administrativo"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "comando_provincial", "chefe_esquadra", "operador"],
      estado_agente: ["Ativo", "Inativo", "Suspenso", "Licença", "Reformado"],
      estado_arma: ["Atribuída", "Armazém", "Manutenção", "Abatida"],
      estado_equipamento: ["Disponível", "Atribuído", "Manutenção", "Abatido"],
      estado_ocorrencia: ["Aberta", "Em Investigação", "Encerrada"],
      estado_viatura: ["Operacional", "Manutenção", "Inoperacional", "Abatida"],
      tipo_pessoa: ["Vítima", "Suspeito", "Testemunha"],
      tipo_servico: ["Patrulha", "Trânsito", "Ronda", "Administrativo"],
    },
  },
} as const
