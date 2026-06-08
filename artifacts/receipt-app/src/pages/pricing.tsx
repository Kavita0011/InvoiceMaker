import { useState } from "react";
import { useLocation } from "wouter";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import { Check, Zap, Building2, Sparkles, CreditCard, IndianRupee, Star } from "lucide-react";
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

      <div className="border border-border rounded-xl p-6 bg-muted/30 flex flex-col gap-3">
        <h3 className="font-semibold text-foreground">Payment methods accepted</h3>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {paySettings.stripeEnabled && (
            <span className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" /> Visa, Mastercard, Amex via Stripe
            </span>
          )}
          {paySettings.razorpayEnabled && (
            <span className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4" /> UPI, NetBanking, Wallets via Razorpay
            </span>
          )}
          {!paySettings.stripeEnabled && !paySettings.razorpayEnabled && (
            <span className="text-muted-foreground/60">No payment gateways currently enabled.</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Payments are processed securely. We never store your card details.
          {paySettings.gstPercent > 0 && ` ${paySettings.gstPercent}% GST applicable on Indian transactions.`}
        </p>
      </div>
    </div>
  );
}
