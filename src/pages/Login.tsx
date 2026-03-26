import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import sigopLogo from "@/assets/sigop-logo.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({ title: "Erro", description: "Preencha todos os campos.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      toast({ title: "Erro de autenticação", description: "Credenciais inválidas. Verifique o email e palavra-passe.", variant: "destructive" });
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[hsl(210,100%,12%)] via-[hsl(210,100%,16%)] to-[hsl(210,80%,20%)] px-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header institucional */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-24 h-24 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center">
            <img src={sigopLogo} alt="SIGOP Logo" className="h-16 w-16 object-contain" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">SIGOP</h1>
            <p className="text-xs text-[hsl(210,20%,65%)] mt-1">
              Sistema Integrado de Gestão Operacional
            </p>
            <p className="text-[10px] text-[hsl(210,20%,50%)] uppercase tracking-widest mt-0.5">
              Polícia Nacional de Angola
            </p>
          </div>
        </div>

        <Card className="border-0 shadow-2xl bg-card/95 backdrop-blur">
          <CardHeader className="pb-2 pt-6">
            <p className="text-sm text-center text-muted-foreground">
              Introduza as suas credenciais de acesso
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-medium">
                  Email ou Nº Mecanográfico
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nome@policia.gov.ao"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-medium">
                  Palavra-passe
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                {loading ? (
                  <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="h-4 w-4 mr-2" />
                    Entrar no Sistema
                  </>
                )}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Link
                to="/registar"
                className="text-xs text-accent hover:underline"
              >
                Criar nova conta de acesso
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-[10px] text-[hsl(210,20%,45%)]">
          © 2026 Polícia Nacional de Angola — Todos os direitos reservados
        </p>
      </div>
    </div>
  );
};

export default Login;
