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
    case "Disponível": return <Badge className="bg-success text-success-foreground text-[10px]">Disponível</Badge>;
    case "Atribuído": return <Badge className="bg-primary text-primary-foreground text-[10px]">Atribuído</Badge>;
    case "Manutenção": return <Badge className="bg-warning text-warning-foreground text-[10px]">Manutenção</Badge>;
    case "Abatido": return <Badge variant="destructive" className="text-[10px]">Abatido</Badge>;
    default: return <Badge variant="secondary" className="text-[10px]">{estado}</Badge>;
  }
};

const Equipamentos = () => {
  const [search, setSearch] = useState("");
  const [equipamentos, setEquipamentos] = useState<Tables<"equipamentos">[]>([]);
  const [loading, setLoading] = useState(true);
  const { canCreate, canDelete } = usePermissions();

  const fetchData = async () => {
    const { data } = await supabase.from("equipamentos").select("*").order("descricao");
    if (data) setEquipamentos(data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!canDelete) return;
    const { error } = await supabase.from("equipamentos").delete().eq("id", id);
    if (error) { toast.error("Erro ao eliminar equipamento"); return; }
    toast.success("Equipamento eliminado");
    setEquipamentos(prev => prev.filter(e => e.id !== id));
  };

  const filtered = equipamentos.filter(e =>
    e.descricao.toLowerCase().includes(search.toLowerCase()) ||
    e.tipo.toLowerCase().includes(search.toLowerCase()) ||
    (e.localizacao || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Equipamentos</h1>
            <p className="text-sm text-muted-foreground">{equipamentos.length} equipamentos registados</p>
          </div>
          {canCreate && <Button className="gap-2"><Plus className="h-4 w-4" />Registar Equipamento</Button>}
        </div>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-muted rounded-md px-3 py-1.5 flex-1 max-w-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input placeholder="Pesquisar equipamentos..." className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Button variant="outline" size="sm" className="gap-2"><Filter className="h-3.5 w-3.5" />Filtros</Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">{search ? "Nenhum equipamento encontrado." : "Nenhum equipamento registado."}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      {["Descrição", "Tipo", "Estado", "Localização", "Data Registo"].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{h}</th>
                      ))}
                      {canDelete && <th className="text-left py-2 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((eq) => (
                      <tr key={eq.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-2.5 px-3 font-medium">{eq.descricao}</td>
                        <td className="py-2.5 px-3"><Badge variant="secondary" className="text-[10px]">{eq.tipo}</Badge></td>
                        <td className="py-2.5 px-3">{estadoBadge(eq.estado)}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{eq.localizacao || "-"}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{eq.data_registo || "-"}</td>
                        {canDelete && (
                          <td className="py-2.5 px-3">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(eq.id)}><Trash2 className="h-4 w-4" /></Button>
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

export default Equipamentos;
