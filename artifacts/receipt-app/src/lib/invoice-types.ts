export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
  taxRate: number;
  total: number;
}

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;

  fromName: string;
  fromAddress: string;
  fromPhone: string;
  fromEmail: string;
  fromGstin: string;

  toName: string;
  toAddress: string;
  toPhone: string;
  toEmail: string;
  toGstin: string;

  items: InvoiceLineItem[];
  subtotal: number;
  totalTax: number;
  discount: number;
  total: number;

  currency: string;
  paymentTerms: string;
  notes: string;
  paymentLink: string;

  logoDataUrl: string;
  status: "draft" | "sent" | "paid";
  createdAt: string;
}

export function emptyInvoice(): InvoiceData {
  const now = new Date();
  const due = new Date(now);
  due.setDate(due.getDate() + 30);
  return {
    id: `inv_${Date.now()}`,
    invoiceNumber: `INV-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    issueDate: now.toISOString().slice(0, 10),
    dueDate: due.toISOString().slice(0, 10),
    fromName: "",
    fromAddress: "",
    fromPhone: "",
    fromEmail: "",
    fromGstin: "",
    toName: "",
    toAddress: "",
    toPhone: "",
    toEmail: "",
    toGstin: "",
    items: [
      { id: "item_1", description: "Service / Product", qty: 1, unitPrice: 0, taxRate: 18, total: 0 },
    ],
    subtotal: 0,
    totalTax: 0,
    discount: 0,
    total: 0,
    currency: "INR",
    paymentTerms: "Due within 30 days",
    notes: "Thank you for your business.",
    paymentLink: "",
    logoDataUrl: "",
    status: "draft",
    createdAt: now.toISOString(),
  };
}

export function recalculate(inv: InvoiceData): InvoiceData {
  const items = inv.items.map(it => {
    const total = Math.round(it.qty * it.unitPrice * 100) / 100;
    return { ...it, total };
  });
  const subtotal = items.reduce((s, it) => s + it.total, 0);
  const totalTax = items.reduce((s, it) => s + Math.round(it.total * it.taxRate) / 100, 0);
  const total = subtotal + totalTax - (inv.discount ?? 0);
  return { ...inv, items, subtotal, totalTax, total: Math.max(0, total) };
}
