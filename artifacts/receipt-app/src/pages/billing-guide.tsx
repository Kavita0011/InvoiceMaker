import { useLocation } from "wouter";
import { ArrowLeft, IndianRupee, CheckCircle2, AlertCircle, CreditCard, RefreshCcw, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      </div>
      <div className="text-sm text-muted-foreground leading-relaxed flex flex-col gap-3 pl-10">{children}</div>
    </section>
  );
}

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    badge: null,
    features: ["5 receipt generations / month", "3 AI parses / month", "Basic expense dashboard", "PNG preview only"],
    limits: ["No PDF/CSV export", "No priority support", "No API access"],
  },
  {
    name: "Pro",
    price: "₹999",
    yearlyPrice: "₹9,990",
    period: "/month",
    yearlyPeriod: "/year (save ₹999)",
    badge: "Most Popular",
    features: ["Unlimited receipt generation", "Unlimited AI parsing", "PNG + PDF export", "CSV expense export", "Advanced analytics", "Priority email support"],
    limits: ["Single user account", "No API access", "No custom branding"],
  },
  {
    name: "Business",
    price: "₹3,499",
    yearlyPrice: "₹34,990",
    period: "/month",
    yearlyPeriod: "/year (save ₹6,998)",
    badge: null,
    features: ["Everything in Pro", "Up to 10 team members", "REST API access", "Custom receipt branding", "Dedicated account manager", "SLA: 99.9% uptime"],
    limits: [],
  },
];

export default function BillingGuide() {
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-10">
        <Button variant="ghost" size="sm" className="self-start gap-2 -ml-2" onClick={() => navigate(-1 as any)}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <IndianRupee className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Billing & Payments</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Money & Billing Guide</h1>
          <p className="text-sm text-muted-foreground">Everything you need to know about plans, payments, and refunds.</p>
        </div>

        <Section title="Pricing Plans" icon={IndianRupee}>
          <div className="grid grid-cols-1 gap-4 -ml-10">
            {plans.map((plan) => (
              <div key={plan.name} className="rounded-xl border bg-card p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-foreground">{plan.name}</span>
                      {plan.badge && <Badge className="text-[10px] bg-primary text-primary-foreground">{plan.badge}</Badge>}
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-foreground">{plan.price}</span>
                      <span className="text-sm text-muted-foreground">{plan.period}</span>
                    </div>
                    {plan.yearlyPrice && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        or <strong>{plan.yearlyPrice}</strong> {plan.yearlyPeriod}
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      {f}
                    </div>
                  ))}
                  {plan.limits.map((l) => (
                    <div key={l} className="flex items-start gap-1.5 text-xs text-muted-foreground/60">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {l}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p>All prices include 18% GST. A GST invoice is automatically generated for every payment and available in your account under My Account → Download Invoices.</p>
        </Section>

        <Section title="How Payments Work" icon={CreditCard}>
          <p><strong>Accepted payment methods:</strong> Debit card, Credit card (Visa / Mastercard / Rupay), UPI, Net Banking, and EMI (via Razorpay). International cards are accepted via Stripe.</p>
          <p><strong>Billing cycle:</strong> Your subscription starts on the day you upgrade and renews on the same date each month (or year for annual plans). If that date doesn't exist in a given month (e.g. 31st), billing occurs on the last day of the month.</p>
          <p><strong>Failed payments:</strong> If a payment fails, we retry once after 3 days and again after 7 days. Your account will be downgraded to Free if payment is not received within 10 days. You will receive email notifications at each step.</p>
          <p><strong>Currency:</strong> All charges are in Indian Rupees (₹). International cardholders may incur foreign transaction fees from their bank — this is outside our control.</p>
          <p><strong>GST:</strong> 18% GST is levied on all paid plans as per Indian tax law. For B2B customers, provide your GSTIN during checkout to claim input tax credit.</p>
        </Section>

        <Section title="Upgrades & Downgrades" icon={RefreshCcw}>
          <p><strong>Upgrading:</strong> When you upgrade mid-cycle, you are charged a prorated amount for the remainder of the current billing period, then the full new plan price on your next renewal date.</p>
          <p><strong>Downgrading:</strong> When you downgrade, the change takes effect at the end of your current billing period. You retain access to your current plan's features until then. No partial refund is issued for the remaining days.</p>
          <p><strong>Switching from monthly to annual:</strong> You are charged the annual price immediately and your monthly subscription is cancelled. Any unused days on your monthly plan are credited toward the annual charge.</p>
        </Section>

        <Section title="Cancellations & Refunds" icon={AlertCircle}>
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4">
            <p className="font-medium text-emerald-800 dark:text-emerald-300 mb-1">7-Day Money-Back Guarantee</p>
            <p className="text-emerald-700 dark:text-emerald-400">First-time subscribers on any paid plan can request a full refund within 7 days of the initial charge. Email <strong>billing@receiptai.com</strong> with your registered email and order ID.</p>
          </div>
          <p><strong>How to cancel:</strong> Go to My Account → Subscription Status → Cancel Subscription. Your subscription will remain active until the end of the current billing period and will not renew.</p>
          <p><strong>What happens to your data:</strong> After cancellation your account is downgraded to Free. Your expense data and receipts are retained for 90 days, after which they are permanently deleted unless you re-subscribe.</p>
          <p><strong>Refunds after 7 days:</strong> We do not offer refunds for charges older than 7 days or for annual plans after the 7-day window. In exceptional circumstances (service outage exceeding 24 hours, billing error), contact billing@receiptai.com.</p>
        </Section>

        <Section title="Frequently Asked Questions" icon={HelpCircle}>
          {[
            {
              q: "Can I use ReceiptAI for free forever?",
              a: "Yes. The Free plan has no time limit — you get 5 receipt generations and 3 AI parses per month at no cost.",
            },
            {
              q: "Do you offer student or non-profit discounts?",
              a: "Yes. Email billing@receiptai.com with proof of student status or non-profit registration for a 40% discount on Pro.",
            },
            {
              q: "Is my payment information secure?",
              a: "We never store your full card number. Payments are handled by Stripe (PCI-DSS Level 1) and Razorpay (RBI-certified). We only receive a masked card token.",
            },
            {
              q: "Will I receive a GST invoice?",
              a: "Yes. A GST invoice is auto-generated for every payment and available under My Account → Download Invoices within 24 hours.",
            },
            {
              q: "Can I pause my subscription?",
              a: "We don't currently support pausing. You can cancel and re-subscribe when ready — your data is retained for 90 days after cancellation.",
            },
            {
              q: "What happens if I exceed my Free plan limits?",
              a: "Generation and parsing will be blocked until the next calendar month. You'll see a prompt to upgrade. No overage charges apply.",
            },
          ].map(({ q, a }) => (
            <div key={q} className="rounded-xl border bg-card p-4 flex flex-col gap-1.5">
              <p className="font-medium text-foreground text-sm">{q}</p>
              <p className="text-xs text-muted-foreground">{a}</p>
            </div>
          ))}
        </Section>

        <div className="rounded-xl border bg-primary/5 border-primary/20 p-5 text-sm">
          <p className="font-semibold text-foreground mb-1">Still have questions?</p>
          <p className="text-muted-foreground">
            Email us at <strong>billing@receiptai.com</strong> and our team will respond within one business day (Mon–Fri, 9am–6pm IST).
          </p>
        </div>
      </div>
    </div>
  );
}
