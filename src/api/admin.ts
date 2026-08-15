import { Router } from "express";
import { db } from "../db/index.ts";
import { users, orders, services, activityLogs, payments } from "../db/schema.ts";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireAdmin, AuthRequest } from "./middleware.ts";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/dashboard", async (req: AuthRequest, res) => {
  try {
    const allUsers = await db.select().from(users);
    const allOrders = await db.select().from(orders);

    const totalUsers = allUsers.length;
    const newUsers = allUsers.filter((u) => u.createdAt && new Date(u.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length;
    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter((o) => o.status === "Pending").length;
    const processingOrders = allOrders.filter((o) => o.status === "Processing").length;
    const completedOrders = allOrders.filter((o) => o.status === "Completed").length;
    
    let revenue = 0;
    allOrders.forEach((o) => {
      if (o.status === "Completed") revenue += parseFloat(o.price as string);
    });

    const recentOrders = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(5);
    const recentUsers = await db.select().from(users).orderBy(desc(users.createdAt)).limit(5);
    const recentActivity = await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(5);

    res.json({
      totalUsers,
      newUsers,
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      revenue,
      recentOrders,
      recentUsers,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.get("/users", async (req, res) => {
  try {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    res.json(allUsers);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.put("/users/:id", async (req, res) => {
  try {
    const { status, balance } = req.body;
    await db
      .update(users)
      .set({ status, balance })
      .where(eq(users.id, parseInt(req.params.id)));
    
    await db.insert(activityLogs).values({
      userId: parseInt(req.params.id),
      event: status === "suspended" ? "USER_SUSPENDED" : "USER_UPDATED",
      device: "admin_panel",
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.get("/orders", async (req, res) => {
  try {
    const allOrders = await db
      .select({
        id: orders.id,
        username: users.username,
        platform: services.platform,
        service: services.name,
        target: orders.target,
        quantity: orders.quantity,
        price: orders.price,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .leftJoin(services, eq(orders.serviceId, services.id))
      .orderBy(desc(orders.createdAt));

    res.json(allOrders);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.put("/orders/:id", async (req, res) => {
  try {
    const { status } = req.body;
    await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, parseInt(req.params.id)));
    
    await db.insert(activityLogs).values({
      userId: null,
      event: "ORDER_STATUS_CHANGED",
      device: "admin_panel",
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.get("/services", async (req, res) => {
  try {
    const allServices = await db.select().from(services);
    res.json(allServices);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.post("/services", async (req, res) => {
  try {
    const { platform, name, description, price, minQuantity, maxQuantity } = req.body;
    await db.insert(services).values({
      platform,
      name,
      description,
      price,
      minQuantity,
      maxQuantity,
    });
    
    await db.insert(activityLogs).values({
      userId: null,
      event: "SERVICE_CREATED",
      device: "admin_panel",
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.put("/services/:id", async (req, res) => {
  try {
    const { platform, name, description, price, minQuantity, maxQuantity, status } = req.body;
    await db
      .update(services)
      .set({ platform, name, description, price, minQuantity, maxQuantity, status })
      .where(eq(services.id, parseInt(req.params.id)));
    
    await db.insert(activityLogs).values({
      userId: null,
      event: "SERVICE_UPDATED",
      device: "admin_panel",
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.get("/payments", async (req, res) => {
  try {
    const allPayments = await db.select().from(payments);
    res.json(allPayments);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.get("/activity-logs", async (req, res) => {
  try {
    const logs = await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt));
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});
