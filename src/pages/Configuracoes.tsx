import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings as SettingsIcon, Shield, Bell, Database, Users } from "lucide-react";

const Configuracoes = () => {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Configurações</h1>
          <p className="text-sm text-muted-foreground">Definições gerais do sistema</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: Users, title: "Utilizadores", desc: "Gerir utilizadores e permissões de acesso", action: "Gerir" },
            { icon: Shield, title: "Segurança", desc: "Configurações de segurança e autenticação", action: "Configurar" },
            { icon: Bell, title: "Notificações", desc: "Preferências de notificações do sistema", action: "Configurar" },
            { icon: Database, title: "Base de Dados", desc: "Backup e manutenção da base de dados", action: "Aceder" },
          ].map((item) => (
            <Card key={item.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-semibold text-sm">{item.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  <Button variant="outline" size="sm" className="mt-3 text-xs">{item.action}</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Configuracoes;
