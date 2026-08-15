import { Router } from "express";
import { db } from "../db/index.ts";
import { users, orders, services, activityLogs, notifications } from "../db/schema.ts";
import { eq, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "./middleware.ts";

export const ordersRouter = Router();

ordersRouter.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { serviceId, target, quantity } = req.body;

  try {
    const serviceRes = await db
      .select()
      .from(services)
      .where(eq(services.id, parseInt(serviceId)));
    
    if (serviceRes.length === 0) {
      return res.status(400).json({ error: "Service not found" });
    }

    const service = serviceRes[0];

    if (service.status !== "active") {
      return res.status(400).json({ error: "Service is disabled" });
    }

    if (quantity < service.minQuantity || quantity > service.maxQuantity) {
      return res.status(400).json({ error: "Invalid quantity" });
    }

    // Price is derived from backend securely
    const unitPrice = parseFloat(service.price as string);
    const totalPrice = (unitPrice / 1000) * quantity; // assuming price is per 1000

    const userRes = await db.select().from(users).where(eq(users.id, req.user!.id));
    const user = userRes[0];

    const currentBalance = parseFloat(user.balance as string);
    if (currentBalance < totalPrice) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    // Deduct balance
    const newBalance = (currentBalance - totalPrice).toFixed(2);
    await db
      .update(users)
      .set({ balance: newBalance })
      .where(eq(users.id, user.id));

    const insertResult = await db
      .insert(orders)
      .values({
        userId: user.id,
        serviceId: service.id,
        target,
        quantity,
        price: totalPrice.toFixed(2),
        status: "Pending",
      })
      .returning();

    const order = insertResult[0];

    await db.insert(activityLogs).values({
      userId: user.id,
      event: "ORDER_CREATED",
      device: req.headers["user-agent"] || "unknown",
    });

    await db.insert(notifications).values({
      userId: null, // Global admin notification if userId is null, or we can use another method
      type: "order",
      title: "New Order Placed",
      message: `Order #${order.id} placed by ${user.username}`,
    });

    // Notify admins via Socket.IO
    const io = req.app.get("io");
    if (io) {
      io.to("admins").emit("admin_notification", {
        type: "new_order",
        orderId: order.id,
        username: user.username,
        platform: service.platform,
        service: service.name,
        quantity,
        price: totalPrice.toFixed(2),
      });
    }

    res.json({ orderId: order.id, message: "Order placed successfully" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

ordersRouter.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userOrders = await db
      .select({
        id: orders.id,
        platform: services.platform,
        service: services.name,
        target: orders.target,
        quantity: orders.quantity,
        price: orders.price,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(services, eq(orders.serviceId, services.id))
      .where(eq(orders.userId, req.user!.id))
      .orderBy(desc(orders.createdAt));

    res.json(userOrders);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

ordersRouter.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderDetails = await db
      .select({
        id: orders.id,
        platform: services.platform,
        service: services.name,
        target: orders.target,
        quantity: orders.quantity,
        price: orders.price,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(services, eq(orders.serviceId, services.id))
      .where(eq(orders.id, parseInt(req.params.id)));

    if (orderDetails.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(orderDetails[0]);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});
