import { useState } from "react";
import { Check, Zap, Building2, Sparkles, CreditCard, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const PLANS = [
  {
    id: "free",
    name: "Free",
    icon: Sparkles,
    description: "Perfect for individuals getting started",
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "₹",
    features: [
      "10 receipts per month",
      "Basic AI receipt generation",
      "Receipt parser (5/month)",
      "Expense dashboard",
      "PNG download",
      "LocalStorage only",
    ],
    limitations: [
      "No PDF export",
      "No team features",
      "No API access",
    ],
    cta: "Get Started Free",
    highlighted: false,
    badge: null,
  },
  {
    id: "pro",
    name: "Pro",
    icon: Zap,
    description: "For freelancers and small businesses",
    monthlyPrice: 999,
    yearlyPrice: 9990,
    currency: "₹",
    features: [
      "Unlimited receipt generation",
      "Advanced AI models",
      "Unlimited receipt parsing",
      "Full expense analytics",
      "PNG & PDF export",
      "GSTIN validation",
      "Category tagging & filters",
      "Priority support",
    ],
    limitations: [],
    cta: "Start Pro Trial",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    id: "business",
    name: "Business",
    icon: Building2,
    description: "For growing teams and enterprises",
    monthlyPrice: 3499,
    yearlyPrice: 34990,
    currency: "₹",
    features: [
      "Everything in Pro",
      "5 team members",
      "Team expense dashboards",
      "API access",
      "Custom branding on receipts",
      "Bulk receipt generation",
      "Advanced tax reports",
      "Dedicated account manager",
      "SSO / SAML",
    ],
    limitations: [],
    cta: "Contact Sales",
    highlighted: false,
    badge: "Best Value",
  },
];

const STRIPE_PRICE_IDS: Record<string, { monthly: string; yearly: string }> = {
  pro: {
    monthly: "price_pro_monthly",
    yearly: "price_pro_yearly",
  },
  business: {
    monthly: "price_business_monthly",
    yearly: "price_business_yearly",
  },
};

function PricingCard({
  plan,
  isYearly,
  onSubscribe,
  isLoading,
}: {
  plan: (typeof PLANS)[0];
  isYearly: boolean;
  onSubscribe: (planId: string, gateway: "stripe" | "razorpay") => void;
  isLoading: string | null;
}) {
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const displayPrice = isYearly && plan.yearlyPrice > 0
    ? Math.round(plan.yearlyPrice / 12)
    : plan.monthlyPrice;
  const Icon = plan.icon;

  return (
    <div
      data-testid={`pricing-card-${plan.id}`}
      className={cn(
        "relative rounded-2xl border p-8 flex flex-col gap-6 transition-all duration-200",
        plan.highlighted
          ? "border-primary bg-primary/5 shadow-xl shadow-primary/10 scale-[1.02]"
          : "border-border bg-card hover:border-primary/30 hover:shadow-md"
      )}
    >
      {plan.badge && (
        <Badge
          className={cn(
            "absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-xs font-semibold",
            plan.highlighted
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          )}
        >
          {plan.badge}
        </Badge>
      )}

      <div className="flex items-start justify-between">
        <div>
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center mb-3",
              plan.highlighted ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
        </div>
      </div>

      <div className="flex items-end gap-1">
        <span className="text-muted-foreground text-lg font-medium">{plan.currency}</span>
        <span className="text-4xl font-bold text-foreground tabular-nums">
          {displayPrice.toLocaleString("en-IN")}
        </span>
        {plan.monthlyPrice > 0 && (
          <span className="text-muted-foreground text-sm mb-1">/mo</span>
        )}
      </div>
      {isYearly && plan.yearlyPrice > 0 && (
        <p className="text-xs text-green-600 dark:text-green-400 font-medium -mt-4">
          {plan.currency}{plan.yearlyPrice.toLocaleString("en-IN")} billed annually — save 17%
        </p>
      )}

      <div className="flex flex-col gap-2.5">
        {plan.features.map((f) => (
          <div key={f} className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
            <span className="text-sm text-foreground">{f}</span>
          </div>
        ))}
        {plan.limitations.map((f) => (
          <div key={f} className="flex items-start gap-2.5 opacity-40">
            <span className="w-4 h-4 mt-0.5 shrink-0 text-center text-xs leading-4">—</span>
            <span className="text-sm text-muted-foreground line-through">{f}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-2">
        {plan.id === "free" ? (
          <Button
            variant={plan.highlighted ? "default" : "outline"}
            className="w-full"
            data-testid={`btn-subscribe-${plan.id}`}
            onClick={() => onSubscribe(plan.id, "stripe")}
          >
            {plan.cta}
          </Button>
        ) : plan.id === "business" ? (
          <Button
            variant="outline"
            className="w-full"
            data-testid={`btn-subscribe-${plan.id}`}
            onClick={() => onSubscribe(plan.id, "stripe")}
          >
            {plan.cta}
          </Button>
        ) : (
          <>
            <Button
              className="w-full"
              data-testid={`btn-stripe-${plan.id}`}
              disabled={isLoading === `stripe-${plan.id}`}
              onClick={() => onSubscribe(plan.id, "stripe")}
            >
              <CreditCard className="w-4 h-4 mr-2" />
              {isLoading === `stripe-${plan.id}` ? "Redirecting..." : "Pay with Stripe"}
            </Button>
            <Button
              variant="outline"
              className="w-full border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
              data-testid={`btn-razorpay-${plan.id}`}
              disabled={isLoading === `razorpay-${plan.id}`}
              onClick={() => onSubscribe(plan.id, "razorpay")}
            >
              <IndianRupee className="w-4 h-4 mr-2" />
              {isLoading === `razorpay-${plan.id}` ? "Loading..." : "Pay with Razorpay"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubscribe = async (planId: string, gateway: "stripe" | "razorpay") => {
    if (planId === "free") {
      toast({ title: "You're on the Free plan", description: "Start generating receipts right away." });
      return;
    }
    if (planId === "business") {
      toast({ title: "Contact Sales", description: "Reach us at sales@receiptai.com for Business pricing." });
      return;
    }

    const key = `${gateway}-${planId}`;
    setIsLoading(key);

    try {
      const billing = isYearly ? "yearly" : "monthly";
      const priceId = STRIPE_PRICE_IDS[planId]?.[billing];

      if (gateway === "stripe") {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ priceId, planId, billing }),
        });
        if (res.ok) {
          const { url } = await res.json();
          if (url) {
            window.location.href = url;
            return;
          }
        }
        throw new Error("Checkout unavailable");
      } else {
        const res = await fetch("/api/razorpay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planId, billing }),
        });
        if (res.ok) {
          const { orderId, amount, currency } = await res.json();
          const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
            amount,
            currency,
            name: "ReceiptAI",
            description: `${planId} plan — ${billing}`,
            order_id: orderId,
            handler: () => {
              toast({ title: "Payment successful!", description: "Your subscription is now active." });
            },
          };
          const RazorpayConstructor = (window as any).Razorpay;
          if (RazorpayConstructor) {
            new RazorpayConstructor(options).open();
          } else {
            throw new Error("Razorpay not loaded");
          }
          return;
        }
        throw new Error("Razorpay order creation failed");
      }
    } catch {
      toast({
        title: "Payment setup pending",
        description: "Connect your Stripe/Razorpay account in the Integrations tab to enable payments.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(null);
    }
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
        {PLANS.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            isYearly={isYearly}
            onSubscribe={handleSubscribe}
            isLoading={isLoading}
          />
        ))}
      </div>

      <div className="border border-border rounded-xl p-6 bg-muted/30 flex flex-col gap-3">
        <h3 className="font-semibold text-foreground">Payment methods accepted</h3>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" /> Visa, Mastercard, Amex via Stripe
          </span>
          <span className="flex items-center gap-2">
            <IndianRupee className="w-4 h-4" /> UPI, NetBanking, Wallets via Razorpay
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          Payments are processed securely. We never store your card details.
          GST applicable on Indian transactions.
        </p>
      </div>
    </div>
  );
}
