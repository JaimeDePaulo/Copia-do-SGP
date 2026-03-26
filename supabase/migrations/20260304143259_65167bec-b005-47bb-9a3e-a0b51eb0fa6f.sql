
-- Create enum types
CREATE TYPE public.estado_agente AS ENUM ('Ativo', 'Inativo', 'Suspenso', 'Licença', 'Reformado');
CREATE TYPE public.tipo_servico AS ENUM ('Patrulha', 'Trânsito', 'Ronda', 'Administrativo');
CREATE TYPE public.estado_ocorrencia AS ENUM ('Aberta', 'Em Investigação', 'Encerrada');
CREATE TYPE public.tipo_pessoa AS ENUM ('Vítima', 'Suspeito', 'Testemunha');
CREATE TYPE public.estado_arma AS ENUM ('Atribuída', 'Armazém', 'Manutenção', 'Abatida');
CREATE TYPE public.estado_viatura AS ENUM ('Operacional', 'Manutenção', 'Inoperacional', 'Abatida');
CREATE TYPE public.estado_equipamento AS ENUM ('Disponível', 'Atribuído', 'Manutenção', 'Abatido');

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Tabela: Agentes
CREATE TABLE public.agentes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  nife TEXT,
  numero_bi TEXT NOT NULL,
  patente TEXT NOT NULL,
  unidade TEXT NOT NULL,
  turno TEXT,
  estado estado_agente NOT NULL DEFAULT 'Ativo',
  data_ingresso DATE,
  contacto TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.agentes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read agentes" ON public.agentes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert agentes" ON public.agentes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update agentes" ON public.agentes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete agentes" ON public.agentes FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_agentes_updated_at BEFORE UPDATE ON public.agentes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela: Ocorrências
CREATE TABLE public.ocorrencias (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  data TIMESTAMPTZ NOT NULL DEFAULT now(),
  tipo TEXT NOT NULL,
  descricao TEXT,
  local TEXT,
  estado estado_ocorrencia NOT NULL DEFAULT 'Aberta',
  id_agente UUID REFERENCES public.agentes(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ocorrencias ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read ocorrencias" ON public.ocorrencias FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert ocorrencias" ON public.ocorrencias FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update ocorrencias" ON public.ocorrencias FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete ocorrencias" ON public.ocorrencias FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_ocorrencias_updated_at BEFORE UPDATE ON public.ocorrencias FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela: Pessoas
CREATE TABLE public.pessoas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  numero_bi TEXT,
  endereco TEXT,
  contacto TEXT,
  tipo tipo_pessoa NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.pessoas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read pessoas" ON public.pessoas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert pessoas" ON public.pessoas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update pessoas" ON public.pessoas FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete pessoas" ON public.pessoas FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_pessoas_updated_at BEFORE UPDATE ON public.pessoas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela: Ocorrencia_Pessoas (relação N:N)
CREATE TABLE public.ocorrencia_pessoas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  id_ocorrencia UUID NOT NULL REFERENCES public.ocorrencias(id) ON DELETE CASCADE,
  id_pessoa UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  UNIQUE(id_ocorrencia, id_pessoa)
);
ALTER TABLE public.ocorrencia_pessoas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read ocorrencia_pessoas" ON public.ocorrencia_pessoas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert ocorrencia_pessoas" ON public.ocorrencia_pessoas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated delete ocorrencia_pessoas" ON public.ocorrencia_pessoas FOR DELETE TO authenticated USING (true);

-- Tabela: Armas
CREATE TABLE public.armas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL,
  marca TEXT NOT NULL,
  modelo TEXT,
  numero_serie TEXT NOT NULL UNIQUE,
  estado estado_arma NOT NULL DEFAULT 'Armazém',
  id_agente_atual UUID REFERENCES public.agentes(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.armas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read armas" ON public.armas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert armas" ON public.armas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update armas" ON public.armas FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete armas" ON public.armas FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_armas_updated_at BEFORE UPDATE ON public.armas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela: Viaturas
CREATE TABLE public.viaturas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  matricula TEXT NOT NULL UNIQUE,
  numero_chassi TEXT,
  estado estado_viatura NOT NULL DEFAULT 'Operacional',
  unidade_atribuida TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.viaturas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read viaturas" ON public.viaturas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert viaturas" ON public.viaturas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update viaturas" ON public.viaturas FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete viaturas" ON public.viaturas FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_viaturas_updated_at BEFORE UPDATE ON public.viaturas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela: Equipamentos
CREATE TABLE public.equipamentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  descricao TEXT NOT NULL,
  tipo TEXT NOT NULL,
  estado estado_equipamento NOT NULL DEFAULT 'Disponível',
  localizacao TEXT,
  data_registo DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.equipamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read equipamentos" ON public.equipamentos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert equipamentos" ON public.equipamentos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update equipamentos" ON public.equipamentos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete equipamentos" ON public.equipamentos FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_equipamentos_updated_at BEFORE UPDATE ON public.equipamentos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela: Calendário de Trabalho
CREATE TABLE public.calendario_trabalho (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  id_agente UUID NOT NULL REFERENCES public.agentes(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  tipo_servico tipo_servico NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fim TIME NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.calendario_trabalho ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read calendario" ON public.calendario_trabalho FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated insert calendario" ON public.calendario_trabalho FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated update calendario" ON public.calendario_trabalho FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Allow authenticated delete calendario" ON public.calendario_trabalho FOR DELETE TO authenticated USING (true);
CREATE TRIGGER update_calendario_updated_at BEFORE UPDATE ON public.calendario_trabalho FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX idx_agentes_unidade ON public.agentes(unidade);
CREATE INDEX idx_agentes_estado ON public.agentes(estado);
CREATE INDEX idx_ocorrencias_estado ON public.ocorrencias(estado);
CREATE INDEX idx_ocorrencias_data ON public.ocorrencias(data);
CREATE INDEX idx_ocorrencias_agente ON public.ocorrencias(id_agente);
CREATE INDEX idx_armas_estado ON public.armas(estado);
CREATE INDEX idx_armas_agente ON public.armas(id_agente_atual);
CREATE INDEX idx_viaturas_estado ON public.viaturas(estado);
CREATE INDEX idx_equipamentos_estado ON public.equipamentos(estado);
CREATE INDEX idx_calendario_agente ON public.calendario_trabalho(id_agente);
CREATE INDEX idx_calendario_data ON public.calendario_trabalho(data);
