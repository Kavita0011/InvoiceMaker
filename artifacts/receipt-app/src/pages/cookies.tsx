import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Cookie, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

const COOKIE_PREF_KEY = "receiptai:cookie-prefs";

interface CookiePrefs { necessary: boolean; analytics: boolean; marketing: boolean }

function getPrefs(): CookiePrefs {
  try {
    const raw = localStorage.getItem(COOKIE_PREF_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* empty */ }
  return { necessary: true, analytics: true, marketing: false };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <div className="text-sm text-muted-foreground leading-relaxed flex flex-col gap-2">{children}</div>
    </section>
  );
}

export default function Cookies() {
  useSeo(SEO_PAGES.cookies);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<CookiePrefs>(getPrefs);

  const savePrefs = (updated: CookiePrefs) => {
    localStorage.setItem(COOKIE_PREF_KEY, JSON.stringify(updated));
    setPrefs(updated);
    toast({ title: "Cookie preferences saved", description: "Your choices have been updated." });
  };

  const acceptAll = () => savePrefs({ necessary: true, analytics: true, marketing: true });
  const rejectAll = () => savePrefs({ necessary: true, analytics: false, marketing: false });

  const cookies = [
    {
      category: "Strictly Necessary",
      key: "necessary" as const,
      required: true,
      description: "These cookies are essential for the platform to function. They cannot be disabled.",
      examples: [
        { name: "receiptai:session", purpose: "Keeps you signed in across page loads.", duration: "Session" },
        { name: "receiptai:theme", purpose: "Remembers your dark/light mode preference.", duration: "1 year" },
        { name: "receiptai:cookie-prefs", purpose: "Stores your cookie consent choices.", duration: "1 year" },
      ],
    },
    {
      category: "Analytics",
      key: "analytics" as const,
      required: false,
      description: "Help us understand how users interact with ReceiptAI so we can improve the product.",
      examples: [
        { name: "_receiptai_session_id", purpose: "Anonymous session tracking.", duration: "30 minutes" },
        { name: "_receiptai_page", purpose: "Tracks which pages are visited (no personal data).", duration: "Session" },
      ],
    },
    {
      category: "Marketing",
      key: "marketing" as const,
      required: false,
      description: "Used to deliver relevant advertisements and track campaign performance. We currently use these minimally.",
      examples: [
        { name: "_fbp", purpose: "Facebook Pixel — tracks conversions from Facebook ads.", duration: "90 days" },
        { name: "_gcl_au", purpose: "Google Ads conversion tracking.", duration: "90 days" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-8">
        <Button variant="ghost" size="sm" className="self-start gap-2 -ml-2" onClick={() => navigate(-1 as any)}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <Cookie className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Legal</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Cookie Policy</h1>
          <p className="text-sm text-muted-foreground">Last updated: 5 June 2026 · Effective: 5 June 2026</p>
        </div>

        <div className="flex flex-col gap-8 divide-y divide-border">
          <Section title="What Are Cookies?">
            <p>Cookies are small text files placed on your device when you visit a website. They help websites remember your preferences, keep you logged in, and understand how you use the service.</p>
            <p>ReceiptAI uses both first-party cookies (set by us) and third-party cookies (set by partners like Stripe and Google Analytics). All cookies used are listed below.</p>
          </Section>

          <Section title="Manage Your Preferences">
            <div className="pt-2 flex flex-col gap-4 -mb-4">
              {cookies.map((cat) => (
                <div key={cat.key} className="rounded-xl border bg-card p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-sm">{cat.category}</span>
                        {cat.required && (
                          <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-medium">Always On</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{cat.description}</p>
                    </div>
                    <Switch
                      checked={prefs[cat.key]}
                      disabled={cat.required}
                      onCheckedChange={(v) => {
                        const updated = { ...prefs, [cat.key]: v };
                        localStorage.setItem(COOKIE_PREF_KEY, JSON.stringify(updated));
                        setPrefs(updated);
                      }}
                      data-testid={`switch-cookie-${cat.key}`}
                    />
                  </div>
                  <div className="border-t pt-3 flex flex-col gap-2">
                    {cat.examples.map((ex) => (
                      <div key={ex.name} className="grid grid-cols-[auto_1fr_auto] gap-x-3 text-xs text-muted-foreground items-start">
                        <code className="font-mono bg-muted px-1.5 py-0.5 rounded text-[10px] whitespace-nowrap">{ex.name}</code>
                        <span>{ex.purpose}</span>
                        <span className="text-right whitespace-nowrap text-muted-foreground/70">{ex.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={acceptAll}
                  data-testid="btn-accept-all-cookies"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accept All
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 gap-1.5"
                  onClick={rejectAll}
                  data-testid="btn-reject-optional-cookies"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject Optional
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => savePrefs(prefs)}
                  data-testid="btn-save-cookie-prefs"
                >
                  Save Preferences
                </Button>
              </div>
            </div>
          </Section>

          <Section title="Third-Party Cookies">
            <p className="pt-4">Some cookies are set by third-party services we use. These are governed by the respective third parties' privacy policies:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li><strong>Stripe</strong> — payment processing (their <a className="text-primary underline" href="https://stripe.com/en-in/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
              <li><strong>Razorpay</strong> — payment processing (their <a className="text-primary underline" href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
              <li><strong>Google Analytics</strong> — anonymised analytics (their <a className="text-primary underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
            </ul>
          </Section>

          <Section title="How to Control Cookies in Your Browser">
            <p className="pt-4">You can control and delete cookies through your browser settings. Note that blocking strictly necessary cookies will prevent ReceiptAI from functioning correctly.</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Chrome: Settings → Privacy and Security → Cookies</li>
              <li>Firefox: Settings → Privacy & Security → Cookies</li>
              <li>Safari: Preferences → Privacy → Cookies</li>
              <li>Edge: Settings → Cookies and site permissions</li>
            </ul>
          </Section>

          <Section title="Changes to This Policy">
            <p className="pt-4">We may update this Cookie Policy when we add new features or services. We will notify you of material changes via an in-app notice or email.</p>
          </Section>

          <Section title="Contact">
            <p className="pt-4">For cookie-related questions: <strong>privacy@receiptai.com</strong></p>
          </Section>
        </div>
      </div>
    </div>
  );
}
