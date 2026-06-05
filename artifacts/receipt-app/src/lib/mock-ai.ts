import { ReceiptData } from "./types";

export const generateMockReceipt = (prompt: string): Partial<ReceiptData> => {
  const text = prompt.toLowerCase();

  let merchant = "General Store";
  let address = "12 MG Road, Bengaluru, KA 560001";
  let phone = "+91 80 4567 8901";

  if (text.includes("starbucks") || text.includes("coffee") || text.includes("cafe")) {
    merchant = "Starbucks";
    address = "UB City Mall, Bengaluru, KA";
    phone = "+91 80 4001 2345";
  } else if (text.includes("shell") || text.includes("gas") || text.includes("fuel") || text.includes("petrol")) {
    merchant = "Shell Fuel Station";
    address = "NH-48, Bengaluru, KA 560100";
    phone = "+91 80 2345 6789";
  } else if (text.includes("aws") || text.includes("amazon web") || text.includes("saas") || text.includes("hosting") || text.includes("subscription") || text.includes("cloud")) {
    merchant = "Amazon Web Services";
    address = "AWS India, DLF Cyber City, Gurugram";
    phone = "+91 124 456 7890";
  } else if (text.includes("walmart") || text.includes("grocery") || text.includes("supermarket") || text.includes("dmart") || text.includes("bigbasket")) {
    merchant = "DMart";
    address = "Whitefield, Bengaluru, KA 560066";
    phone = "+91 80 6789 0123";
  } else if (text.includes("swiggy") || text.includes("zomato") || text.includes("restaurant") || text.includes("food")) {
    merchant = "The Bombay Canteen";
    address = "FC Road, Pune, MH 411004";
    phone = "+91 20 2345 6789";
  } else if (text.includes("uber") || text.includes("ola") || text.includes("cab") || text.includes("ride") || text.includes("taxi")) {
    merchant = "Ola Cabs";
    address = "Bengaluru, KA";
    phone = "+91 80 0000 1234";
  }

  let category: ReceiptData["category"] = "Other";
  let items: ReceiptData["items"] = [];

  if (text.includes("coffee") || text.includes("starbucks") || text.includes("cafe") || text.includes("latte") || text.includes("croissant") || text.includes("food") || text.includes("restaurant")) {
    category = "Food";
    items = [
      { description: "Caffe Latte (Venti)", qty: 2, unitPrice: 380, total: 760 },
      { description: "Butter Croissant", qty: 1, unitPrice: 220, total: 220 },
    ];
    if (text.includes("sandwich") || text.includes("snack")) {
      items.push({ description: "Veg Club Sandwich", qty: 1, unitPrice: 310, total: 310 });
    }
  } else if (text.includes("fuel") || text.includes("petrol") || text.includes("diesel") || text.includes("gas") || text.includes("shell")) {
    category = "Travel";
    items = [
      { description: "Petrol (91 Octane)", qty: 10, unitPrice: 102.5, total: 1025 },
      { description: "Fuel Surcharge", qty: 1, unitPrice: 5, total: 5 },
    ];
  } else if (text.includes("grocery") || text.includes("walmart") || text.includes("dmart") || text.includes("supermarket")) {
    category = "Utilities";
    items = [
      { description: "Amul Full Cream Milk 1L", qty: 2, unitPrice: 62, total: 124 },
      { description: "Britannia Bread", qty: 1, unitPrice: 50, total: 50 },
      { description: "Farm Fresh Eggs (12 pc)", qty: 1, unitPrice: 84, total: 84 },
      { description: "Lay's Classic Salted 52g", qty: 3, unitPrice: 20, total: 60 },
    ];
  } else if (text.includes("saas") || text.includes("aws") || text.includes("subscription") || text.includes("hosting") || text.includes("cloud")) {
    category = "Tech";
    items = [
      { description: "EC2 Instance (t3.small)", qty: 1, unitPrice: 1850, total: 1850 },
      { description: "S3 Storage (50GB)", qty: 1, unitPrice: 580, total: 580 },
      { description: "Data Transfer Out", qty: 1, unitPrice: 310, total: 310 },
    ];
  } else {
    category = "Other";
    items = [
      { description: "Service Fee", qty: 1, unitPrice: 500, total: 500 },
      { description: "Handling Charges", qty: 1, unitPrice: 50, total: 50 },
    ];
  }

  // Parse explicit ₹ or total amounts from prompt
  const amountMatch = text.match(/(?:₹|rs\.?|inr)\s?(\d[\d,]*)/i);
  if (amountMatch && items.length > 0) {
    const parsedTotal = parseFloat(amountMatch[1].replace(/,/g, ""));
    if (parsedTotal > 0) {
      const scale = parsedTotal / items.reduce((s, i) => s + i.total, 0);
      items = items.map((it) => ({
        ...it,
        unitPrice: parseFloat((it.unitPrice * scale).toFixed(2)),
        total: parseFloat((it.total * scale).toFixed(2)),
      }));
    }
  }

  // Parse tax rate from prompt
  let taxRate = 0.05;
  const taxMatch = text.match(/(\d+)\s*%\s*(?:gst|tax|vat)/i);
  if (taxMatch) taxRate = parseInt(taxMatch[1]) / 100;

  const subtotal = parseFloat(items.reduce((s, i) => s + i.total, 0).toFixed(2));
  const tax = parseFloat((subtotal * taxRate).toFixed(2));
  const total = parseFloat((subtotal + tax).toFixed(2));

  // Payment mode
  let paymentMode = "Card";
  if (text.includes("upi") || text.includes("gpay") || text.includes("phonepe")) paymentMode = "UPI";
  if (text.includes("cash")) paymentMode = "Cash";

  // Date
  let date = new Date().toISOString().split("T")[0];
  if (text.includes("yesterday")) {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    date = d.toISOString().split("T")[0];
  }

  return {
    merchant,
    address,
    phone,
    date,
    category,
    items,
    subtotal,
    tax,
    total,
    paymentMode,
    source: "generated",
  };
};

