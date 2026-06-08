import { useLocation, Link } from "wouter";
import { Receipt, FileSearch, LayoutDashboard, Sparkles, ShieldCheck, IndianRupee, ArrowRight, CheckCircle2, Star, Zap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSeo, SEO_PAGES } from "@/lib/seo";

const features = [
  {
    icon: Sparkles,
    title: "AI Receipt Generator",
    desc: "Describe any receipt in plain English. Get a pixel-perfect, GST-ready thermal receipt in seconds.",
    color: "bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400",
  },
  {
    icon: FileSearch,
    title: "AI Receipt Parser",
    desc: "Upload or paste any receipt image. Our AI extracts merchant, amount, GST, and category automatically.",
    color: "bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400",
  },
  {
    icon: LayoutDashboard,
    title: "Expense Dashboard",
    desc: "All your receipts in one place. Filter by category, search by merchant, and visualise your spending.",
    color: "bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: ShieldCheck,
    title: "GST-Ready",
    desc: "Every receipt includes proper CGST / SGST breakdown. Export-ready for Indian tax compliance.",
    color: "bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Freelance Designer, Mumbai",
    quote: "I generate client receipts in under 10 seconds. The GST breakdown is perfect for my invoices.",
    avatar: "PS",
  },
  {
    name: "Rahul Nair",
    role: "Startup Founder, Bengaluru",
    quote: "Parsing 50+ expense receipts a month used to take hours. Now it's a click.",
    avatar: "RN",
  },
  {
    name: "Ananya Verma",
    role: "Finance Manager, Delhi",
    quote: "The category insights help me spot where company money is actually going.",
    avatar: "AV",
  },
];

const plans = [
  { name: "Free", price: "₹0", period: "/mo", badge: null, features: ["5 receipts / month", "AI Parser (3/mo)", "Basic dashboard"] },
  { name: "Pro", price: "₹999", period: "/mo", badge: "Most Popular", features: ["Unlimited receipts", "Unlimited parsing", "PNG / PDF export", "Advanced analytics"] },
  { name: "Business", price: "₹3,499", period: "/mo", badge: null, features: ["Everything in Pro", "Team accounts", "API access", "Priority support", "Custom branding"] },
];

export default function Landing() {
  useSeo(SEO_PAGES.landing);
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center">
              <Receipt className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg">ReceiptAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/signin")}>Sign In</Button>
            <Button size="sm" onClick={() => navigate("/signup")}>Get Started Free</Button>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-24 flex flex-col items-center text-center gap-8">
        <Badge variant="outline" className="gap-1.5 text-primary border-primary/30 bg-primary/5">
          <IndianRupee className="w-3 h-3" />
          Built for India — GST-ready receipts
        </Badge>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-3xl">
          Generate & Parse Receipts with{" "}
          <span className="text-primary">AI in Seconds</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          ReceiptAI creates GST-compliant thermal receipts from plain English descriptions and extracts data from any receipt image — instantly.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button size="lg" className="gap-2 text-base px-8" onClick={() => navigate("/signup")}>
            Start for Free <ArrowRight className="w-4 h-4" />
          </Button>
          <Button size="lg" variant="outline" className="gap-2 text-base px-8" onClick={() => navigate("/signin")}>
            Sign In
          </Button>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground mt-2">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> No credit card required</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 5 free receipts/month</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> GST-compliant</span>
        </div>
      </section>

      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Everything you need for receipts</h2>
          <p className="text-muted-foreground text-lg">From generation to parsing to analytics — all in one place.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-6 flex gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="testimonials" className="bg-muted/40 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Loved by businesses across India</h2>
            <div className="flex justify-center gap-1 mt-2">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-2xl border bg-card p-6 flex flex-col gap-4">
                <p className="text-sm text-muted-foreground italic">"{t.quote}"</p>
                <div className="flex items-center gap-3 mt-auto">
                  <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Simple, transparent pricing</h2>
          <p className="text-muted-foreground text-lg">Start free. Upgrade when you need more.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, idx) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-6 flex flex-col gap-4 ${idx === 1 ? "border-primary ring-2 ring-primary/20 bg-primary/5" : "bg-card"}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-foreground">{plan.name}</p>
                  <div className="flex items-baseline gap-0.5 mt-1">
                    <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">{plan.period}</span>
                  </div>
                </div>
                {plan.badge && (
                  <Badge className="bg-primary text-primary-foreground text-xs">{plan.badge}</Badge>
                )}
                {plan.name === "Free" && <Zap className="w-5 h-5 text-muted-foreground" />}
                {plan.name === "Business" && <Building2 className="w-5 h-5 text-muted-foreground" />}
              </div>
              <ul className="flex flex-col gap-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-auto w-full"
                variant={idx === 1 ? "default" : "outline"}
                onClick={() => navigate("/signup")}
              >
                {plan.name === "Business" ? "Contact Sales" : "Get Started"}
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-primary text-primary-foreground py-16">
        <div className="max-w-3xl mx-auto px-6 text-center flex flex-col gap-6 items-center">
          <h2 className="text-3xl font-bold">Ready to simplify your receipts?</h2>
          <p className="text-primary-foreground/80 text-lg">
            Join thousands of Indian businesses using ReceiptAI for GST-compliant receipts in seconds.
          </p>
          <Button size="lg" variant="secondary" className="gap-2 px-8 text-base" onClick={() => navigate("/signup")}>
            Create Free Account <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-primary flex items-center justify-center">
              <Receipt className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">ReceiptAI</span>
            <span>© 2026</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center">
            <Link href="/privacy"><span className="hover:text-foreground cursor-pointer transition-colors">Privacy & Copyright</span></Link>
            <Link href="/terms"><span className="hover:text-foreground cursor-pointer transition-colors">Terms & Conditions</span></Link>
            <Link href="/billing-guide"><span className="hover:text-foreground cursor-pointer transition-colors">Billing Guide</span></Link>
            <Link href="/cookies"><span className="hover:text-foreground cursor-pointer transition-colors">Cookie Policy</span></Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
