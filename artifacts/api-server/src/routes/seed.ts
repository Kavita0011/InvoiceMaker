import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable, receiptsTable } from "@workspace/db";
import { logger } from "../lib/logger.js";

const SEED_USERS = [
  { id: "admin-001", name: "Admin", email: "admin@receiptai.com", password: "admin123", role: "admin", plan: "business" },
  { id: "demo-001",  name: "Arjun Mehta", email: "demo@receiptai.com", password: "demo123", role: "user", plan: "pro" },
];

function d(daysAgo: number) {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  return dt.toISOString().split("T")[0];
}

const DEMO_RECEIPTS = [
  {
    id: "dr-001", merchant: "Swiggy", address: "12B, Koramangala, Bengaluru", category: "Food & Dining",
    items: [{ id: "i1", description: "Butter Chicken", qty: 1, unitPrice: 320, total: 320 }, { id: "i2", description: "Garlic Naan x2", qty: 2, unitPrice: 60, total: 120 }, { id: "i3", description: "Delivery Fee", qty: 1, unitPrice: 40, total: 40 }],
    subtotal: 480, tax: 86, total: 566, paymentMode: "UPI", source: "generated", date: d(2),
  },
  {
    id: "dr-002", merchant: "Amazon India", address: "Amazon Fulfillment Center, Hyderabad", category: "Shopping",
    items: [{ id: "i1", description: "Noise Cancelling Headphones", qty: 1, unitPrice: 2499, total: 2499 }],
    subtotal: 2499, tax: 449, total: 2948, paymentMode: "Credit Card", source: "parsed", date: d(5),
  },
  {
    id: "dr-003", merchant: "Uber", address: "Bengaluru Airport to Indiranagar", category: "Travel",
    items: [{ id: "i1", description: "UberGo — 18 km", qty: 1, unitPrice: 380, total: 380 }],
    subtotal: 380, tax: 68, total: 448, paymentMode: "UPI", source: "generated", date: d(7),
  },
  {
    id: "dr-004", merchant: "BigBasket", address: "Sarjapur Road, Bengaluru", category: "Groceries",
    items: [{ id: "i1", description: "Fruits & Vegetables", qty: 1, unitPrice: 640, total: 640 }, { id: "i2", description: "Dairy Products", qty: 1, unitPrice: 320, total: 320 }, { id: "i3", description: "Snacks & Beverages", qty: 1, unitPrice: 480, total: 480 }],
    subtotal: 1440, tax: 72, total: 1512, paymentMode: "Debit Card", source: "parsed", date: d(10),
  },
  {
    id: "dr-005", merchant: "Starbucks", address: "UB City Mall, Bengaluru", category: "Food & Dining",
    items: [{ id: "i1", description: "Caramel Macchiato", qty: 2, unitPrice: 480, total: 960 }, { id: "i2", description: "Blueberry Muffin", qty: 1, unitPrice: 250, total: 250 }],
    subtotal: 1210, tax: 218, total: 1428, paymentMode: "Credit Card", source: "generated", date: d(12),
  },
  {
    id: "dr-006", merchant: "Airtel", address: "Airtel Store, MG Road, Bengaluru", category: "Utilities",
    items: [{ id: "i1", description: "Postpaid Bill — June 2026", qty: 1, unitPrice: 599, total: 599 }],
    subtotal: 599, tax: 107, total: 706, paymentMode: "Net Banking", source: "parsed", date: d(14),
  },
  {
    id: "dr-007", merchant: "Zomato", address: "Indiranagar, Bengaluru", category: "Food & Dining",
    items: [{ id: "i1", description: "Chicken Biryani", qty: 1, unitPrice: 349, total: 349 }, { id: "i2", description: "Gulab Jamun", qty: 1, unitPrice: 89, total: 89 }, { id: "i3", description: "Platform Fee", qty: 1, unitPrice: 5, total: 5 }],
    subtotal: 443, tax: 79, total: 522, paymentMode: "UPI", source: "generated", date: d(16),
  },
  {
    id: "dr-008", merchant: "WeWork India", address: "Bhartiya City, Thanisandra, Bengaluru", category: "Office",
    items: [{ id: "i1", description: "Hot Desk — Day Pass x5", qty: 5, unitPrice: 999, total: 4995 }],
    subtotal: 4995, tax: 899, total: 5894, paymentMode: "Credit Card", source: "parsed", date: d(18),
  },
  {
    id: "dr-009", merchant: "BookMyShow", address: "PVR Cinemas, Forum Mall, Bengaluru", category: "Entertainment",
    items: [{ id: "i1", description: "Movie Tickets x2 — IMAX", qty: 2, unitPrice: 450, total: 900 }, { id: "i2", description: "Convenience Fee", qty: 1, unitPrice: 60, total: 60 }],
    subtotal: 960, tax: 173, total: 1133, paymentMode: "Credit Card", source: "generated", date: d(22),
  },
  {
    id: "dr-010", merchant: "Flipkart", address: "Flipkart Internet, Koramangala, Bengaluru", category: "Shopping",
    items: [{ id: "i1", description: "Noise ColorFit Pro Smart Watch", qty: 1, unitPrice: 3499, total: 3499 }],
    subtotal: 3499, tax: 630, total: 4129, paymentMode: "EMI", source: "parsed", date: d(25),
  },
  {
    id: "dr-011", merchant: "DMart", address: "HSR Layout, Bengaluru", category: "Groceries",
    items: [{ id: "i1", description: "Monthly Groceries", qty: 1, unitPrice: 2340, total: 2340 }],
    subtotal: 2340, tax: 117, total: 2457, paymentMode: "Debit Card", source: "parsed", date: d(30),
  },
  {
    id: "dr-012", merchant: "Netflix", address: "Netflix Inc., Los Gatos, CA", category: "Subscriptions",
    items: [{ id: "i1", description: "Premium Plan — Monthly", qty: 1, unitPrice: 649, total: 649 }],
    subtotal: 649, tax: 117, total: 766, paymentMode: "Credit Card", source: "generated", date: d(32),
  },
  {
    id: "dr-013", merchant: "IRCTC", address: "Indian Railways, New Delhi", category: "Travel",
    items: [{ id: "i1", description: "Bengaluru → Mumbai — 2A AC Ticket", qty: 2, unitPrice: 2150, total: 4300 }, { id: "i2", description: "Catering", qty: 2, unitPrice: 120, total: 240 }],
    subtotal: 4540, tax: 227, total: 4767, paymentMode: "Net Banking", source: "parsed", date: d(38),
  },
  {
    id: "dr-014", merchant: "Nykaa", address: "FSN E-Commerce Ventures, Mumbai", category: "Shopping",
    items: [{ id: "i1", description: "Lakme Absolute Foundation", qty: 1, unitPrice: 890, total: 890 }, { id: "i2", description: "Biotique Sunscreen SPF 50", qty: 1, unitPrice: 340, total: 340 }],
    subtotal: 1230, tax: 221, total: 1451, paymentMode: "UPI", source: "generated", date: d(42),
  },
  {
    id: "dr-015", merchant: "OYO Rooms", address: "OYO 12345, Connaught Place, New Delhi", category: "Travel",
    items: [{ id: "i1", description: "Deluxe Room — 2 Nights", qty: 2, unitPrice: 1499, total: 2998 }],
    subtotal: 2998, tax: 540, total: 3538, paymentMode: "Credit Card", source: "parsed", date: d(48),
  },
];

