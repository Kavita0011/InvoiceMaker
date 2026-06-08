import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/admin/users", requireAdmin, async (_req, res): Promise<void> => {
  const users = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
      plan: usersTable.plan,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable);
  res.json(users);
});

router.patch("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { plan, role } = req.body as { plan?: string; role?: string };
  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (plan) updates.plan = plan;
  if (role) updates.role = role;
  if (!Object.keys(updates).length) {
    res.status(400).json({ error: "Nothing to update" });
    return;
  }
  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, rawId)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, plan: user.plan, createdAt: user.createdAt });
});

export default router;
