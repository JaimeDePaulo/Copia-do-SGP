import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Trash2, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";

const estadoBadge = (estado: string) => {
  switch (estado) {
    case "Ativo": return <Badge className="bg-success text-success-foreground text-[10px]">Ativo</Badge>;
    case "Licença": return <Badge className="bg-warning text-warning-foreground text-[10px]">Licença</Badge>;
    case "Inativo": return <Badge variant="secondary" className="text-[10px]">Inativo</Badge>;
    case "Suspenso": return <Badge variant="destructive" className="text-[10px]">Suspenso</Badge>;
    case "Reformado": return <Badge variant="secondary" className="text-[10px]">Reformado</Badge>;
    default: return <Badge variant="secondary" className="text-[10px]">{estado}</Badge>;
  }
};

const Agentes = () => {
  const [search, setSearch] = useState("");
  const [agentes, setAgentes] = useState<Tables<"agentes">[]>([]);
  const [loading, setLoading] = useState(true);
  const { canCreate, canDelete } = usePermissions();

  const fetchAgentes = async () => {
    const { data } = await supabase.from("agentes").select("*").order("nome");
    if (data) setAgentes(data);
    setLoading(false);
  };

  useEffect(() => { fetchAgentes(); }, []);

  const handleDelete = async (id: string) => {
    if (!canDelete) return;
    const { error } = await supabase.from("agentes").delete().eq("id", id);
    if (error) { toast.error("Erro ao eliminar agente"); return; }
    toast.success("Agente eliminado");
    setAgentes(prev => prev.filter(a => a.id !== id));
  };

  const filtered = agentes.filter(a =>
    a.nome.toLowerCase().includes(search.toLowerCase()) ||
    (a.nife || "").includes(search) ||
    a.unidade.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Gestão de Agentes</h1>
            <p className="text-sm text-muted-foreground">{agentes.length} agentes registados no sistema</p>
          </div>
          {canCreate && <Button className="gap-2"><Plus className="h-4 w-4" />Novo Agente</Button>}
        </div>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-muted rounded-md px-3 py-1.5 flex-1 max-w-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input placeholder="Pesquisar por nome, NIFE ou unidade..." className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Button variant="outline" size="sm" className="gap-2"><Filter className="h-3.5 w-3.5" />Filtros</Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">{search ? "Nenhum agente encontrado para a pesquisa." : "Nenhum agente registado."}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Nome</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">NIFE</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Nº BI</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Patente</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Unidade</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Turno</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Estado</th>
                      {canDelete && <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((ag) => (
                      <tr key={ag.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-2.5 px-3 font-medium">{ag.nome}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{ag.nife || "-"}</td>
                        <td className="py-2.5 px-3 font-mono text-xs">{ag.numero_bi}</td>
                        <td className="py-2.5 px-3">{ag.patente}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{ag.unidade}</td>
                        <td className="py-2.5 px-3">{ag.turno || "-"}</td>
                        <td className="py-2.5 px-3">{estadoBadge(ag.estado)}</td>
                        {canDelete && (
                          <td className="py-2.5 px-3">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(ag.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        )}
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

export default Agentes;