export const parseMockReceipt = (): Partial<ReceiptData> => {
  const templates: Partial<ReceiptData>[] = [
    {
      merchant: "Ola Cabs",
      address: "Bengaluru, KA",
      category: "Travel",
      items: [
        { description: "Ride — Koramangala to MG Road", qty: 1, unitPrice: 186, total: 186 },
        { description: "Convenience Fee", qty: 1, unitPrice: 14, total: 14 },
      ],
      subtotal: 200,
      tax: 10,
      total: 210,
      paymentMode: "UPI",
    },
    {
      merchant: "BigBasket",
      address: "Online Order — Delivered to HSR Layout",
      category: "Utilities",
      items: [
        { description: "Amul Gold Milk 1L (x2)", qty: 2, unitPrice: 66, total: 132 },
        { description: "Britannia NutriChoice Biscuits", qty: 1, unitPrice: 45, total: 45 },
        { description: "Tata Salt 1kg", qty: 1, unitPrice: 24, total: 24 },
        { description: "Fortune Sunflower Oil 1L", qty: 1, unitPrice: 140, total: 140 },
      ],
      subtotal: 341,
      tax: 17.05,
      total: 358.05,
      paymentMode: "Card",
    },
    {
      merchant: "Razorpay Software Pvt Ltd",
      address: "SJR I-Park, Bengaluru, KA 560103",
      category: "Tech",
      items: [
        { description: "Payment Gateway — Monthly Plan", qty: 1, unitPrice: 1999, total: 1999 },
        { description: "International Transactions Add-on", qty: 1, unitPrice: 499, total: 499 },
      ],
      subtotal: 2498,
      tax: 449.64,
      total: 2947.64,
      paymentMode: "Bank Transfer",
    },
    {
      merchant: "Taj Hotels & Resorts",
      address: "17 MG Road, Bengaluru, KA 560001",
      category: "Travel",
      items: [
        { description: "Deluxe Room (2 nights)", qty: 2, unitPrice: 7500, total: 15000 },
        { description: "Breakfast Buffet (2 pax)", qty: 1, unitPrice: 1800, total: 1800 },
        { description: "Airport Transfer", qty: 1, unitPrice: 900, total: 900 },
      ],
      subtotal: 17700,
      tax: 2832,
      total: 20532,
      paymentMode: "Card",
    },
  ];

  const selected = templates[Math.floor(Math.random() * templates.length)];
  return {
    ...selected,
    taxId: `27AAECR${Math.floor(Math.random() * 9000 + 1000)}K1Z${Math.floor(Math.random() * 9)}`,
    date: new Date().toISOString().split("T")[0],
    source: "parsed",
  };
};