export async function seedDatabase(): Promise<void> {
  const USER_DATES: Record<string, Date> = {
    "admin-001": new Date("2024-12-01T09:00:00Z"),
    "demo-001":  new Date("2025-01-15T10:30:00Z"),
  };

  for (const u of SEED_USERS) {
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, u.email));
    if (!existing) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      const createdAt = USER_DATES[u.id] ?? new Date();
      await db.insert(usersTable).values({ id: u.id, name: u.name, email: u.email, passwordHash, role: u.role, plan: u.plan, createdAt, updatedAt: createdAt });
      logger.info({ email: u.email }, "Seeded user");
    }
  }

  for (const r of DEMO_RECEIPTS) {
    const [existing] = await db.select().from(receiptsTable).where(eq(receiptsTable.id, r.id));
    if (!existing) {
      const createdAt = new Date(r.date);
      await db.insert(receiptsTable).values({
        id: r.id,
        userId: "demo-001",
        data: {
          id: r.id, date: r.date, merchant: r.merchant, address: r.address,
          category: r.category, items: r.items, subtotal: r.subtotal,
          tax: r.tax, total: r.total, paymentMode: r.paymentMode, source: r.source,
          createdAt: createdAt.toISOString(),
        },
        createdAt,
      });
      logger.info({ id: r.id, merchant: r.merchant }, "Seeded demo receipt");
    }
  }
}
