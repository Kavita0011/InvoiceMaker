import { useState, useMemo } from "react";
import {
  Users,
  TrendingUp,
  CreditCard,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  MoreHorizontal,
  ShieldCheck,
  Activity,
  IndianRupee,
  Ban,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { cn } from "@/lib/utils";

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
  { month: "Jan", users: 34 },
  { month: "Feb", users: 67 },
  { month: "Mar", users: 102 },
  { month: "Apr", users: 149 },
  { month: "May", users: 198 },
  { month: "Jun", users: 241 },
];

const PLAN_COLORS: Record<string, string> = {
  Free: "secondary",
  Pro: "default",
  Business: "outline",
};

const STATUS_CONFIG: Record<string, { label: string; class: string }> = {
  active: { label: "Active", class: "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900" },
  canceled: { label: "Canceled", class: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900" },
  past_due: { label: "Past Due", class: "text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-900" },
};

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  trend,
  trendUp,
}: {
  title: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  trend?: string;
  trendUp?: boolean;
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

export default function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const totalRevenue = MONTHLY_REVENUE.reduce((s, m) => s + m.stripe + m.razorpay, 0);
  const thisMonthRevenue = MONTHLY_REVENUE[MONTHLY_REVENUE.length - 1];
  const monthRevenue = thisMonthRevenue.stripe + thisMonthRevenue.razorpay;
  const activeUsers = MOCK_USERS.filter((u) => u.status === "active").length;
  const proUsers = MOCK_USERS.filter((u) => u.plan === "Pro").length;
  const bizUsers = MOCK_USERS.filter((u) => u.plan === "Business").length;
  const totalReceipts = MOCK_USERS.reduce((s, u) => s + u.receipts, 0);

  const filtered = useMemo(() => {
    return MOCK_USERS.filter((u) => {
      const matchSearch =
        !search ||
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchPlan = planFilter === "all" || u.plan.toLowerCase() === planFilter;
      const matchStatus = statusFilter === "all" || u.status === statusFilter;
      return matchSearch && matchPlan && matchStatus;
    });
  }, [search, planFilter, statusFilter]);

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          </div>
          <p className="text-muted-foreground text-sm">Platform overview, revenue, and user management.</p>
        </div>
        <Badge variant="outline" className="text-xs px-3 py-1 gap-1">
          <Activity className="w-3 h-3" />
          Live
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={MOCK_USERS.length.toString()} sub={`${activeUsers} active`} icon={Users} trend="+18%" trendUp />
        <StatCard title="MRR" value={`₹${monthRevenue.toLocaleString("en-IN")}`} sub="Stripe + Razorpay" icon={IndianRupee} trend="+14%" trendUp />
        <StatCard title="Paid Users" value={`${proUsers + bizUsers}`} sub={`${proUsers} Pro · ${bizUsers} Biz`} icon={CreditCard} trend="+9%" trendUp />
        <StatCard title="Receipts" value={totalReceipts.toString()} sub="All time" icon={Receipt} trend="+31%" trendUp />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="admin-revenue-chart">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Monthly Revenue by Gateway</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY_REVENUE} barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, ""]}
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="stripe" name="Stripe" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="razorpay" name="Razorpay" fill="hsl(var(--primary) / 0.4)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-2 justify-center text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-sm bg-primary inline-block" /> Stripe
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-sm bg-primary/40 inline-block" /> Razorpay
              </span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="admin-growth-chart">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={USER_GROWTH}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => [v, "Total Users"]}
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4, fill: "hsl(var(--primary))" }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Free", count: MOCK_USERS.filter(u => u.plan === "Free").length, pct: Math.round(MOCK_USERS.filter(u => u.plan === "Free").length / MOCK_USERS.length * 100) },
          { label: "Pro", count: proUsers, pct: Math.round(proUsers / MOCK_USERS.length * 100) },
          { label: "Business", count: bizUsers, pct: Math.round(bizUsers / MOCK_USERS.length * 100) },
        ].map(({ label, count, pct }) => (
          <Card key={label} data-testid={`admin-plan-breakdown-${label.toLowerCase()}`}>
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
        ))}
      </div>

      <Card data-testid="admin-users-table">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle className="text-base font-semibold">User Management</CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  className="pl-8 h-8 text-sm w-full sm:w-48"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="input-admin-search"
                />
              </div>
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger className="h-8 text-xs w-28" data-testid="select-plan-filter">
                  <SelectValue placeholder="Plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="pro">Pro</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-8 text-xs w-28" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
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
                const status = STATUS_CONFIG[user.status];
                return (
                  <TableRow
                    key={user.id}
                    data-testid={`admin-user-row-${user.id}`}
                    className="hover:bg-muted/50"
                  >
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
                      <Badge variant={PLAN_COLORS[user.plan] as any} className="text-xs">
                        {user.plan}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full border", status.class)}>
                        {status.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm font-medium">
                      {user.spend > 0 ? `₹${user.spend.toLocaleString("en-IN")}` : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm">
                      {user.receipts}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{user.lastSeen}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7" data-testid={`btn-user-menu-${user.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="text-sm gap-2">
                            <CheckCircle className="w-4 h-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-sm gap-2 text-red-600 dark:text-red-400">
                            <Ban className="w-4 h-4" /> Suspend User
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

      <div className="text-xs text-muted-foreground text-center pb-2">
        Admin access — {MOCK_USERS.length} total users · Total revenue ₹{totalRevenue.toLocaleString("en-IN")} all time
      </div>
    </div>
  );
}
