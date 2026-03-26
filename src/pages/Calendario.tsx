import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

interface CalendarioEntry {
  id: string;
  data: string;
  tipo_servico: string;
  hora_inicio: string;
  hora_fim: string;
  agentes: { nome: string } | null;
}

const diasSemana = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const servicoBadge = (servico: string) => {
  switch (servico) {
    case "Patrulha": return <Badge className="bg-primary text-primary-foreground text-[10px]">Patrulha</Badge>;
    case "Trânsito": return <Badge className="bg-warning text-warning-foreground text-[10px]">Trânsito</Badge>;
    case "Ronda": return <Badge className="bg-accent text-accent-foreground text-[10px]">Ronda</Badge>;
    case "Administrativo": return <Badge variant="secondary" className="text-[10px]">Administrativo</Badge>;
    default: return <Badge variant="secondary" className="text-[10px]">{servico}</Badge>;
  }
};

const Calendario = () => {
  const [escalas, setEscalas] = useState<CalendarioEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const hoje = new Date();

  useEffect(() => {
    const fetch = async () => {
      const todayStr = format(hoje, "yyyy-MM-dd");
      const { data } = await supabase
        .from("calendario_trabalho")
        .select("id, data, tipo_servico, hora_inicio, hora_fim, agentes:id_agente(nome)")
        .eq("data", todayStr)
        .order("hora_inicio");
      if (data) setEscalas(data as unknown as CalendarioEntry[]);
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Calendário de Trabalho</h1>
          <p className="text-sm text-muted-foreground">Escalas e turnos dos agentes</p>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {diasSemana.map((dia, i) => {
            const dayDate = new Date(hoje);
            const currentDay = hoje.getDay();
            const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
            dayDate.setDate(hoje.getDate() + mondayOffset + i);
            const isToday = dayDate.toDateString() === hoje.toDateString();
            return (
              <Card key={dia} className={`border-0 shadow-sm ${isToday ? "ring-2 ring-accent" : ""}`}>
                <CardContent className="p-3 text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{dia}</p>
                  <p className="text-lg font-display font-bold mt-1">{dayDate.getDate()}</p>
                  <p className="text-[10px] text-muted-foreground">{format(dayDate, "MMM yyyy", { locale: pt })}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-display font-semibold">
              Escalas de Hoje — {format(hoje, "dd 'de' MMMM, yyyy", { locale: pt })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : escalas.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">Nenhuma escala registada para hoje.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      {["Agente", "Tipo de Serviço", "Horário", ""].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {escalas.map((e) => (
                      <tr key={e.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-2.5 px-3 font-medium">{e.agentes?.nome || "-"}</td>
                        <td className="py-2.5 px-3">{servicoBadge(e.tipo_servico)}</td>
                        <td className="py-2.5 px-3 font-mono text-xs">{e.hora_inicio} - {e.hora_fim}</td>
                        <td></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Calendario;
