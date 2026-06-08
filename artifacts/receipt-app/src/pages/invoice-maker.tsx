import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useSeo, SEO_PAGES } from "@/lib/seo";
import {
  Plus, Trash2, Download, Mail, Send, Copy, Check,
  Building2, User, FileText, IndianRupee, Link2,
  ChevronDown, ChevronUp, Image as ImageIcon, RotateCcw, Loader2, Webhook,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { downloadReceiptAsPng } from "@/lib/download-receipt";
import { getIntegrations, fireWebhook, buildEmailMailto } from "@/lib/integrations-store";
import {
  emptyInvoice, recalculate,
  type InvoiceData, type InvoiceLineItem,
} from "@/lib/invoice-types";

const fmt = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function newItem(): InvoiceLineItem {
  return { id: `item_${Date.now()}`, description: "", qty: 1, unitPrice: 0, taxRate: 18, total: 0 };
}

// ----------- Invoice Preview (print-ready) -----------

function InvoicePreview({ inv, watermark }: { inv: InvoiceData; watermark: boolean }) {
  const hasLogo = !!inv.logoDataUrl;
  const integrations = getIntegrations();
  const showPaymentLink =
    integrations.paymentLink.enabled &&
    integrations.paymentLink.showOnInvoice &&
    !!inv.paymentLink;

  return (
    <div
      id="invoice-preview-root"
      className="w-full bg-white text-gray-800 font-sans text-[12px] relative"
      style={{ minHeight: 900, padding: "40px 48px" }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          {hasLogo ? (
            <img src={inv.logoDataUrl} alt="Logo" className="h-14 object-contain mb-3" />
          ) : (
            <div className="h-14 w-14 rounded-xl bg-indigo-600 flex items-center justify-center mb-3">
              <span className="text-white font-bold text-xl">
                {inv.fromName?.[0]?.toUpperCase() ?? "R"}
              </span>
            </div>
          )}
          <p className="font-bold text-lg text-gray-900">{inv.fromName || "Your Business Name"}</p>
          <p className="text-gray-500 whitespace-pre-line text-[11px]">{inv.fromAddress}</p>
          {inv.fromPhone && <p className="text-gray-500 text-[11px]">{inv.fromPhone}</p>}
          {inv.fromEmail && <p className="text-gray-500 text-[11px]">{inv.fromEmail}</p>}
          {inv.fromGstin && <p className="text-gray-500 text-[11px]">GSTIN: {inv.fromGstin}</p>}
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-extrabold text-indigo-600 uppercase tracking-widest mb-1">Invoice</h1>
          <p className="text-gray-500 text-[11px]"># {inv.invoiceNumber}</p>
          <div className="mt-3 flex flex-col gap-0.5 text-[11px] text-gray-600">
            <div className="flex justify-between gap-8">
              <span className="text-gray-400">Issue Date</span>
              <span className="font-medium">{inv.issueDate}</span>
            </div>
            <div className="flex justify-between gap-8">
              <span className="text-gray-400">Due Date</span>
              <span className="font-medium text-red-500">{inv.dueDate}</span>
            </div>
            <div className="flex justify-between gap-8 mt-1">
              <span className="text-gray-400">Status</span>
              <span className={cn("font-semibold uppercase text-[10px] px-2 py-0.5 rounded-full",
                inv.status === "paid" ? "bg-green-100 text-green-700"
                  : inv.status === "sent" ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-500"
              )}>
                {inv.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6">
        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">Bill To</p>
        <p className="font-bold text-gray-900">{inv.toName || "Client Name"}</p>
        <p className="text-gray-500 whitespace-pre-line text-[11px]">{inv.toAddress}</p>
        {inv.toPhone && <p className="text-gray-500 text-[11px]">{inv.toPhone}</p>}
        {inv.toEmail && <p className="text-gray-500 text-[11px]">{inv.toEmail}</p>}
        {inv.toGstin && <p className="text-gray-500 text-[11px]">GSTIN: {inv.toGstin}</p>}
      </div>

      {/* Line Items */}
      <table className="w-full text-[11px] mb-5">
        <thead>
          <tr className="bg-indigo-600 text-white">
            <th className="text-left px-3 py-2 rounded-l-lg">Description</th>
            <th className="text-center px-3 py-2 w-14">Qty</th>
            <th className="text-right px-3 py-2 w-24">Unit Price</th>
            <th className="text-center px-3 py-2 w-16">GST %</th>
            <th className="text-right px-3 py-2 rounded-r-lg w-24">Amount</th>
          </tr>
        </thead>
        <tbody>
          {inv.items.map((item, i) => (
            <tr key={item.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/80"}>
              <td className="px-3 py-2">{item.description || "—"}</td>
              <td className="px-3 py-2 text-center">{item.qty}</td>
              <td className="px-3 py-2 text-right">{fmt(item.unitPrice)}</td>
              <td className="px-3 py-2 text-center">{item.taxRate}%</td>
              <td className="px-3 py-2 text-right font-medium">{fmt(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-6">
        <div className="w-64 flex flex-col gap-1">
          <div className="flex justify-between text-[11px] text-gray-500">
            <span>Subtotal</span><span>{fmt(inv.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[11px] text-gray-500">
            <span>GST</span><span>{fmt(inv.totalTax)}</span>
          </div>
          {inv.discount > 0 && (
            <div className="flex justify-between text-[11px] text-green-600">
              <span>Discount</span><span>−{fmt(inv.discount)}</span>
            </div>
          )}
          <div className="border-t border-gray-200 my-1" />
          <div className="flex justify-between font-bold text-sm text-gray-900">
            <span>Total</span><span className="text-indigo-600">{fmt(inv.total)}</span>
          </div>
        </div>
      </div>

      {/* Payment Link */}
      {showPaymentLink && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 mb-5 flex items-center gap-3">
          <Link2 className="w-4 h-4 text-indigo-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold text-indigo-700">Pay Online</p>
            <p className="text-[11px] text-indigo-600 truncate">{inv.paymentLink}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <Separator className="mb-4 bg-gray-100" />
      <div className="flex justify-between text-[11px] text-gray-400">
        <div>
          <p className="font-semibold text-gray-600 mb-0.5">Payment Terms</p>
          <p>{inv.paymentTerms}</p>
        </div>
        {inv.notes && (
          <div className="text-right max-w-xs">
            <p className="font-semibold text-gray-600 mb-0.5">Notes</p>
            <p className="text-gray-400 whitespace-pre-line">{inv.notes}</p>
          </div>
        )}
      </div>

      {/* Watermark */}
      {watermark && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center" aria-hidden>
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="inv-wm" x="0" y="0" width="200" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
                <text x="0" y="60" fontSize="14" fontFamily="sans-serif" fontWeight="700" letterSpacing="2" fill="rgba(0,0,0,0.06)">ReceiptAI Free</text>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#inv-wm)" />
          </svg>
          <div className="relative z-10 border-2 rounded px-4 py-2 rotate-[-18deg]" style={{ borderColor: "rgba(99,102,241,0.3)", background: "rgba(99,102,241,0.05)" }}>
            <span className="text-[13px] font-bold tracking-widest uppercase" style={{ color: "rgba(99,102,241,0.4)" }}>ReceiptAI Free</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------- Section wrapper -----------
function Section({ title, icon: Icon, open, onToggle, children }: {
  title: string; icon: React.ElementType; open: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && (
        <div className="border-t px-4 py-4">
          {children}
        </div>
      )}
    </div>
  );
}

// ----------- Main page -----------
export default function InvoiceMaker() {
  useSeo(SEO_PAGES.invoice);
  const [inv, setInv] = useState<InvoiceData>(emptyInvoice);
  const [openSections, setOpenSections] = useState({ from: true, to: true, items: true, extra: false });
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const isPaidPlan = user?.plan === "pro" || user?.plan === "business";

  const toggle = (k: keyof typeof openSections) =>
    setOpenSections(prev => ({ ...prev, [k]: !prev[k] }));

  const update = useCallback(<K extends keyof InvoiceData>(key: K, val: InvoiceData[K]) => {
    setInv(prev => recalculate({ ...prev, [key]: val }));
  }, []);

  const updateItem = (id: string, field: keyof InvoiceLineItem, val: string | number) => {
    setInv(prev => recalculate({
      ...prev,
      items: prev.items.map(it => it.id === id ? { ...it, [field]: typeof val === "string" ? val : Number(val) } : it),
    }));
  };

  const addItem = () => setInv(prev => recalculate({ ...prev, items: [...prev.items, newItem()] }));
  const removeItem = (id: string) => setInv(prev => recalculate({ ...prev, items: prev.items.filter(it => it.id !== id) }));

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update("logoDataUrl", reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleDownload = async () => {
    if (!previewRef.current) return;
    setIsDownloading(true);
    try {
      const filename = `invoice-${inv.invoiceNumber}.png`;
      await downloadReceiptAsPng(previewRef.current, filename, !isPaidPlan);

      const integrations = getIntegrations();
      if (integrations.webhook.enabled) {
        const res = await fireWebhook(integrations.webhook, "invoice.downloaded", inv);
        setWebhookStatus(res.ok ? "Webhook fired ✓" : `Webhook failed: ${res.error}`);
        setTimeout(() => setWebhookStatus(null), 3000);
      }

      toast({
        title: isPaidPlan ? "Invoice downloaded!" : "Downloaded with watermark",
        description: isPaidPlan
          ? `Saved as ${filename}`
          : "Upgrade to Pro for a clean watermark-free invoice.",
      });
    } catch {
      toast({ title: "Download failed", variant: "destructive" });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleEmail = () => {
    const integrations = getIntegrations();
    if (!integrations.email.enabled) {
      toast({ title: "Email integration not configured", description: "Enable Email in the Integrations page first." });
      return;
    }
    const mailto = buildEmailMailto(integrations.email, {
      merchant: inv.fromName,
      total: inv.total,
      invoiceNumber: inv.invoiceNumber,
      toEmail: inv.toEmail,
      items: inv.items,
    });
    window.open(mailto);
  };

  const handleWebhookFire = async () => {
    const integrations = getIntegrations();
    if (!integrations.webhook.enabled || !integrations.webhook.url) {
      toast({ title: "Webhook not configured", description: "Enable a webhook URL in Integrations first." });
      return;
    }
    const res = await fireWebhook(integrations.webhook, "invoice.created", inv);
    if (res.ok) {
      toast({ title: "Webhook fired!", description: `HTTP ${res.status}` });
    } else {
      toast({ title: "Webhook failed", description: res.error, variant: "destructive" });
    }
  };

  const handleCopyLink = () => {
    if (!inv.paymentLink) {
      toast({ title: "No payment link set", description: "Paste a Razorpay/Stripe link in the Payment URL field below." });
      return;
    }
    navigator.clipboard.writeText(inv.paymentLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Payment link copied!" });
  };

  const handleReset = () => {
    setInv(emptyInvoice());
    toast({ title: "Invoice cleared" });
  };

  const Field = ({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) => (
    <div className={cn("flex flex-col gap-1", className)}>
      <Label className="text-[11px] text-muted-foreground">{label}</Label>
      {children}
    </div>
  );

  return (
    <div className="grid xl:grid-cols-2 gap-6 h-full">
      {/* ---- Left: Editor ---- */}
      <div className="flex flex-col gap-4 overflow-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Invoice Maker</h1>
            <p className="text-muted-foreground text-sm">Fill in details — preview updates live on the right.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleReset} title="Clear invoice">
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Select value={inv.status} onValueChange={v => update("status", v as InvoiceData["status"])}>
              <SelectTrigger className="h-8 text-xs w-24"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Invoice meta */}
        <div className="rounded-xl border bg-card px-4 py-4 grid grid-cols-2 gap-3">
          <Field label="Invoice Number">
            <Input value={inv.invoiceNumber} onChange={e => update("invoiceNumber", e.target.value)} className="h-8 text-sm font-mono" />
          </Field>
          <Field label="Currency">
            <Select value={inv.currency} onValueChange={v => update("currency", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="INR">₹ INR</SelectItem>
                <SelectItem value="USD">$ USD</SelectItem>
                <SelectItem value="EUR">€ EUR</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Issue Date">
            <Input type="date" value={inv.issueDate} onChange={e => update("issueDate", e.target.value)} className="h-8 text-sm" />
          </Field>
          <Field label="Due Date">
            <Input type="date" value={inv.dueDate} onChange={e => update("dueDate", e.target.value)} className="h-8 text-sm" />
          </Field>
        </div>

        {/* From */}
        <Section title="Your Business (From)" icon={Building2} open={openSections.from} onToggle={() => toggle("from")}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Business Name" className="col-span-2">
              <div className="flex gap-2">
                <Input value={inv.fromName} onChange={e => update("fromName", e.target.value)} className="h-8 text-sm" placeholder="Acme Pvt Ltd" />
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => logoInputRef.current?.click()} title="Upload logo">
                  <ImageIcon className="w-3.5 h-3.5" />
                </Button>
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </div>
              {inv.logoDataUrl && (
                <div className="flex items-center gap-2 mt-1">
                  <img src={inv.logoDataUrl} className="h-8 object-contain rounded border" alt="logo" />
                  <button onClick={() => update("logoDataUrl", "")} className="text-xs text-red-500 hover:underline">Remove</button>
                </div>
              )}
            </Field>
            <Field label="Address" className="col-span-2">
              <Textarea value={inv.fromAddress} onChange={e => update("fromAddress", e.target.value)} className="text-sm min-h-[60px] resize-none" placeholder="123 MG Road, Mumbai, MH 400001" />
            </Field>
            <Field label="Phone">
              <Input value={inv.fromPhone} onChange={e => update("fromPhone", e.target.value)} className="h-8 text-sm" placeholder="+91 98765 43210" />
            </Field>
            <Field label="Email">
              <Input type="email" value={inv.fromEmail} onChange={e => update("fromEmail", e.target.value)} className="h-8 text-sm" placeholder="billing@acme.com" />
            </Field>
            <Field label="GSTIN" className="col-span-2">
              <Input value={inv.fromGstin} onChange={e => update("fromGstin", e.target.value)} className="h-8 text-sm font-mono" placeholder="27AABCU9603R1ZX" />
            </Field>
          </div>
        </Section>

        {/* To */}
        <Section title="Client (Bill To)" icon={User} open={openSections.to} onToggle={() => toggle("to")}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Client Name" className="col-span-2">
              <Input value={inv.toName} onChange={e => update("toName", e.target.value)} className="h-8 text-sm" placeholder="Client Company / Person" />
            </Field>
            <Field label="Address" className="col-span-2">
              <Textarea value={inv.toAddress} onChange={e => update("toAddress", e.target.value)} className="text-sm min-h-[60px] resize-none" placeholder="456 Park Street, Delhi, DL 110001" />
            </Field>
            <Field label="Phone">
              <Input value={inv.toPhone} onChange={e => update("toPhone", e.target.value)} className="h-8 text-sm" placeholder="+91 99999 00000" />
            </Field>
            <Field label="Email">
              <Input type="email" value={inv.toEmail} onChange={e => update("toEmail", e.target.value)} className="h-8 text-sm" placeholder="client@company.com" />
            </Field>
            <Field label="GSTIN" className="col-span-2">
              <Input value={inv.toGstin} onChange={e => update("toGstin", e.target.value)} className="h-8 text-sm font-mono" placeholder="27XYZAB1234C1Z5" />
            </Field>
          </div>
        </Section>

        {/* Line Items */}
        <Section title="Line Items" icon={FileText} open={openSections.items} onToggle={() => toggle("items")}>
          <div className="flex flex-col gap-2">
            <div className="grid gap-1" style={{ gridTemplateColumns: "1fr 48px 88px 64px 80px 28px" }}>
              {["Description", "Qty", "Unit Price", "GST %", "Amount", ""].map(h => (
                <p key={h} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide px-1">{h}</p>
              ))}
            </div>
            {inv.items.map(item => (
              <div key={item.id} className="grid gap-1 items-center" style={{ gridTemplateColumns: "1fr 48px 88px 64px 80px 28px" }}>
                <Input
                  value={item.description}
                  onChange={e => updateItem(item.id, "description", e.target.value)}
                  className="h-7 text-xs px-2"
                  placeholder="Service or product"
                />
                <Input
                  type="number" min={0}
                  value={item.qty}
                  onChange={e => updateItem(item.id, "qty", e.target.value)}
                  className="h-7 text-xs px-2 text-center"
                />
                <Input
                  type="number" min={0} step="0.01"
                  value={item.unitPrice}
                  onChange={e => updateItem(item.id, "unitPrice", e.target.value)}
                  className="h-7 text-xs px-2"
                />
                <Input
                  type="number" min={0} max={28}
                  value={item.taxRate}
                  onChange={e => updateItem(item.id, "taxRate", e.target.value)}
                  className="h-7 text-xs px-2 text-center"
                />
                <p className="text-xs font-medium text-right pr-1 tabular-nums">{fmt(item.total)}</p>
                <Button
                  variant="ghost" size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-red-500"
                  onClick={() => removeItem(item.id)}
                  disabled={inv.items.length === 1}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="mt-1 gap-1.5 text-xs self-start" onClick={addItem}>
              <Plus className="w-3.5 h-3.5" /> Add Item
            </Button>
          </div>

          <div className="mt-4 flex justify-end">
            <div className="w-52 flex flex-col gap-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span className="tabular-nums">{fmt(inv.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST</span><span className="tabular-nums">{fmt(inv.totalTax)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground text-xs">Discount (₹)</span>
                <Input
                  type="number" min={0} step="0.01"
                  value={inv.discount}
                  onChange={e => update("discount", Number(e.target.value))}
                  className="h-6 text-xs w-24 text-right"
                />
              </div>
              <Separator className="my-1" />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-primary tabular-nums">{fmt(inv.total)}</span>
              </div>
            </div>
          </div>
        </Section>

        {/* Extra */}
        <Section title="Terms, Notes & Payment Link" icon={IndianRupee} open={openSections.extra} onToggle={() => toggle("extra")}>
          <div className="flex flex-col gap-3">
            <Field label="Payment Terms">
              <Input value={inv.paymentTerms} onChange={e => update("paymentTerms", e.target.value)} className="h-8 text-sm" placeholder="Due within 30 days" />
            </Field>
            <Field label="Notes">
              <Textarea value={inv.notes} onChange={e => update("notes", e.target.value)} className="text-sm min-h-[60px] resize-none" placeholder="Bank details, late fee policy, thank-you message…" />
            </Field>
            <Field label="Payment URL (Razorpay / Stripe / Custom)" >
              <div className="flex gap-2">
                <Input
                  value={inv.paymentLink}
                  onChange={e => update("paymentLink", e.target.value)}
                  className="h-8 text-sm font-mono flex-1"
                  placeholder="https://rzp.io/l/... or https://buy.stripe.com/..."
                />
                <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={handleCopyLink} title="Copy link">
                  {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </Button>
              </div>
            </Field>
          </div>
        </Section>

        {/* Action bar */}
        <div className="flex flex-wrap gap-2 pb-4">
          <Button className="gap-1.5 flex-1 min-w-32" onClick={handleDownload} disabled={isDownloading}>
            {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isPaidPlan ? "Download PNG" : "Download (Free)"}
          </Button>
          <Button variant="outline" className="gap-1.5" onClick={handleEmail}>
            <Mail className="w-4 h-4" /> Email
          </Button>
          <Button variant="outline" className="gap-1.5" onClick={handleWebhookFire}>
            <Webhook className="w-4 h-4" /> Webhook
          </Button>
          <Button variant="outline" className="gap-1.5" onClick={() => navigate("/integrations")}>
            <Send className="w-4 h-4" /> Integrations
          </Button>
        </div>

        {!isPaidPlan && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 -mt-2 mb-2">
            <IndianRupee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Free plan — downloads include a watermark.{" "}
              <button onClick={() => navigate("/pricing")} className="underline font-semibold">Upgrade to Pro</button> for clean invoices + PDF export.
            </p>
          </div>
        )}

        {webhookStatus && (
          <p className="text-xs text-green-600 dark:text-green-400 -mt-2">{webhookStatus}</p>
        )}
      </div>

      {/* ---- Right: Live Preview ---- */}
      <div className="hidden xl:flex flex-col gap-3 sticky top-0 max-h-screen overflow-auto">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-muted-foreground">Live Preview</p>
          <Badge variant="outline" className="text-[10px]">{inv.status}</Badge>
        </div>
        <div className="rounded-xl border overflow-hidden shadow-sm">
          <div ref={previewRef}>
            <InvoicePreview inv={inv} watermark={!isPaidPlan} />
          </div>
        </div>
      </div>
    </div>
  );
}
