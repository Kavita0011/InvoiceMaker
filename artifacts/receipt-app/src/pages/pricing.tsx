import { useState } from "react";
import { useLocation } from "wouter";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import { Check, Zap, Building2, Sparkles, CreditCard, IndianRupee, Star, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { usePlans, usePaymentSettings, type PlanConfig } from "@/lib/pricing-store";

const PLAN_META: Record<string, { icon: React.ElementType; highlighted: boolean; cta: string }> = {
  free:     { icon: Sparkles, highlighted: false, cta: "Get Started Free" },
  pro:      { icon: Star,     highlighted: true,  cta: "Start Pro" },
  business: { icon: Building2, highlighted: false, cta: "Contact Sales" },
};

function PricingCard({
  plan,
  isYearly,
  onSubscribe,
  isLoading,
  stripeEnabled,
  razorpayEnabled,
}: {
  plan: PlanConfig;
  isYearly: boolean;
  onSubscribe: (planId: string, gateway: "stripe" | "razorpay") => void;
  isLoading: string | null;
  stripeEnabled: boolean;
  razorpayEnabled: boolean;
}) {
  const meta = PLAN_META[plan.id] ?? PLAN_META.free;
  const Icon = meta.icon;
  const displayPrice = isYearly && plan.yearlyPrice > 0
    ? Math.round(plan.yearlyPrice / 12)
    : plan.monthlyPrice;

  return (
    <div
      data-testid={`pricing-card-${plan.id}`}
      className={cn(
        "relative rounded-2xl border p-8 flex flex-col gap-6 transition-all duration-200",
        meta.highlighted
          ? "border-primary bg-primary/5 shadow-xl shadow-primary/10 scale-[1.02]"
          : "border-border bg-card hover:border-primary/30 hover:shadow-md"
      )}
    >
      {plan.badge && (
        <Badge
          className={cn(
            "absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-xs font-semibold",
            meta.highlighted
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          )}
        >
          {plan.badge}
        </Badge>
      )}

      <div className="flex items-start justify-between">
        <div>
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center mb-3",
            meta.highlighted ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
          )}>
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
        </div>
      </div>

      <div className="flex items-end gap-1">
        <span className="text-muted-foreground text-lg font-medium">₹</span>
        <span className="text-4xl font-bold text-foreground tabular-nums">
          {displayPrice.toLocaleString("en-IN")}
        </span>
        {plan.monthlyPrice > 0 && (
          <span className="text-muted-foreground text-sm mb-1">/mo</span>
        )}
      </div>
      {isYearly && plan.yearlyPrice > 0 && (
        <p className="text-xs text-green-600 dark:text-green-400 font-medium -mt-4">
          ₹{plan.yearlyPrice.toLocaleString("en-IN")} billed annually — save 17%
        </p>
      )}

      <div className="flex flex-col gap-2.5">
        {plan.features.map((f) => (
          <div key={f} className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
            <span className="text-sm text-foreground">{f}</span>
          </div>
        ))}
        {plan.limits.map((l) => (
          <div key={l} className="flex items-start gap-2.5 opacity-40">
            <span className="w-4 h-4 mt-0.5 shrink-0 text-center text-xs leading-4">—</span>
            <span className="text-sm text-muted-foreground line-through">{l}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-2">
        {plan.id === "free" && (
          <Button
            variant="outline"
            className="w-full"
            data-testid={`btn-subscribe-free`}
            onClick={() => onSubscribe("free", "stripe")}
          >
            {meta.cta}
          </Button>
        )}

        {plan.id === "business" && (
          <Button
            variant="outline"
            className="w-full"
            data-testid={`btn-subscribe-business`}
            onClick={() => onSubscribe("business", "stripe")}
          >
            {meta.cta}
          </Button>
        )}

        {plan.id === "pro" && (
          <>
            {stripeEnabled && (
              <Button
                className="w-full"
                data-testid={`btn-stripe-pro`}
                disabled={isLoading === "stripe-pro"}
                onClick={() => onSubscribe("pro", "stripe")}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                {isLoading === "stripe-pro" ? "Redirecting…" : "Pay with Stripe"}
              </Button>
            )}
            {razorpayEnabled && (
              <Button
                variant="outline"
                className="w-full border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                data-testid={`btn-razorpay-pro`}
                disabled={isLoading === "razorpay-pro"}
                onClick={() => onSubscribe("pro", "razorpay")}
              >
                <IndianRupee className="w-4 h-4 mr-2" />
                {isLoading === "razorpay-pro" ? "Loading…" : "Pay with Razorpay"}
              </Button>
            )}
            {!stripeEnabled && !razorpayEnabled && (
              <Button variant="outline" className="w-full" disabled>
                No gateways enabled
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Pricing() {
  useSeo(SEO_PAGES.pricing);
  const [isYearly, setIsYearly] = useState(false);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const plans = usePlans();
  const paySettings = usePaymentSettings();

  const handleSubscribe = async (planId: string, gateway: "stripe" | "razorpay") => {
    if (planId === "free") {
      navigate("/");
      return;
    }
    if (planId === "business") {
      toast({ title: "Contact Sales", description: "Reach us at sales@receiptai.com for a Business quote." });
      return;
    }

    const key = `${gateway}-${planId}`;
    setIsLoading(key);

    await new Promise((r) => setTimeout(r, 800));

    toast({
      title: "Payment setup pending",
      description: `Connect your ${gateway === "stripe" ? "Stripe" : "Razorpay"} account in Admin → Payments to enable live payments.`,
      variant: "destructive",
    });
    setIsLoading(null);
  };

  return (
    <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full">
      <div className="text-center flex flex-col items-center gap-4">
        <Badge variant="secondary" className="text-xs px-3 py-1">
          Simple, Transparent Pricing
        </Badge>
        <h1 className="text-4xl font-bold text-foreground tracking-tight">
          Choose your plan
        </h1>
        <p className="text-muted-foreground max-w-md text-base">
          Start free. Upgrade when you need more power. Cancel anytime.
          All plans include our core AI receipt engine.
        </p>
        <div className="flex items-center gap-3 mt-2">
          <Label htmlFor="billing-toggle" className={cn("text-sm", !isYearly && "text-foreground font-medium")}>
            Monthly
          </Label>
          <Switch
            id="billing-toggle"
            checked={isYearly}
            onCheckedChange={setIsYearly}
            data-testid="switch-billing-toggle"
          />
          <Label htmlFor="billing-toggle" className={cn("text-sm", isYearly && "text-foreground font-medium")}>
            Yearly
            <Badge variant="secondary" className="ml-2 text-xs text-green-600 dark:text-green-400">
              Save 17%
            </Badge>
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {plans.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            isYearly={isYearly}
            onSubscribe={handleSubscribe}
            isLoading={isLoading}
            stripeEnabled={paySettings.stripeEnabled}
            razorpayEnabled={paySettings.razorpayEnabled}
          />
        ))}
      </div>

      {/* Payment methods */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="px-6 py-5 border-b border-border bg-muted/30">
          <h3 className="font-semibold text-foreground text-sm">Accepted Payment Methods</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Secure checkout via Razorpay &amp; Stripe · PCI-DSS Level 1 · RBI Certified
            {paySettings.gstPercent > 0 && ` · ${paySettings.gstPercent}% GST included`}
          </p>
        </div>

        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Indian payment row */}
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5" /> India
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "UPI", color: "bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800" },
                { label: "RuPay", color: "bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800" },
                { label: "Net Banking", color: "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800" },
                { label: "EMI", color: "bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800" },
                { label: "Wallets", color: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800" },
                { label: "PayTM", color: "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800" },
                { label: "Google Pay", color: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" },
                { label: "PhonePe", color: "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800" },
              ].map(({ label, color }) => (
                <span
                  key={label}
                  className={cn(
                    "inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide",
                    color
                  )}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* International cards row */}
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" /> Cards
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Visa", color: "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800" },
                { label: "Mastercard", color: "bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800" },
                { label: "Amex", color: "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800" },
                { label: "Diners", color: "bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700" },
                { label: "Debit Card", color: "bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800" },
              ].map(({ label, color }) => (
                <span
                  key={label}
                  className={cn(
                    "inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide",
                    color
                  )}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Trust bar */}
          <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-border">
            {[
              { icon: ShieldCheck, text: "PCI-DSS Level 1" },
              { icon: ShieldCheck, text: "RBI Certified" },
              { icon: ShieldCheck, text: "256-bit SSL" },
              { icon: ShieldCheck, text: "No card data stored" },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Icon className="w-3.5 h-3.5 text-green-500 shrink-0" />
                {text}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
        {[
          { q: "Can I cancel anytime?", a: "Yes. Cancel anytime from My Account. You keep access until the end of the billing period." },
          { q: "Is GST invoice provided?", a: "A GST invoice is auto-generated for every payment and available under My Account → Download Invoices." },
          { q: "Is my payment secure?", a: "We never store card numbers. All transactions are encrypted and processed by Razorpay or Stripe." },
        ].map(({ q, a }) => (
          <div key={q} className="rounded-xl border border-border p-4 flex flex-col gap-1.5">
            <p className="font-semibold text-foreground text-sm">{q}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
