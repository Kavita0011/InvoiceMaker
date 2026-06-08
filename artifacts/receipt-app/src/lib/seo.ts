import { useEffect } from "react";

interface SeoConfig {
  title: string;
  description?: string;
  canonical?: string;
  noIndex?: boolean;
}

const SITE_NAME = "ReceiptAI";
const DEFAULT_DESCRIPTION =
  "Generate GST-ready receipts in seconds, parse any receipt with AI, and track all your business expenses. Free plan available.";
const BASE_URL = "https://receiptai.vercel.app";

function setMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

export function useSeo({ title, description, canonical, noIndex }: SeoConfig) {
  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    const desc = description ?? DEFAULT_DESCRIPTION;

    document.title = fullTitle;

    setMeta("description", desc);
    setMeta("robots", noIndex ? "noindex, nofollow" : "index, follow");

    setMeta("og:title", fullTitle, "property");
    setMeta("og:description", desc, "property");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", desc);

    if (canonical) {
      setLink("canonical", `${BASE_URL}${canonical}`);
    }
  }, [title, description, canonical, noIndex]);
}

export const SEO_PAGES = {
  landing: {
    title: "ReceiptAI — AI Receipt Generator & GST Invoice Maker India",
    description:
      "Generate GST-ready receipts in seconds, parse any receipt with AI, create professional invoices. Trusted by freelancers & businesses across India. Free plan available.",
    canonical: "/landing",
  },
  home: {
    title: "Create AI Receipt",
    description:
      "Generate a GST-ready receipt instantly with AI. Supports CGST/SGST breakdown, UPI/card payments, and PNG download.",
    canonical: "/",
  },
  parser: {
    title: "AI Receipt Parser — Extract Data from Any Receipt",
    description:
      "Upload or paste a receipt and our AI extracts merchant, amount, GST, date, and category automatically. Works on any Indian receipt.",
    canonical: "/parser",
  },
  dashboard: {
    title: "Expense Dashboard",
    description:
      "Track all your receipts and expenses in one place. Filter by category, search by merchant, and visualise your spending over time.",
    canonical: "/dashboard",
  },
  pricing: {
    title: "Pricing — Free, Pro & Business Plans",
    description:
      "Start free, upgrade when you need more. ReceiptAI Pro at ₹999/mo gives unlimited receipts, PDF export, and advanced analytics.",
    canonical: "/pricing",
  },
  invoice: {
    title: "Invoice Maker — GST Invoice Generator India",
    description:
      "Create professional GST invoices with logo, line items, CGST/SGST, discount, and payment links. Download as PNG or share via email.",
    canonical: "/invoice",
  },
  integrations: {
    title: "Integrations — Webhooks, Email & Payment Links",
    description:
      "Connect ReceiptAI to your workflow. Configure webhooks, email settings, and Razorpay/Stripe payment links for your invoices.",
    canonical: "/integrations",
  },
  signin: {
    title: "Sign In",
    description: "Sign in to your ReceiptAI account to manage receipts, invoices, and expenses.",
    canonical: "/signin",
    noIndex: true,
  },
  signup: {
    title: "Create Free Account",
    description:
      "Create a free ReceiptAI account. No credit card required. 5 receipts/month and AI parsing included in the free plan.",
    canonical: "/signup",
  },
  account: {
    title: "My Account",
    description: "Manage your ReceiptAI account settings, plan, and profile.",
    canonical: "/account",
    noIndex: true,
  },
  settings: {
    title: "Settings",
    description: "Configure your ReceiptAI preferences.",
    canonical: "/settings",
    noIndex: true,
  },
  admin: {
    title: "Admin Dashboard",
    description: "ReceiptAI admin panel.",
    canonical: "/admin",
    noIndex: true,
  },
  terms: {
    title: "Terms of Service",
    description: "Read the ReceiptAI terms of service and usage policy.",
    canonical: "/terms",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "Learn how ReceiptAI collects, uses, and protects your personal data in compliance with Indian data protection laws.",
    canonical: "/privacy",
  },
  cookies: {
    title: "Cookie Policy",
    description: "Understand how ReceiptAI uses cookies and local storage.",
    canonical: "/cookies",
  },
} satisfies Record<string, SeoConfig>;
