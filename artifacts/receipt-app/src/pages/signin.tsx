import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Receipt, Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { signIn } from "@/lib/auth";

export default function SignIn() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const result = signIn(email, password);
    setLoading(false);
    if ("error" in result) { setError(result.error); return; }
    navigate("/");
  };

  const fillDemo = (type: "admin" | "user") => {
    if (type === "admin") { setEmail("admin@receiptai.com"); setPassword("admin123"); }
    else { setEmail("demo@receiptai.com"); setPassword("demo123"); }
    setError("");
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Link href="/landing">
            <span className="flex items-center gap-2 cursor-pointer">
              <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
                <Receipt className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">ReceiptAI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs text-center text-muted-foreground font-medium uppercase tracking-wide">Demo Credentials</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("admin")}
              className="rounded-xl border bg-card px-3 py-2.5 text-left hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs font-semibold text-foreground">Admin</span>
                <Badge className="text-[9px] px-1.5 py-0 h-4 bg-red-100 text-red-700 border-0 dark:bg-red-950 dark:text-red-400">Admin</Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">admin@receiptai.com</p>
              <p className="text-[11px] text-muted-foreground">admin123</p>
            </button>
            <button
              type="button"
              onClick={() => fillDemo("user")}
              className="rounded-xl border bg-card px-3 py-2.5 text-left hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs font-semibold text-foreground">Demo User</span>
                <Badge className="text-[9px] px-1.5 py-0 h-4 bg-blue-100 text-blue-700 border-0 dark:bg-blue-950 dark:text-blue-400">Pro</Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">demo@receiptai.com</p>
              <p className="text-[11px] text-muted-foreground">demo123</p>
            </button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Sign in</CardTitle>
            <CardDescription>Enter your email and password below.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  data-testid="input-email"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    data-testid="input-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-3 py-2 text-sm text-red-700 dark:text-red-400">
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full gap-2" disabled={loading} data-testid="btn-signin">
                <LogIn className="w-4 h-4" />
                {loading ? "Signing in…" : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/signup">
            <span className="text-primary font-medium hover:underline cursor-pointer">Create one free</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
