import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { logger } from "../lib/logger.js";

const SEED_USERS = [
  { id: "admin-001", name: "Admin", email: "admin@receiptai.com", password: "admin123", role: "admin", plan: "business" },
  { id: "demo-001",  name: "Arjun Mehta", email: "demo@receiptai.com", password: "demo123", role: "user", plan: "pro" },
];

export async function seedDatabase(): Promise<void> {
  for (const u of SEED_USERS) {
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, u.email));
    if (!existing) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      await db.insert(usersTable).values({ id: u.id, name: u.name, email: u.email, passwordHash, role: u.role, plan: u.plan });
      logger.info({ email: u.email }, "Seeded user");
    }
  }
}
