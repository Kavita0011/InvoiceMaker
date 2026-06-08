import { useState, useEffect } from "react";

export interface WebhookConfig {
  enabled: boolean;
  url: string;
  secret: string;
  events: ("invoice.created" | "invoice.downloaded" | "receipt.generated")[];
}

export interface EmailConfig {
  enabled: boolean;
  fromName: string;
  replyTo: string;
  defaultSubject: string;
  includeItemsInBody: boolean;
}

export interface PaymentLinkConfig {
  enabled: boolean;
  provider: "razorpay" | "stripe" | "custom";
  razorpayKeyId: string;
  stripePublishableKey: string;
  customLinkPrefix: string;
  showOnInvoice: boolean;
}

export interface IntegrationsConfig {
  webhook: WebhookConfig;
  email: EmailConfig;
  paymentLink: PaymentLinkConfig;
}

const KEY = "receiptai:integrations";

const DEFAULTS: IntegrationsConfig = {
  webhook: {
    enabled: false,
    url: "",
    secret: "",
    events: ["invoice.created", "invoice.downloaded"],
  },
  email: {
    enabled: false,
    fromName: "ReceiptAI",
    replyTo: "",
    defaultSubject: "Your Invoice from {{merchant}}",
    includeItemsInBody: true,
  },
  paymentLink: {
    enabled: false,
    provider: "razorpay",
    razorpayKeyId: "",
    stripePublishableKey: "",
    customLinkPrefix: "",
    showOnInvoice: true,
  },
};

export function getIntegrations(): IntegrationsConfig {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch { /* empty */ }
  return DEFAULTS;
}

export function saveIntegrations(config: IntegrationsConfig) {
  localStorage.setItem(KEY, JSON.stringify(config));
  window.dispatchEvent(new Event("receiptai:integrations"));
}

export function useIntegrations() {
  const [config, setConfig] = useState<IntegrationsConfig>(getIntegrations);
  useEffect(() => {
    const handler = () => setConfig(getIntegrations());
    window.addEventListener("receiptai:integrations", handler);
    return () => window.removeEventListener("receiptai:integrations", handler);
  }, []);
  return config;
}

export async function fireWebhook(
  config: WebhookConfig,
  event: WebhookConfig["events"][number],
  payload: unknown
): Promise<{ ok: boolean; status?: number; error?: string }> {
  if (!config.enabled || !config.url) return { ok: false, error: "Webhook not configured" };
  if (!config.events.includes(event)) return { ok: false, error: "Event not subscribed" };
  try {
    const body = JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      data: payload,
    });
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (config.secret) headers["X-ReceiptAI-Signature"] = btoa(config.secret + "::" + event);
    const res = await fetch(config.url, { method: "POST", headers, body });
    return { ok: res.ok, status: res.status };
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function buildEmailMailto(
  emailConfig: EmailConfig,
  invoiceData: {
    merchant: string;
    total: number;
    invoiceNumber: string;
    toEmail?: string;
    items?: { description: string; qty: number; total: number }[];
  }
): string {
  const subject = emailConfig.defaultSubject.replace("{{merchant}}", invoiceData.merchant);
  const lines = [
    `Invoice: ${invoiceData.invoiceNumber}`,
    `From: ${invoiceData.merchant}`,
    `Total: ₹${invoiceData.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
  ];
  if (emailConfig.includeItemsInBody && invoiceData.items?.length) {
    lines.push("", "Items:");
    invoiceData.items.forEach(it => {
      lines.push(`  • ${it.description} × ${it.qty}  ₹${it.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`);
    });
  }
  lines.push("", `Sent via ReceiptAI`);
  const to = invoiceData.toEmail ?? emailConfig.replyTo ?? "";
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
