import { AppLayout } from "@/components/AppLayout";
import { StatsCard } from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FileText, Shield, Car, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

const pieColors = [
  "hsl(210, 100%, 20%)",
  "hsl(205, 85%, 45%)",
  "hsl(43, 90%, 55%)",
  "hsl(210, 20%, 70%)",
];

const estadoBadge = (estado: string) => {
  switch (estado) {
    case "Aberta": return <Badge variant="destructive" className="text-[10px]">Aberta</Badge>;
    case "Em Investigação": return <Badge className="bg-warning text-warning-foreground text-[10px]">Investigação</Badge>;
    case "Encerrada": return <Badge className="bg-success text-success-foreground text-[10px]">Encerrada</Badge>;
    default: return <Badge variant="secondary" className="text-[10px]">{estado}</Badge>;
  }
};

const Dashboard = () => {
  const [stats, setStats] = useState({ agentes: 0, ocorrencias: 0, armas: 0, viaturas: 0 });
  const [recentOcorrencias, setRecentOcorrencias] = useState<any[]>([]);
  const [pieData, setPieData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      const [agRes, ocRes, arRes, vtRes, recentRes] = await Promise.all([
        supabase.from("agentes").select("id", { count: "exact", head: true }).eq("estado", "Ativo"),
        supabase.from("ocorrencias").select("id", { count: "exact", head: true }).eq("estado", "Aberta"),
        supabase.from("armas").select("id", { count: "exact", head: true }).eq("estado", "Atribuída"),
        supabase.from("viaturas").select("id", { count: "exact", head: true }).eq("estado", "Operacional"),
        supabase.from("ocorrencias").select("id, codigo, tipo, local, estado, data").order("data", { ascending: false }).limit(5),
      ]);

      setStats({
        agentes: agRes.count || 0,
        ocorrencias: ocRes.count || 0,
        armas: arRes.count || 0,
        viaturas: vtRes.count || 0,
      });

      if (recentRes.data) setRecentOcorrencias(recentRes.data);

      // Pie data from all ocorrencias by tipo
      const { data: allOc } = await supabase.from("ocorrencias").select("tipo");
      if (allOc && allOc.length > 0) {
        const counts: Record<string, number> = {};
        allOc.forEach((o) => { counts[o.tipo] = (counts[o.tipo] || 0) + 1; });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
        setPieData(sorted.map(([name, value], i) => ({ name, value, color: pieColors[i % pieColors.length] })));
      }

      setLoading(false);
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Visão geral do sistema operacional</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Agentes Ativos" value={stats.agentes.toString()} icon={Users} variant="primary" />
          <StatsCard title="Ocorrências Abertas" value={stats.ocorrencias.toString()} icon={FileText} />
          <StatsCard title="Armas Atribuídas" value={stats.armas.toString()} icon={Shield} />
          <StatsCard title="Viaturas Operacionais" value={stats.viaturas.toString()} icon={Car} />
        </div>

        {pieData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display font-semibold">Últimas Ocorrências</CardTitle>
              </CardHeader>
              <CardContent>
                {recentOcorrencias.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem ocorrências registadas.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ref.</th>
                          <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Tipo</th>
                          <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Local</th>
                          <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Estado</th>
                          <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Data</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOcorrencias.map((oc) => (
                          <tr key={oc.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors cursor-pointer">
                            <td className="py-2.5 px-3 font-medium text-primary">{oc.codigo}</td>
                            <td className="py-2.5 px-3">{oc.tipo}</td>
                            <td className="py-2.5 px-3 text-muted-foreground">{oc.local || "-"}</td>
                            <td className="py-2.5 px-3">{estadoBadge(oc.estado)}</td>
                            <td className="py-2.5 px-3 text-muted-foreground">{format(new Date(oc.data), "dd/MM/yyyy")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display font-semibold">Ocorrências por Tipo</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 mt-2">
                  {pieData.map((item) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-[11px] text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Dashboard;
