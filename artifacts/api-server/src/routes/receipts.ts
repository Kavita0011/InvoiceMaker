import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, receiptsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/receipts", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(receiptsTable)
    .where(eq(receiptsTable.userId, req.jwtUser!.userId));
  res.json(rows.map((r) => r.data));
});

router.post("/receipts", requireAuth, async (req, res): Promise<void> => {
  const data = req.body as Record<string, unknown>;
  if (!data || typeof data !== "object") {
    res.status(400).json({ error: "Receipt data required" });
    return;
  }
  const id = (data.id as string) ?? `rec_${Date.now()}`;
  const [row] = await db
    .insert(receiptsTable)
    .values({ id, userId: req.jwtUser!.userId, data })
    .onConflictDoUpdate({ target: receiptsTable.id, set: { data } })
    .returning();
  res.status(201).json(row.data);
});

router.delete("/receipts/:id", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [deleted] = await db
    .delete(receiptsTable)
    .where(and(eq(receiptsTable.id, rawId), eq(receiptsTable.userId, req.jwtUser!.userId)))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Receipt not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
