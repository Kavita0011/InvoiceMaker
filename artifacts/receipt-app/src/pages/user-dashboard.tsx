import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  Receipt,
  TrendingUp,
  CreditCard,
  Calendar,
  Star,
  Download,
  FileText,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useExpenses } from "@/lib/store";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const MOCK_USER = {
  name: "Arjun Mehta",
  email: "arjun.mehta@gmail.com",
  avatar: "AM",
  plan: "Pro",
  planColor: "bg-primary text-primary-foreground",
  memberSince: "January 2025",
  nextBilling: "July 5, 2026",
  billingAmount: "₹999/mo",
  receiptsUsed: 47,
  receiptsLimit: null,
  parsesUsed: 23,
  parsesLimit: null,
};

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  trend,
}: {
  title: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  trend?: string;
}) {
  return (
    <Card data-testid={`user-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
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
          <div className="mt-3 flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
            <ArrowUpRight className="w-3 h-3" />
            <span>{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function UserDashboard() {
  const { expenses } = useExpenses();

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const stats = useMemo(() => {
    const thisMonth = expenses.filter((e) => {
      const d = new Date(e.createdAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const totalSpend = expenses.reduce((s, e) => s + e.total, 0);
    const monthSpend = thisMonth.reduce((s, e) => s + e.total, 0);
    const taxPaid = expenses.reduce((s, e) => s + (e.tax || 0), 0);
    const generated = expenses.filter((e) => e.source === "generated").length;
    const parsed = expenses.filter((e) => e.source === "parsed").length;
    return { totalSpend, monthSpend, taxPaid, generated, parsed, thisMonth };
  }, [expenses, currentMonth, currentYear]);

  const recent = expenses.slice(0, 5);

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">My Account</h1>
        <p className="text-muted-foreground text-sm">Manage your subscription, usage, and activity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1" data-testid="user-profile-card">
          <CardContent className="p-6 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                {MOCK_USER.avatar}
              </div>
              <div>
                <p className="font-semibold text-foreground">{MOCK_USER.name}</p>
                <p className="text-xs text-muted-foreground">{MOCK_USER.email}</p>
              </div>
            </div>
            <div className="border-t pt-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Current Plan</span>
                <Badge className={cn("text-xs", MOCK_USER.planColor)}>
                  <Star className="w-3 h-3 mr-1" />
                  {MOCK_USER.plan}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Member Since</span>
                <span className="text-sm font-medium text-foreground">{MOCK_USER.memberSince}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Next Billing</span>
                <span className="text-sm font-medium text-foreground">{MOCK_USER.nextBilling}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="text-sm font-semibold text-foreground">{MOCK_USER.billingAmount}</span>
              </div>
            </div>
            <Link href="/pricing">
              <Button variant="outline" size="sm" className="w-full" data-testid="btn-manage-subscription">
                Manage Subscription
              </Button>
            </Link>
          </CardContent>
        </Card>

        <div className="md:col-span-2 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              title="Total Spend"
              value={`₹${stats.totalSpend.toLocaleString("en-IN")}`}
              sub="All time"
              icon={TrendingUp}
              trend="vs last month"
            />
            <StatCard
              title="This Month"
              value={`₹${stats.monthSpend.toLocaleString("en-IN")}`}
              sub={`${stats.thisMonth.length} transactions`}
              icon={Calendar}
            />
            <StatCard
              title="Tax Paid"
              value={`₹${stats.taxPaid.toFixed(0)}`}
              sub="GST / VAT total"
              icon={Receipt}
            />
            <StatCard
              title="Receipts"
              value={`${expenses.length}`}
              sub={`${stats.generated} generated, ${stats.parsed} parsed`}
              icon={FileText}
            />
          </div>
        </div>
      </div>

      <Card data-testid="user-usage-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Plan Usage</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Receipts Generated</span>
              <span className="font-medium text-foreground">
                {MOCK_USER.receiptsUsed} / Unlimited
              </span>
            </div>
            <Progress value={47} className="h-2" />
            <p className="text-xs text-muted-foreground">47 receipts this billing period</p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Receipts Parsed</span>
              <span className="font-medium text-foreground">
                {MOCK_USER.parsesUsed} / Unlimited
              </span>
            </div>
            <Progress value={23} className="h-2" />
            <p className="text-xs text-muted-foreground">23 receipts parsed this billing period</p>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="user-subscription-status-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Subscription Status</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-300">Active — Pro Plan</p>
              <p className="text-xs text-green-700 dark:text-green-400">
                Your subscription renews on {MOCK_USER.nextBilling} for {MOCK_USER.billingAmount}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              data-testid="btn-download-invoices"
              onClick={() => toast({ title: "Invoices", description: "Connect Stripe to download payment invoices." })}
            >
              <Download className="w-4 h-4" />
              Download Invoices
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
              data-testid="btn-cancel-subscription"
              onClick={() => setShowCancelConfirm(true)}
            >
              <AlertCircle className="w-4 h-4" />
              Cancel Subscription
            </Button>
          </div>
          {showCancelConfirm && (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4 flex flex-col gap-3">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                Are you sure you want to cancel?
              </p>
              <p className="text-xs text-red-700 dark:text-red-400">
                You'll lose access to Pro features at the end of your billing period on {MOCK_USER.nextBilling}.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCancelConfirm(false)}
                  data-testid="btn-keep-subscription"
                >
                  Keep Subscription
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    setShowCancelConfirm(false);
                    toast({ title: "Cancellation requested", description: "Your plan will remain active until " + MOCK_USER.nextBilling + "." });
                  }}
                  data-testid="btn-confirm-cancel"
                >
                  Yes, Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="user-recent-activity-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {recent.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              No activity yet. Generate your first receipt to get started.
            </div>
          ) : (
            recent.map((expense) => (
              <div
                key={expense.id}
                data-testid={`user-activity-row-${expense.id}`}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                    {expense.source === "generated" ? (
                      <Receipt className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <FileText className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{expense.merchant}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(expense.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="text-xs capitalize">
                    {expense.source}
                  </Badge>
                  <span className="text-sm font-semibold text-foreground tabular-nums">
                    ₹{expense.total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex items-center gap-3 p-4 rounded-xl border border-primary/20 bg-primary/5">
        <CreditCard className="w-5 h-5 text-primary shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Upgrade to Business</p>
          <p className="text-xs text-muted-foreground">Get team dashboards, API access, and custom branding.</p>
        </div>
        <Link href="/pricing">
          <Button size="sm" data-testid="btn-upgrade-cta">
            View Plans
          </Button>
        </Link>
      </div>
    </div>
  );
}
