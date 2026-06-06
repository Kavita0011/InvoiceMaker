import { useState, useEffect } from "react";

export interface PlanConfig {
  id: "free" | "pro" | "business";
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  description: string;
  features: string[];
  limits: string[];
  badge: string | null;
}

export interface PaymentSettings {
  stripeEnabled: boolean;
  razorpayEnabled: boolean;
  stripePublicKey: string;
  razorpayKeyId: string;
  currency: string;
  gstPercent: number;
  trialDays: number;
  refundWindowDays: number;
}

const PRICING_KEY = "receiptai:pricing";
const PAYMENTS_KEY = "receiptai:payment-settings";

const DEFAULT_PLANS: PlanConfig[] = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: "Perfect for individuals just getting started.",
    badge: null,
    features: ["5 receipts / month", "AI Parser (3/mo)", "Basic dashboard", "PNG preview"],
    limits: ["No PDF/CSV export", "No priority support"],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 999,
    yearlyPrice: 9990,
    description: "For freelancers and growing businesses.",
    badge: "Most Popular",
    features: ["Unlimited receipts", "Unlimited parsing", "PNG + PDF export", "CSV export", "Advanced analytics", "Priority support"],
    limits: ["Single user", "No API access"],
  },
  {
    id: "business",
    name: "Business",
    monthlyPrice: 3499,
    yearlyPrice: 34990,
    description: "For teams and enterprises.",
    badge: null,
    features: ["Everything in Pro", "Up to 10 members", "API access", "Custom branding", "Account manager", "SLA 99.9%"],
    limits: [],
  },
];

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  stripeEnabled: true,
  razorpayEnabled: true,
  stripePublicKey: "pk_test_demo_key",
  razorpayKeyId: "rzp_test_demo_key",
  currency: "INR",
  gstPercent: 18,
  trialDays: 0,
  refundWindowDays: 7,
};

export function getPlans(): PlanConfig[] {
  try {
    const raw = localStorage.getItem(PRICING_KEY);
    if (raw) return JSON.parse(raw) as PlanConfig[];
  } catch { /* empty */ }
  return DEFAULT_PLANS;
}

export function savePlans(plans: PlanConfig[]) {
  localStorage.setItem(PRICING_KEY, JSON.stringify(plans));
  window.dispatchEvent(new Event("receiptai:pricing"));
}

export function resetPlans() {
  localStorage.removeItem(PRICING_KEY);
  window.dispatchEvent(new Event("receiptai:pricing"));
}

export function getPaymentSettings(): PaymentSettings {
  try {
    const raw = localStorage.getItem(PAYMENTS_KEY);
    if (raw) return { ...DEFAULT_PAYMENT_SETTINGS, ...JSON.parse(raw) };
  } catch { /* empty */ }
  return DEFAULT_PAYMENT_SETTINGS;
}

export function savePaymentSettings(settings: PaymentSettings) {
  localStorage.setItem(PAYMENTS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event("receiptai:payments"));
}

export function usePlans() {
  const [plans, setPlans] = useState<PlanConfig[]>(getPlans);
  useEffect(() => {
    const handler = () => setPlans(getPlans());
    window.addEventListener("receiptai:pricing", handler);
    return () => window.removeEventListener("receiptai:pricing", handler);
  }, []);
  return plans;
}

export function usePaymentSettings() {
  const [settings, setSettings] = useState<PaymentSettings>(getPaymentSettings);
  useEffect(() => {
    const handler = () => setSettings(getPaymentSettings());
    window.addEventListener("receiptai:payments", handler);
    return () => window.removeEventListener("receiptai:payments", handler);
  }, []);
  return settings;
}
