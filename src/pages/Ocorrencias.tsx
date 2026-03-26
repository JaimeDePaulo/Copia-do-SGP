import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Trash2, MapPin, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";

interface OcorrenciaWithAgente {
  id: string; codigo: string; tipo: string; descricao: string | null;
  local: string | null; estado: string; data: string; agentes: { nome: string } | null;
}

const estadoBadge = (estado: string) => {
  switch (estado) {
    case "Aberta": return <Badge variant="destructive" className="text-[10px]">Aberta</Badge>;
    case "Em Investigação": return <Badge className="bg-warning text-warning-foreground text-[10px]">Investigação</Badge>;
    case "Encerrada": return <Badge className="bg-success text-success-foreground text-[10px]">Encerrada</Badge>;
    default: return <Badge variant="secondary" className="text-[10px]">{estado}</Badge>;
  }
};

const Ocorrencias = () => {
  const [search, setSearch] = useState("");
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaWithAgente[]>([]);
  const [loading, setLoading] = useState(true);
  const { canCreate, canDelete } = usePermissions();

  const fetchData = async () => {
    const { data } = await supabase.from("ocorrencias")
      .select("id, codigo, tipo, descricao, local, estado, data, agentes:id_agente(nome)")
      .order("data", { ascending: false });
    if (data) setOcorrencias(data as unknown as OcorrenciaWithAgente[]);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!canDelete) return;
    const { error } = await supabase.from("ocorrencias").delete().eq("id", id);
    if (error) { toast.error("Erro ao eliminar ocorrência"); return; }
    toast.success("Ocorrência eliminada");
    setOcorrencias(prev => prev.filter(o => o.id !== id));
  };

  const filtered = ocorrencias.filter(o =>
    o.tipo.toLowerCase().includes(search.toLowerCase()) ||
    (o.local || "").toLowerCase().includes(search.toLowerCase()) ||
    o.codigo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Ocorrências</h1>
            <p className="text-sm text-muted-foreground">{ocorrencias.length} ocorrências registadas</p>
          </div>
          {canCreate && <Button className="gap-2"><Plus className="h-4 w-4" />Nova Ocorrência</Button>}
        </div>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-muted rounded-md px-3 py-1.5 flex-1 max-w-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input placeholder="Pesquisar ocorrências..." className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Button variant="outline" size="sm" className="gap-2"><Filter className="h-3.5 w-3.5" />Filtros</Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">{search ? "Nenhuma ocorrência encontrada." : "Nenhuma ocorrência registada."}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ref.</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Tipo</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Descrição</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Local</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Agente</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Estado</th>
                      <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Data</th>
                      {canDelete && <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((oc) => (
                      <tr key={oc.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-primary">{oc.codigo}</td>
                        <td className="py-2.5 px-3 font-medium">{oc.tipo}</td>
                        <td className="py-2.5 px-3 text-muted-foreground max-w-[200px] truncate">{oc.descricao || "-"}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {oc.local ? <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{oc.local}</span> : "-"}
                        </td>
                        <td className="py-2.5 px-3">{oc.agentes?.nome || "-"}</td>
                        <td className="py-2.5 px-3">{estadoBadge(oc.estado)}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{format(new Date(oc.data), "dd/MM/yyyy")}</td>
                        {canDelete && (
                          <td className="py-2.5 px-3">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(oc.id)}><Trash2 className="h-4 w-4" /></Button>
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

export default Ocorrencias;
