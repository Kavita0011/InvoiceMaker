import { useState, useMemo } from "react";
import {
  Users, TrendingUp, CreditCard, Receipt, ArrowUpRight, ArrowDownRight,
  Search, MoreHorizontal, ShieldCheck, Activity, IndianRupee, Ban,
  CheckCircle, Settings, Zap, Building2, Save, RotateCcw, Eye, EyeOff,
  Crown, User, Star,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import {
  usePlans, usePaymentSettings, savePlans, savePaymentSettings, resetPlans,
  type PlanConfig, type PaymentSettings,
} from "@/lib/pricing-store";

const MOCK_USERS = [
  { id: "u1", name: "Arjun Mehta", email: "arjun.mehta@gmail.com", plan: "Pro", status: "active", spend: 14230, receipts: 47, joinedAt: "Jan 15, 2025", lastSeen: "Today" },
  { id: "u2", name: "Priya Sharma", email: "priya.sharma@startup.in", plan: "Business", status: "active", spend: 58900, receipts: 203, joinedAt: "Feb 3, 2025", lastSeen: "Yesterday" },
  { id: "u3", name: "Ravi Kumar", email: "ravi.kumar@freelance.com", plan: "Free", status: "active", spend: 0, receipts: 8, joinedAt: "Mar 22, 2025", lastSeen: "3 days ago" },
  { id: "u4", name: "Ananya Singh", email: "ananya@fintech.io", plan: "Pro", status: "active", spend: 9870, receipts: 31, joinedAt: "Apr 1, 2025", lastSeen: "Today" },
  { id: "u5", name: "Vikram Nair", email: "vikram.nair@corp.com", plan: "Business", status: "canceled", spend: 32400, receipts: 114, joinedAt: "Dec 10, 2024", lastSeen: "2 weeks ago" },
  { id: "u6", name: "Sunita Rao", email: "sunita.rao@agency.com", plan: "Pro", status: "past_due", spend: 6200, receipts: 22, joinedAt: "May 5, 2025", lastSeen: "5 days ago" },
  { id: "u7", name: "Karthik Iyer", email: "karthik.iyer@dev.in", plan: "Free", status: "active", spend: 0, receipts: 4, joinedAt: "Jun 1, 2025", lastSeen: "Today" },
  { id: "u8", name: "Meera Patel", email: "meera.patel@boutique.in", plan: "Pro", status: "active", spend: 11100, receipts: 39, joinedAt: "Mar 14, 2025", lastSeen: "Yesterday" },
];

const MONTHLY_REVENUE = [
  { month: "Jan", stripe: 12400, razorpay: 8200 },
  { month: "Feb", stripe: 15600, razorpay: 10300 },
  { month: "Mar", stripe: 18200, razorpay: 13500 },
  { month: "Apr", stripe: 21000, razorpay: 15800 },
  { month: "May", stripe: 25400, razorpay: 18200 },
  { month: "Jun", stripe: 28900, razorpay: 21400 },
];

const USER_GROWTH = [
  { month: "Jan", users: 34 }, { month: "Feb", users: 67 }, { month: "Mar", users: 102 },
  { month: "Apr", users: 149 }, { month: "May", users: 198 }, { month: "Jun", users: 241 },
];

const PLAN_COLORS: Record<string, string> = { Free: "secondary", Pro: "default", Business: "outline" };
const STATUS_CONFIG: Record<string, { label: string; class: string }> = {
  active: { label: "Active", class: "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900" },
  canceled: { label: "Canceled", class: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900" },
  past_due: { label: "Past Due", class: "text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-900" },
};

function StatCard({ title, value, sub, icon: Icon, trend, trendUp }: {
  title: string; value: string; sub?: string; icon: React.ElementType; trend?: string; trendUp?: boolean;
}) {
  return (
    <Card data-testid={`admin-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
        {trend && (
          <div className={cn("mt-3 flex items-center gap-1 text-xs", trendUp ? "text-green-600 dark:text-green-400" : "text-red-500")}>
            {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            <span>{trend} from last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function OverviewTab() {
  const totalRevenue = MONTHLY_REVENUE.reduce((s, m) => s + m.stripe + m.razorpay, 0);
  const thisMonthRevenue = MONTHLY_REVENUE[MONTHLY_REVENUE.length - 1];
  const monthRevenue = thisMonthRevenue.stripe + thisMonthRevenue.razorpay;
  const activeUsers = MOCK_USERS.filter((u) => u.status === "active").length;
  const proUsers = MOCK_USERS.filter((u) => u.plan === "Pro").length;
  const bizUsers = MOCK_USERS.filter((u) => u.plan === "Business").length;
  const totalReceipts = MOCK_USERS.reduce((s, u) => s + u.receipts, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={MOCK_USERS.length.toString()} sub={`${activeUsers} active`} icon={Users} trend="+18%" trendUp />
        <StatCard title="MRR" value={`₹${monthRevenue.toLocaleString("en-IN")}`} sub="Stripe + Razorpay" icon={IndianRupee} trend="+14%" trendUp />
        <StatCard title="Paid Users" value={`${proUsers + bizUsers}`} sub={`${proUsers} Pro · ${bizUsers} Biz`} icon={CreditCard} trend="+9%" trendUp />
        <StatCard title="Receipts" value={totalReceipts.toString()} sub="All time" icon={Receipt} trend="+31%" trendUp />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Monthly Revenue by Gateway</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY_REVENUE} barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, ""]} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="stripe" name="Stripe" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="razorpay" name="Razorpay" fill="hsl(var(--primary) / 0.4)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-2 justify-center text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-primary inline-block" /> Stripe</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-primary/40 inline-block" /> Razorpay</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">User Growth</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={USER_GROWTH}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [v, "Total Users"]} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4, fill: "hsl(var(--primary))" }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Free", count: MOCK_USERS.filter(u => u.plan === "Free").length },
          { label: "Pro", count: proUsers },
          { label: "Business", count: bizUsers },
        ].map(({ label, count }) => {
          const pct = Math.round(count / MOCK_USERS.length * 100);
          return (
            <Card key={label}>
              <CardContent className="p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{label} Plan</span>
                  <Badge variant={PLAN_COLORS[label] as any}>{count} users</Badge>
                </div>
                <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-muted-foreground">{pct}% of total users</span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="text-xs text-muted-foreground text-center pb-2">
        {MOCK_USERS.length} total users · All-time revenue ₹{totalRevenue.toLocaleString("en-IN")}
      </div>
    </div>
  );
}

function UsersTab() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const [users, setUsers] = useState(MOCK_USERS.map(u => ({ ...u })));

  const filtered = useMemo(() => users.filter((u) => {
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchPlan = planFilter === "all" || u.plan.toLowerCase() === planFilter;
    const matchStatus = statusFilter === "all" || u.status === statusFilter;
    return matchSearch && matchPlan && matchStatus;
  }), [search, planFilter, statusFilter, users]);

  const changePlan = (userId: string, newPlan: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, plan: newPlan } : u));
    const user = users.find(u => u.id === userId);
    toast({ title: "Plan updated", description: `${user?.name} moved to ${newPlan}.` });
  };

  const toggleStatus = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: u.status === "active" ? "canceled" : "active" } : u));
    const user = users.find(u => u.id === userId);
    const next = user?.status === "active" ? "suspended" : "reactivated";
    toast({ title: `User ${next}`, description: `${user?.name} has been ${next}.` });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold">User Management</CardTitle>
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search users..." className="pl-8 h-8 text-sm w-full sm:w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="h-8 text-xs w-28"><SelectValue placeholder="Plan" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plans</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="business">Business</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 text-xs w-28"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="canceled">Canceled</SelectItem>
                <SelectItem value="past_due">Past Due</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="text-xs pl-6">User</TableHead>
              <TableHead className="text-xs">Plan</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs text-right">Spend</TableHead>
              <TableHead className="text-xs text-right">Receipts</TableHead>
              <TableHead className="text-xs">Last Seen</TableHead>
              <TableHead className="text-xs w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user) => {
              const status = STATUS_CONFIG[user.status] ?? STATUS_CONFIG.active;
              return (
                <TableRow key={user.id} className="hover:bg-muted/50">
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                        {user.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select value={user.plan} onValueChange={(v) => changePlan(user.id, v)}>
                      <SelectTrigger className="h-7 text-xs w-28 border-0 p-0 pl-1 bg-transparent focus:ring-0">
                        <Badge variant={PLAN_COLORS[user.plan] as any} className="text-xs cursor-pointer">{user.plan}</Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Free">Free</SelectItem>
                        <SelectItem value="Pro">Pro</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full border", status.class)}>
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-sm font-medium">
                    {user.spend > 0 ? `₹${user.spend.toLocaleString("en-IN")}` : "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-sm">{user.receipts}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{user.lastSeen}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="text-sm gap-2">
                          <CheckCircle className="w-4 h-4" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-sm gap-2 text-red-600 dark:text-red-400"
                          onClick={() => toggleStatus(user.id)}
                        >
                          <Ban className="w-4 h-4" />
                          {user.status === "active" ? "Suspend User" : "Reactivate User"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground text-sm py-10">
                  No users match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function PricingTab() {
  const plans = usePlans();
  const [edited, setEdited] = useState<PlanConfig[]>(() => plans.map(p => ({ ...p })));
  const { toast } = useToast();

  const update = (id: string, field: keyof PlanConfig, value: unknown) => {
    setEdited(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const updateFeature = (planId: string, idx: number, value: string, list: "features" | "limits") => {
    setEdited(prev => prev.map(p => {
      if (p.id !== planId) return p;
      const arr = [...p[list]];
      arr[idx] = value;
      return { ...p, [list]: arr };
    }));
  };

  const removeFeature = (planId: string, idx: number, list: "features" | "limits") => {
    setEdited(prev => prev.map(p => {
      if (p.id !== planId) return p;
      const arr = p[list].filter((_, i) => i !== idx);
      return { ...p, [list]: arr };
    }));
  };

  const addFeature = (planId: string, list: "features" | "limits") => {
    setEdited(prev => prev.map(p => {
      if (p.id !== planId) return p;
      return { ...p, [list]: [...p[list], "New item"] };
    }));
  };

  const handleSave = () => {
    savePlans(edited);
    toast({ title: "Pricing saved", description: "Changes are live on the Pricing page." });
  };

  const handleReset = () => {
    resetPlans();
    setEdited(plans.map(p => ({ ...p })));
    toast({ title: "Pricing reset", description: "Default prices restored." });
  };

  const PLAN_ICONS = { free: Zap, pro: Star, business: Building2 };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Plan Pricing Editor</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Changes apply immediately to the public Pricing page.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleReset}>
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleSave}>
            <Save className="w-3.5 h-3.5" /> Save Pricing
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {edited.map((plan) => {
          const Icon = PLAN_ICONS[plan.id];
          return (
            <Card key={plan.id} className={plan.id === "pro" ? "border-primary ring-1 ring-primary/20" : ""}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-primary" />
                  <Input
                    value={plan.name}
                    onChange={(e) => update(plan.id, "name", e.target.value)}
                    className="h-7 text-sm font-semibold border-0 p-0 bg-transparent focus-visible:ring-0 w-28"
                  />
                  {plan.id === "pro" && (
                    <Input
                      value={plan.badge ?? ""}
                      onChange={(e) => update(plan.id, "badge", e.target.value || null)}
                      placeholder="Badge text"
                      className="h-6 text-[10px] border border-primary/30 rounded-full px-2 w-28 bg-primary/5 text-primary"
                    />
                  )}
                </div>
                <Input
                  value={plan.description}
                  onChange={(e) => update(plan.id, "description", e.target.value)}
                  className="h-7 text-xs text-muted-foreground border-0 p-0 bg-transparent focus-visible:ring-0"
                />
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <Label className="text-[10px] text-muted-foreground">Monthly (₹)</Label>
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">₹</span>
                      <Input
                        type="number"
                        value={plan.monthlyPrice}
                        onChange={(e) => update(plan.id, "monthlyPrice", Number(e.target.value))}
                        className="h-8 text-sm font-bold"
                        disabled={plan.id === "free"}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-[10px] text-muted-foreground">Yearly (₹)</Label>
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">₹</span>
                      <Input
                        type="number"
                        value={plan.yearlyPrice}
                        onChange={(e) => update(plan.id, "yearlyPrice", Number(e.target.value))}
                        className="h-8 text-sm font-bold"
                        disabled={plan.id === "free"}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Features</Label>
                  {plan.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <span className="text-emerald-500 text-xs shrink-0">✓</span>
                      <Input
                        value={f}
                        onChange={(e) => updateFeature(plan.id, i, e.target.value, "features")}
                        className="h-6 text-xs border-0 bg-muted/50 px-2 flex-1"
                      />
                      <button onClick={() => removeFeature(plan.id, i, "features")} className="text-muted-foreground hover:text-red-500 text-xs px-1">×</button>
                    </div>
                  ))}
                  <button onClick={() => addFeature(plan.id, "features")} className="text-xs text-primary hover:underline text-left">+ Add feature</button>
                </div>

                {(plan.limits.length > 0 || plan.id !== "business") && (
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Limitations</Label>
                    {plan.limits.map((l, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <span className="text-muted-foreground/50 text-xs shrink-0">—</span>
                        <Input
                          value={l}
                          onChange={(e) => updateFeature(plan.id, i, e.target.value, "limits")}
                          className="h-6 text-xs border-0 bg-muted/50 px-2 flex-1"
                        />
                        <button onClick={() => removeFeature(plan.id, i, "limits")} className="text-muted-foreground hover:text-red-500 text-xs px-1">×</button>
                      </div>
                    ))}
                    <button onClick={() => addFeature(plan.id, "limits")} className="text-xs text-muted-foreground hover:underline text-left">+ Add limitation</button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function PaymentsTab() {
  const savedSettings = usePaymentSettings();
  const [settings, setSettings] = useState<PaymentSettings>({ ...savedSettings });
  const [showStripeKey, setShowStripeKey] = useState(false);
  const [showRazorKey, setShowRazorKey] = useState(false);
  const { toast } = useToast();

  const update = <K extends keyof PaymentSettings>(key: K, value: PaymentSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    savePaymentSettings(settings);
    toast({ title: "Payment settings saved", description: "Gateway configuration updated." });
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Payment Gateway Settings</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Configure which gateways are active and billing parameters.</p>
        </div>
        <Button size="sm" className="gap-1.5" onClick={handleSave}>
          <Save className="w-3.5 h-3.5" /> Save Settings
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Gateway Toggles</CardTitle>
          <CardDescription className="text-xs">Enable or disable payment gateways for checkout.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-violet-100 dark:bg-violet-950 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Stripe</p>
                <p className="text-xs text-muted-foreground">International & domestic cards</p>
              </div>
            </div>
            <Switch checked={settings.stripeEnabled} onCheckedChange={(v) => update("stripeEnabled", v)} data-testid="switch-stripe" />
          </div>

          {settings.stripeEnabled && (
            <div className="flex flex-col gap-1.5 pl-2">
              <Label className="text-xs">Stripe Publishable Key</Label>
              <div className="relative">
                <Input
                  type={showStripeKey ? "text" : "password"}
                  value={settings.stripePublicKey}
                  onChange={(e) => update("stripePublicKey", e.target.value)}
                  className="pr-10 font-mono text-xs"
                  placeholder="pk_live_..."
                  data-testid="input-stripe-key"
                />
                <button
                  onClick={() => setShowStripeKey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showStripeKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                <IndianRupee className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Razorpay</p>
                <p className="text-xs text-muted-foreground">UPI, Net Banking, EMI</p>
              </div>
            </div>
            <Switch checked={settings.razorpayEnabled} onCheckedChange={(v) => update("razorpayEnabled", v)} data-testid="switch-razorpay" />
          </div>

          {settings.razorpayEnabled && (
            <div className="flex flex-col gap-1.5 pl-2">
              <Label className="text-xs">Razorpay Key ID</Label>
              <div className="relative">
                <Input
                  type={showRazorKey ? "text" : "password"}
                  value={settings.razorpayKeyId}
                  onChange={(e) => update("razorpayKeyId", e.target.value)}
                  className="pr-10 font-mono text-xs"
                  placeholder="rzp_live_..."
                  data-testid="input-razorpay-key"
                />
                <button
                  onClick={() => setShowRazorKey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showRazorKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Billing Parameters</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Currency</Label>
            <Select value={settings.currency} onValueChange={(v) => update("currency", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="INR">INR — Indian Rupee (₹)</SelectItem>
                <SelectItem value="USD">USD — US Dollar ($)</SelectItem>
                <SelectItem value="EUR">EUR — Euro (€)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">GST %</Label>
            <Input
              type="number"
              value={settings.gstPercent}
              onChange={(e) => update("gstPercent", Number(e.target.value))}
              className="h-8 text-sm"
              min={0} max={28}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Free Trial Days</Label>
            <Input
              type="number"
              value={settings.trialDays}
              onChange={(e) => update("trialDays", Number(e.target.value))}
              className="h-8 text-sm"
              min={0}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Refund Window (days)</Label>
            <Input
              type="number"
              value={settings.refundWindowDays}
              onChange={(e) => update("refundWindowDays", Number(e.target.value))}
              className="h-8 text-sm"
              min={0}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MyPlanTab() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activePlan, setActivePlan] = useState(user?.plan ?? "free");

  const plans = [
    { id: "free", name: "Free", icon: Zap, desc: "Basic access, 5 receipts/month.", color: "bg-muted text-muted-foreground" },
    { id: "pro", name: "Pro", icon: Star, desc: "Unlimited receipts, PDF export, analytics.", color: "bg-primary text-primary-foreground" },
    { id: "business", name: "Business", icon: Building2, desc: "Team access, API, custom branding.", color: "bg-amber-500 text-white" },
  ];

  const switchPlan = (planId: string) => {
    const planName = plans.find(p => p.id === planId)?.name;
    setActivePlan(planId);
    const raw = localStorage.getItem("receiptai:session");
    if (raw) {
      const session = JSON.parse(raw);
      session.plan = planId;
      localStorage.setItem("receiptai:session", JSON.stringify(session));
      window.dispatchEvent(new Event("receiptai:auth"));
    }
    toast({ title: `Switched to ${planName}`, description: `Your account is now on the ${planName} plan. No charge applied.` });
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h2 className="text-base font-semibold text-foreground">My Plan (Admin Override)</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Switch your own account between any plan instantly — no payment required.</p>
      </div>

      <div className="rounded-xl border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 px-4 py-3 flex items-start gap-3">
        <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Admin privilege</p>
          <p className="text-xs text-amber-700 dark:text-amber-400">Plan switches here are free and instant. Only the admin account has access to this tab.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {plans.map((plan) => {
          const isActive = activePlan === plan.id;
          const Icon = plan.icon;
          return (
            <div
              key={plan.id}
              className={cn(
                "rounded-xl border p-5 flex items-center justify-between gap-4 transition-all",
                isActive ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "bg-card hover:border-primary/30"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0", plan.color)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground">{plan.name}</p>
                    {isActive && <Badge className="text-[10px] h-4 px-1.5">Current</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{plan.desc}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant={isActive ? "secondary" : "default"}
                disabled={isActive}
                onClick={() => switchPlan(plan.id)}
                data-testid={`btn-switch-plan-${plan.id}`}
              >
                {isActive ? "Active" : "Switch"}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="text-xs text-muted-foreground">
        Signed in as <strong>{user?.email}</strong> · Role: Admin
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          </div>
          <p className="text-muted-foreground text-sm">Platform overview, user management, pricing and payments.</p>
        </div>
        <Badge variant="outline" className="text-xs px-3 py-1 gap-1">
          <Activity className="w-3 h-3" /> Live
        </Badge>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="overview" className="gap-1.5 text-xs"><TrendingUp className="w-3.5 h-3.5" /> Overview</TabsTrigger>
          <TabsTrigger value="users" className="gap-1.5 text-xs"><Users className="w-3.5 h-3.5" /> Users</TabsTrigger>
          <TabsTrigger value="pricing" className="gap-1.5 text-xs"><IndianRupee className="w-3.5 h-3.5" /> Pricing</TabsTrigger>
          <TabsTrigger value="payments" className="gap-1.5 text-xs"><CreditCard className="w-3.5 h-3.5" /> Payments</TabsTrigger>
          <TabsTrigger value="myplan" className="gap-1.5 text-xs"><Crown className="w-3.5 h-3.5" /> My Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6"><OverviewTab /></TabsContent>
        <TabsContent value="users" className="mt-6"><UsersTab /></TabsContent>
        <TabsContent value="pricing" className="mt-6"><PricingTab /></TabsContent>
        <TabsContent value="payments" className="mt-6"><PaymentsTab /></TabsContent>
        <TabsContent value="myplan" className="mt-6"><MyPlanTab /></TabsContent>
      </Tabs>
    </div>
  );
}
