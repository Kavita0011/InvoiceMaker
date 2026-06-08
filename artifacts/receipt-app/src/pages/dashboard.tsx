import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useExpenses } from "@/lib/store";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
} from "recharts";
import {
  Receipt,
  Trash2,
  Eye,
  Search,
  LayoutDashboard,
  Plus,
  TrendingUp,
  IndianRupee,
  Hash,
} from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { ReceiptPreview } from "@/components/receipt-preview";
import { ReceiptData } from "@/lib/types";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Travel: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Tech: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  Utilities: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Other: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const fmt = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Dashboard() {
  useSeo(SEO_PAGES.dashboard);
  const { expenses, deleteExpense } = useExpenses();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);
  const [, navigate] = useLocation();

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      const matchSearch =
        !searchTerm ||
        e.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = categoryFilter === "all" || e.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [expenses, searchTerm, categoryFilter]);

  const totalSpend = expenses.reduce((a, e) => a + e.total, 0);
  const totalTax = expenses.reduce((a, e) => a + (e.tax || 0), 0);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.total;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const topCategory = categoryData[0]?.name || "None";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <LayoutDashboard className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Expense Dashboard</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            All your generated and parsed receipts in one place.
          </p>
        </div>
        <Button size="sm" onClick={() => navigate("/")} data-testid="button-create-receipt">
          <Plus className="mr-2 h-3.5 w-3.5" />
          New Receipt
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Spend",
            value: fmt(totalSpend),
            icon: TrendingUp,
            sub: `${expenses.length} receipts`,
          },
          {
            label: "Tax / GST Paid",
            value: fmt(totalTax),
            icon: IndianRupee,
            sub: "All time",
          },
          {
            label: "Transactions",
            value: expenses.length.toString(),
            icon: Hash,
            sub: `${expenses.filter((e) => e.source === "generated").length} generated · ${expenses.filter((e) => e.source === "parsed").length} parsed`,
          },
          {
            label: "Top Category",
            value: topCategory,
            icon: Receipt,
            sub:
              categoryData[0]
                ? `${fmt(categoryData[0].value)} spent`
                : "No data yet",
          },
        ].map(({ label, value, icon: Icon, sub }) => (
          <Card key={label} data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        {/* Table */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <CardTitle className="text-base font-semibold">Transactions</CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    className="pl-8 h-8 text-sm w-40"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    data-testid="input-search"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="h-8 text-xs w-28" data-testid="select-category-filter">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {["Food", "Travel", "Tech", "Utilities", "Other"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Receipt className="w-7 h-7 text-muted-foreground opacity-40" />
                </div>
                <p className="font-medium text-foreground">
                  {expenses.length === 0 ? "No receipts yet" : "No results match your filters"}
                </p>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                  {expenses.length === 0
                    ? "Generate your first receipt and it will appear here automatically."
                    : "Try adjusting your search or category filter."}
                </p>
                {expenses.length === 0 && (
                  <Button
                    size="sm"
                    className="mt-4"
                    onClick={() => navigate("/")}
                    data-testid="button-empty-create"
                  >
                    <Plus className="mr-2 h-3.5 w-3.5" />
                    Create First Receipt
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-border">
                    <TableHead className="text-xs pl-6">Date</TableHead>
                    <TableHead className="text-xs">Merchant</TableHead>
                    <TableHead className="text-xs">Category</TableHead>
                    <TableHead className="text-xs text-right">Amount</TableHead>
                    <TableHead className="text-xs">Source</TableHead>
                    <TableHead className="text-xs text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((exp) => (
                    <TableRow
                      key={exp.id}
                      data-testid={`row-expense-${exp.id}`}
                      className="hover:bg-muted/50"
                    >
                      <TableCell className="text-xs text-muted-foreground pl-6 whitespace-nowrap">
                        {format(new Date(exp.date + "T00:00:00"), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell className="font-medium text-sm">{exp.merchant}</TableCell>
                      <TableCell>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            CATEGORY_COLORS[exp.category] || CATEGORY_COLORS["Other"]
                          }`}
                        >
                          {exp.category}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-sm">
                        {fmt(exp.total)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={exp.source === "generated" ? "default" : "secondary"}
                          className="text-[10px] capitalize"
                        >
                          {exp.source}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setSelectedReceipt(exp)}
                            data-testid={`button-view-${exp.id}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => deleteExpense(exp.id)}
                            data-testid={`button-delete-${exp.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Category chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Spend by Category</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={categoryData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  barSize={18}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted))" }}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    formatter={(v: number) => [fmt(v), "Spend"]}
                  />
                  <Bar
                    dataKey="value"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[260px] flex items-center justify-center text-muted-foreground text-sm">
                No data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Receipt detail modal */}
      <Dialog
        open={!!selectedReceipt}
        onOpenChange={(open) => !open && setSelectedReceipt(null)}
      >
        <DialogContent className="max-w-sm bg-transparent border-none shadow-none p-0">
          <DialogTitle className="sr-only">Receipt Preview</DialogTitle>
          {selectedReceipt && <ReceiptPreview data={selectedReceipt} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
