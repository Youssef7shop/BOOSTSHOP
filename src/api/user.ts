import { Router } from "express";
import { db } from "../db/index.ts";
import { users, orders, notifications } from "../db/schema.ts";
import { eq, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "./middleware.ts";

export const userRouter = Router();

userRouter.get("/dashboard", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, req.user!.id));

    const totalOrders = userOrders.length;
    const pendingOrders = userOrders.filter((o) => o.status === "Pending").length;
    const processingOrders = userOrders.filter((o) => o.status === "Processing").length;
    const completedOrders = userOrders.filter((o) => o.status === "Completed").length;

    res.json({
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

export const notificationsRouter = Router();

notificationsRouter.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userNotifs = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, req.user!.id))
      .orderBy(desc(notifications.createdAt));
    res.json(userNotifs);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

notificationsRouter.put("/:id/read", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, parseInt(req.params.id)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});
