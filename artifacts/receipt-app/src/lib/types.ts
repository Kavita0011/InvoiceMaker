export interface ReceiptItem {
  id?: string;
  description: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface ReceiptData {
  id: string;
  date: string;
  merchant: string;
  address?: string;
  phone?: string;
  taxId?: string;
  category: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  tip?: number;
  total: number;
  paymentMode: string;
  source: "generated" | "parsed";
  createdAt: string;
}
