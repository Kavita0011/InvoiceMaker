import { ReceiptData } from "./types";

export const generateMockReceipt = (prompt: string, preset?: string): Partial<ReceiptData> => {
  const text = prompt.toLowerCase();
  
  let merchant = "ACME Corp";
  if (text.includes("starbucks")) merchant = "Starbucks";
  if (text.includes("shell") || text.includes("gas")) merchant = "Shell Station";
  if (text.includes("aws") || text.includes("saas")) merchant = "Amazon Web Services";
  if (text.includes("grocery") || text.includes("walmart")) merchant = "Walmart";
  
  if (!merchant && preset) {
    if (preset === "Restaurant") merchant = "Local Cafe";
    if (preset === "Gas/Fuel") merchant = "City Gas";
    if (preset === "Retail/Grocery") merchant = "SuperMart";
    if (preset === "SaaS Subscription") merchant = "Cloud Services Inc";
  }

  let category = "Other";
  if (preset === "Restaurant" || text.includes("food") || text.includes("coffee")) category = "Food";
  if (preset === "Gas/Fuel" || text.includes("gas")) category = "Travel";
  if (preset === "Retail/Grocery" || text.includes("grocery")) category = "Utilities";
  if (preset === "SaaS Subscription" || text.includes("saas")) category = "Tech";

  // Simple mock item generation
  let items = [];
  if (category === "Food") {
    items = [
      { description: "Coffee", qty: 2, unitPrice: 4.5, total: 9.0 },
      { description: "Sandwich", qty: 1, unitPrice: 6.5, total: 6.5 }
    ];
  } else if (category === "Travel") {
    items = [
      { description: "Premium Fuel", qty: 12.5, unitPrice: 3.2, total: 40.0 }
    ];
  } else if (category === "Tech") {
    items = [
      { description: "Pro Plan Monthly", qty: 1, unitPrice: 29.99, total: 29.99 }
    ];
  } else {
    items = [
      { description: "General Item", qty: 1, unitPrice: 15.0, total: 15.0 }
    ];
  }

  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const tax = subtotal * 0.08; // 8% tax mock
  const total = subtotal + tax;

  return {
    merchant,
    date: new Date().toISOString().split("T")[0],
    category,
    items,
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
    paymentMode: "Card",
    source: "generated",
  };
};

export const parseMockReceipt = (): Partial<ReceiptData> => {
  // Return random parsed receipt
  const templates = [
    {
      merchant: "Uber Technologies",
      category: "Travel",
      items: [{ description: "Ride - Evening", qty: 1, unitPrice: 24.5, total: 24.5 }],
      subtotal: 24.5,
      tax: 1.96,
      total: 26.46
    },
    {
      merchant: "Whole Foods",
      category: "Utilities",
      items: [
        { description: "Organic Milk", qty: 1, unitPrice: 4.99, total: 4.99 },
        { description: "Eggs", qty: 1, unitPrice: 3.5, total: 3.5 },
        { description: "Bread", qty: 1, unitPrice: 4.0, total: 4.0 }
      ],
      subtotal: 12.49,
      tax: 1.0,
      total: 13.49
    }
  ];
  
  const selected = templates[Math.floor(Math.random() * templates.length)];
  return {
    ...selected,
    date: new Date().toISOString().split("T")[0],
    paymentMode: "Card",
    source: "parsed"
  };
};