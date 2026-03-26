import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Trash2, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";

interface ArmaWithAgente {
  id: string; tipo: string; marca: string; modelo: string | null;
  numero_serie: string; estado: string; agentes: { nome: string } | null;
}

const estadoBadge = (estado: string) => {
  switch (estado) {
    case "Atribuída": return <Badge className="bg-success text-success-foreground text-[10px]">Atribuída</Badge>;
    case "Armazém": return <Badge variant="secondary" className="text-[10px]">Armazém</Badge>;
    case "Manutenção": return <Badge className="bg-warning text-warning-foreground text-[10px]">Manutenção</Badge>;
    case "Abatida": return <Badge variant="destructive" className="text-[10px]">Abatida</Badge>;
    default: return <Badge variant="secondary" className="text-[10px]">{estado}</Badge>;
  }
};

const Armas = () => {
  const [search, setSearch] = useState("");
  const [armas, setArmas] = useState<ArmaWithAgente[]>([]);
  const [loading, setLoading] = useState(true);
  const { canCreate, canDelete } = usePermissions();

  const fetchArmas = async () => {
    const { data } = await supabase.from("armas").select("id, tipo, marca, modelo, numero_serie, estado, agentes:id_agente_atual(nome)").order("marca");
    if (data) setArmas(data as unknown as ArmaWithAgente[]);
    setLoading(false);
  };

  useEffect(() => { fetchArmas(); }, []);

  const handleDelete = async (id: string) => {
    if (!canDelete) return;
    const { error } = await supabase.from("armas").delete().eq("id", id);
    if (error) { toast.error("Erro ao eliminar arma"); return; }
    toast.success("Arma eliminada");
    setArmas(prev => prev.filter(a => a.id !== id));
  };

  const filtered = armas.filter(a =>
    a.tipo.toLowerCase().includes(search.toLowerCase()) ||
    a.marca.toLowerCase().includes(search.toLowerCase()) ||
    a.numero_serie.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Armas e Munições</h1>
            <p className="text-sm text-muted-foreground">{armas.length} armas registadas</p>
          </div>
          {canCreate && <Button className="gap-2"><Plus className="h-4 w-4" />Registar Arma</Button>}
        </div>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-muted rounded-md px-3 py-1.5 flex-1 max-w-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input placeholder="Pesquisar armas..." className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Button variant="outline" size="sm" className="gap-2"><Filter className="h-3.5 w-3.5" />Filtros</Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">{search ? "Nenhuma arma encontrada." : "Nenhuma arma registada."}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      {["Tipo", "Marca", "Modelo", "Nº Série", "Estado", "Agente Atribuído"].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{h}</th>
                      ))}
                      {canDelete && <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((ar) => (
                      <tr key={ar.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-2.5 px-3 font-medium">{ar.tipo}</td>
                        <td className="py-2.5 px-3">{ar.marca}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{ar.modelo || "-"}</td>
                        <td className="py-2.5 px-3 font-mono text-xs">{ar.numero_serie}</td>
                        <td className="py-2.5 px-3">{estadoBadge(ar.estado)}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{ar.agentes?.nome || "-"}</td>
                        {canDelete && (
                          <td className="py-2.5 px-3">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(ar.id)}><Trash2 className="h-4 w-4" /></Button>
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

export default Armas;
