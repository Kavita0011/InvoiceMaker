import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, invoicesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/invoices", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.userId, req.jwtUser!.userId));
  res.json(rows.map((r) => r.data));
});

router.post("/invoices", requireAuth, async (req, res): Promise<void> => {
  const data = req.body as Record<string, unknown>;
  if (!data || typeof data !== "object") {
    res.status(400).json({ error: "Invoice data required" });
    return;
  }
  const id = (data.id as string) ?? `inv_${Date.now()}`;
  const [row] = await db
    .insert(invoicesTable)
    .values({ id, userId: req.jwtUser!.userId, data })
    .onConflictDoUpdate({ target: invoicesTable.id, set: { data } })
    .returning();
  res.status(201).json(row.data);
});

router.delete("/invoices/:id", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [deleted] = await db
    .delete(invoicesTable)
    .where(and(eq(invoicesTable.id, rawId), eq(invoicesTable.userId, req.jwtUser!.userId)))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
