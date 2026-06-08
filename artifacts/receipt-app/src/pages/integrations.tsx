import { useState } from "react";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import {
  Webhook, Mail, CreditCard, Save, CheckCircle, AlertCircle,
  Eye, EyeOff, Plus, X, Link2, IndianRupee, Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  getIntegrations, saveIntegrations, fireWebhook,
  type IntegrationsConfig, type WebhookConfig,
} from "@/lib/integrations-store";

const EVENT_LABELS: Record<WebhookConfig["events"][number], string> = {
  "invoice.created": "Invoice Created",
  "invoice.downloaded": "Invoice Downloaded",
  "receipt.generated": "Receipt Generated",
};

export default function Integrations() {
  useSeo(SEO_PAGES.integrations);
  const [config, setConfig] = useState<IntegrationsConfig>(getIntegrations);
  const [showSecret, setShowSecret] = useState(false);
  const [showStripeKey, setShowStripeKey] = useState(false);
  const [showRazorKey, setShowRazorKey] = useState(false);
  const [webhookTesting, setWebhookTesting] = useState(false);
  const [webhookTestResult, setWebhookTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const { toast } = useToast();

  const updateWebhook = <K extends keyof WebhookConfig>(key: K, val: WebhookConfig[K]) =>
    setConfig(prev => ({ ...prev, webhook: { ...prev.webhook, [key]: val } }));

  const toggleEvent = (event: WebhookConfig["events"][number]) => {
    setConfig(prev => {
      const events = prev.webhook.events.includes(event)
        ? prev.webhook.events.filter(e => e !== event)
        : [...prev.webhook.events, event];
      return { ...prev, webhook: { ...prev.webhook, events } };
    });
  };

  const handleSave = () => {
    saveIntegrations(config);
    toast({ title: "Integrations saved", description: "Settings applied across Invoice Maker and Receipt Creator." });
  };

  const handleWebhookTest = async () => {
    if (!config.webhook.url) {
      toast({ title: "Enter a webhook URL first", variant: "destructive" });
      return;
    }
    setWebhookTesting(true);
    setWebhookTestResult(null);
    const res = await fireWebhook(
      { ...config.webhook, enabled: true },
      "invoice.created",
      { test: true, timestamp: new Date().toISOString(), source: "ReceiptAI test ping" }
    );
    setWebhookTesting(false);
    if (res.ok) {
      setWebhookTestResult({ ok: true, msg: `Success — HTTP ${res.status}` });
    } else {
      setWebhookTestResult({ ok: false, msg: res.error ?? `HTTP ${res.status}` });
    }
  };

  const IntegrationCard = ({
    icon: Icon,
    title,
    description,
    enabled,
    onToggle,
    children,
  }: {
    icon: React.ElementType;
    title: string;
    description: string;
    enabled: boolean;
    onToggle: (v: boolean) => void;
    children: React.ReactNode;
  }) => (
    <Card className={cn("transition-all", !enabled && "opacity-70")}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "h-9 w-9 rounded-lg flex items-center justify-center",
              enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
            )}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-semibold">{title}</CardTitle>
                <Badge variant={enabled ? "default" : "secondary"} className="text-[10px] h-4 px-1.5">
                  {enabled ? "Active" : "Off"}
                </Badge>
              </div>
              <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
            </div>
          </div>
          <Switch checked={enabled} onCheckedChange={onToggle} />
        </div>
      </CardHeader>
      {enabled && (
        <>
          <Separator />
          <CardContent className="pt-4 pb-5 flex flex-col gap-4">
            {children}
          </CardContent>
        </>
      )}
    </Card>
  );

  const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs font-medium">{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );

  return (
    <div className="flex flex-col gap-6 max-w-2xl w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Connect email, webhooks, and payment gateways to your invoices and receipts.
          </p>
        </div>
        <Button className="gap-1.5" onClick={handleSave}>
          <Save className="w-4 h-4" /> Save All
        </Button>
      </div>

      {/* Webhook */}
      <IntegrationCard
        icon={Webhook}
        title="Webhooks"
        description="POST invoice and receipt events as JSON to any HTTP endpoint."
        enabled={config.webhook.enabled}
        onToggle={v => updateWebhook("enabled", v)}
      >
        <Field label="Endpoint URL" hint="Must be a publicly accessible HTTPS URL.">
          <Input
            value={config.webhook.url}
            onChange={e => updateWebhook("url", e.target.value)}
            placeholder="https://your-server.com/webhooks/receiptai"
            className="font-mono text-sm h-9"
          />
        </Field>

        <Field label="Signing Secret" hint="Sent as X-ReceiptAI-Signature header. Leave blank to skip signing.">
          <div className="relative">
            <Input
              type={showSecret ? "text" : "password"}
              value={config.webhook.secret}
              onChange={e => updateWebhook("secret", e.target.value)}
              placeholder="whsec_..."
              className="font-mono text-sm h-9 pr-10"
            />
            <button
              onClick={() => setShowSecret(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>

        <Field label="Subscribed Events">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(EVENT_LABELS) as WebhookConfig["events"]).map(event => (
              <button
                key={event}
                onClick={() => toggleEvent(event)}
                className={cn(
                  "text-xs px-3 py-1 rounded-full border transition-colors",
                  config.webhook.events.includes(event)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border hover:border-primary/40"
                )}
              >
                {EVENT_LABELS[event]}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleWebhookTest} disabled={webhookTesting}>
            {webhookTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Webhook className="w-3.5 h-3.5" />}
            Send Test Ping
          </Button>
          {webhookTestResult && (
            <div className={cn("flex items-center gap-1.5 text-xs", webhookTestResult.ok ? "text-green-600 dark:text-green-400" : "text-red-500")}>
              {webhookTestResult.ok
                ? <CheckCircle className="w-3.5 h-3.5" />
                : <AlertCircle className="w-3.5 h-3.5" />}
              {webhookTestResult.msg}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-muted/50 border p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground mb-1">Payload shape</p>
          <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed">{`{
  "event": "invoice.created",
  "timestamp": "2025-06-08T10:00:00Z",
  "data": { /* full invoice object */ }
}`}</pre>
        </div>
      </IntegrationCard>

      {/* Email */}
      <IntegrationCard
        icon={Mail}
        title="Email"
        description="Open the user's mail client pre-filled with invoice details."
        enabled={config.email.enabled}
        onToggle={v => setConfig(prev => ({ ...prev, email: { ...prev.email, enabled: v } }))}
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sender Name">
            <Input
              value={config.email.fromName}
              onChange={e => setConfig(prev => ({ ...prev, email: { ...prev.email, fromName: e.target.value } }))}
              className="h-8 text-sm"
              placeholder="Your Company"
            />
          </Field>
          <Field label="Reply-To Email">
            <Input
              type="email"
              value={config.email.replyTo}
              onChange={e => setConfig(prev => ({ ...prev, email: { ...prev.email, replyTo: e.target.value } }))}
              className="h-8 text-sm"
              placeholder="you@company.com"
            />
          </Field>
        </div>

        <Field label="Default Subject" hint="Use {{merchant}} to insert the business name.">
          <Input
            value={config.email.defaultSubject}
            onChange={e => setConfig(prev => ({ ...prev, email: { ...prev.email, defaultSubject: e.target.value } }))}
            className="h-8 text-sm"
          />
        </Field>

        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="text-sm font-medium">Include line items in email body</p>
            <p className="text-xs text-muted-foreground mt-0.5">Lists each item with qty and amount in the email body.</p>
          </div>
          <Switch
            checked={config.email.includeItemsInBody}
            onCheckedChange={v => setConfig(prev => ({ ...prev, email: { ...prev.email, includeItemsInBody: v } }))}
          />
        </div>

        <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-3 text-xs text-blue-700 dark:text-blue-300">
          This uses your device's mail app (mailto:). For automated SMTP sending, connect an SMTP service like SendGrid or AWS SES via the Webhook integration.
        </div>
      </IntegrationCard>

      {/* Payment Links */}
      <IntegrationCard
        icon={CreditCard}
        title="Payment Links"
        description="Show a Razorpay, Stripe, or custom payment link on every invoice."
        enabled={config.paymentLink.enabled}
        onToggle={v => setConfig(prev => ({ ...prev, paymentLink: { ...prev.paymentLink, enabled: v } }))}
      >
        <Field label="Provider">
          <Select
            value={config.paymentLink.provider}
            onValueChange={v => setConfig(prev => ({
              ...prev,
              paymentLink: { ...prev.paymentLink, provider: v as IntegrationsConfig["paymentLink"]["provider"] }
            }))}
          >
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="razorpay">
                <div className="flex items-center gap-2"><IndianRupee className="w-3.5 h-3.5" /> Razorpay</div>
              </SelectItem>
              <SelectItem value="stripe">
                <div className="flex items-center gap-2"><CreditCard className="w-3.5 h-3.5" /> Stripe</div>
              </SelectItem>
              <SelectItem value="custom">
                <div className="flex items-center gap-2"><Link2 className="w-3.5 h-3.5" /> Custom URL</div>
              </SelectItem>
            </SelectContent>
          </Select>
        </Field>

        {config.paymentLink.provider === "razorpay" && (
          <Field label="Razorpay Key ID" hint="Your rzp_live_... or rzp_test_... key from Razorpay dashboard.">
            <div className="relative">
              <Input
                type={showRazorKey ? "text" : "password"}
                value={config.paymentLink.razorpayKeyId}
                onChange={e => setConfig(prev => ({ ...prev, paymentLink: { ...prev.paymentLink, razorpayKeyId: e.target.value } }))}
                placeholder="rzp_live_..."
                className="font-mono text-sm h-9 pr-10"
              />
              <button
                onClick={() => setShowRazorKey(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showRazorKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </Field>
        )}

        {config.paymentLink.provider === "stripe" && (
          <Field label="Stripe Publishable Key" hint="pk_live_... or pk_test_... from Stripe dashboard.">
            <div className="relative">
              <Input
                type={showStripeKey ? "text" : "password"}
                value={config.paymentLink.stripePublishableKey}
                onChange={e => setConfig(prev => ({ ...prev, paymentLink: { ...prev.paymentLink, stripePublishableKey: e.target.value } }))}
                placeholder="pk_live_..."
                className="font-mono text-sm h-9 pr-10"
              />
              <button
                onClick={() => setShowStripeKey(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showStripeKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </Field>
        )}

        {config.paymentLink.provider === "custom" && (
          <Field label="Custom Payment Link Prefix" hint="e.g. https://pay.yoursite.com/invoice/ — invoice number is appended automatically.">
            <Input
              value={config.paymentLink.customLinkPrefix}
              onChange={e => setConfig(prev => ({ ...prev, paymentLink: { ...prev.paymentLink, customLinkPrefix: e.target.value } }))}
              placeholder="https://pay.yoursite.com/invoice/"
              className="font-mono text-sm h-9"
            />
          </Field>
        )}

        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="text-sm font-medium">Show payment link on invoice</p>
            <p className="text-xs text-muted-foreground mt-0.5">Displays the link in a highlighted box on the invoice PDF/PNG.</p>
          </div>
          <Switch
            checked={config.paymentLink.showOnInvoice}
            onCheckedChange={v => setConfig(prev => ({ ...prev, paymentLink: { ...prev.paymentLink, showOnInvoice: v } }))}
          />
        </div>

        <div className="rounded-lg bg-muted/50 border p-3 text-xs text-muted-foreground">
          Paste a Razorpay payment link (rzp.io/l/...) or Stripe payment link (buy.stripe.com/...) directly into the Invoice Maker's <strong>Payment URL</strong> field on each invoice. This integration controls the display settings.
        </div>
      </IntegrationCard>

      <Button className="gap-1.5 self-end" onClick={handleSave}>
        <Save className="w-4 h-4" /> Save All Changes
      </Button>
    </div>
  );
}
