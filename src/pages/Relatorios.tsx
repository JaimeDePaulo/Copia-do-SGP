import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown, BarChart3, PieChart, TrendingUp, Loader2, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RPieChart, Pie, Cell } from "recharts";
import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { pt } from "date-fns/locale";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const COLORS = [
  "hsl(210, 100%, 20%)", "hsl(205, 85%, 45%)", "hsl(200, 70%, 55%)",
  "hsl(195, 60%, 65%)", "hsl(190, 50%, 75%)", "hsl(185, 40%, 80%)",
];

interface Ocorrencia {
  id: string; tipo: string; estado: string; data: string; local: string | null;
}

interface Agente {
  id: string; nome: string; unidade: string; estado: string;
}

const Relatorios = () => {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [agentes, setAgentes] = useState<Agente[]>([]);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState("6");

  useEffect(() => {
    const fetchData = async () => {
      const [ocRes, agRes] = await Promise.all([
        supabase.from("ocorrencias").select("id, tipo, estado, data, local"),
        supabase.from("agentes").select("id, nome, unidade, estado"),
      ]);
      if (ocRes.data) setOcorrencias(ocRes.data);
      if (agRes.data) setAgentes(agRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredOcorrencias = useMemo(() => {
    const cutoff = subMonths(new Date(), parseInt(periodo));
    return ocorrencias.filter(o => new Date(o.data) >= cutoff);
  }, [ocorrencias, periodo]);

  const ocorrenciasPorTipo = useMemo(() => {
    const map: Record<string, number> = {};
    filteredOcorrencias.forEach(o => { map[o.tipo] = (map[o.tipo] || 0) + 1; });
    return Object.entries(map).map(([tipo, total]) => ({ tipo, total })).sort((a, b) => b.total - a.total);
  }, [filteredOcorrencias]);

  const ocorrenciasPorEstado = useMemo(() => {
    const map: Record<string, number> = {};
    filteredOcorrencias.forEach(o => { map[o.estado] = (map[o.estado] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredOcorrencias]);

  const tendenciaMensal = useMemo(() => {
    const months: { mes: string; valor: number }[] = [];
    const n = parseInt(periodo);
    for (let i = n - 1; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      const start = startOfMonth(d);
      const end = endOfMonth(d);
      const count = ocorrencias.filter(o => {
        const od = new Date(o.data);
        return od >= start && od <= end;
      }).length;
      months.push({ mes: format(d, "MMM yy", { locale: pt }), valor: count });
    }
    return months;
  }, [ocorrencias, periodo]);

  const agentesPorUnidade = useMemo(() => {
    const map: Record<string, number> = {};
    agentes.forEach(a => { map[a.unidade] = (map[a.unidade] || 0) + 1; });
    return Object.entries(map).map(([unidade, total]) => ({ unidade, total })).sort((a, b) => b.total - a.total);
  }, [agentes]);

  const taxaResolucao = useMemo(() => {
    if (filteredOcorrencias.length === 0) return 0;
    const encerradas = filteredOcorrencias.filter(o => o.estado === "Encerrada").length;
    return Math.round((encerradas / filteredOcorrencias.length) * 100);
  }, [filteredOcorrencias]);

  const exportCSV = (data: Record<string, unknown>[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(","), ...data.map(row => headers.map(h => `"${row[h] ?? ""}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
  };

  const exportPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 print:space-y-4">
        <div className="flex items-center justify-between print:hidden">
          <div>
            <h1 className="text-2xl font-display font-bold">Relatórios</h1>
            <p className="text-sm text-muted-foreground">Estatísticas e relatórios operacionais</p>
          </div>
          <div className="flex gap-2 items-center">
            <Select value={periodo} onValueChange={setPeriodo}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Último mês</SelectItem>
                <SelectItem value="3">Últimos 3 meses</SelectItem>
                <SelectItem value="6">Últimos 6 meses</SelectItem>
                <SelectItem value="12">Último ano</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2" onClick={exportPDF}><FileDown className="h-4 w-4" />Exportar PDF</Button>
            <Button variant="outline" className="gap-2" onClick={() => exportCSV(
              filteredOcorrencias.map(o => ({ Tipo: o.tipo, Estado: o.estado, Data: o.data, Local: o.local || "" })),
              "relatorio_ocorrencias"
            )}><FileDown className="h-4 w-4" />Exportar Excel</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10"><BarChart3 className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-2xl font-display font-bold">{filteredOcorrencias.length}</p>
                <p className="text-xs text-muted-foreground">Total Ocorrências</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-success/10"><PieChart className="h-5 w-5 text-success" /></div>
              <div>
                <p className="text-2xl font-display font-bold">{taxaResolucao}%</p>
                <p className="text-xs text-muted-foreground">Taxa de Resolução</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-accent/10"><Users className="h-5 w-5 text-accent-foreground" /></div>
              <div>
                <p className="text-2xl font-display font-bold">{agentes.filter(a => a.estado === "Ativo").length}</p>
                <p className="text-xs text-muted-foreground">Agentes Ativos</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-warning/10"><TrendingUp className="h-5 w-5 text-warning" /></div>
              <div>
                <p className="text-2xl font-display font-bold">{ocorrenciasPorTipo[0]?.tipo || "-"}</p>
                <p className="text-xs text-muted-foreground">Tipo Mais Frequente</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display font-semibold">Ocorrências por Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              {ocorrenciasPorTipo.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground text-sm">Sem dados para o período selecionado</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={ocorrenciasPorTipo} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis dataKey="tipo" type="category" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={100} />
                    <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display font-semibold">Tendência Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={tendenciaMensal}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                  <Line type="monotone" dataKey="valor" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display font-semibold">Efetivos por Unidade</CardTitle>
            </CardHeader>
            <CardContent>
              {agentesPorUnidade.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground text-sm">Sem dados de agentes</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={agentesPorUnidade}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="unidade" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display font-semibold">Ocorrências por Estado</CardTitle>
            </CardHeader>
            <CardContent>
              {ocorrenciasPorEstado.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground text-sm">Sem dados</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <RPieChart>
                    <Pie data={ocorrenciasPorEstado} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                      {ocorrenciasPorEstado.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                  </RPieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default Relatorios;
