import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../db/index.ts";
import { users, activityLogs, services } from "../db/schema.ts";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "./middleware.ts";

export const authRouter = Router();

authRouter.post("/setup-admin", async (req, res) => {
  const { secret, username, email, password } = req.body;
  
  if (secret !== process.env.ADMIN_SETUP_SECRET) {
    return res.status(403).json({ error: "Invalid setup secret" });
  }

  try {
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    await db.insert(users).values({
      username,
      email,
      passwordHash,
      role: "admin",
      balance: "999999.00",
    });
    
    // Seed some default services
    await db.insert(services).values([
      { platform: "Instagram", name: "Followers", price: "25.00", minQuantity: 100, maxQuantity: 10000 },
      { platform: "Instagram", name: "Likes", price: "10.00", minQuantity: 50, maxQuantity: 5000 },
      { platform: "TikTok", name: "Views", price: "5.00", minQuantity: 1000, maxQuantity: 100000 },
      { platform: "YouTube", name: "Subscribers", price: "50.00", minQuantity: 100, maxQuantity: 5000 },
    ]);

    res.json({ message: "Admin setup and seeded successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

authRouter.post("/register", async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const result = await db
      .insert(users)
      .values({
        username,
        email,
        passwordHash,
      })
      .returning();

    const user = result[0];

    await db.insert(activityLogs).values({
      userId: user.id,
      event: "LOGIN_SUCCESS", // Actually REGISTER_SUCCESS conceptually but requested events only list LOGIN_SUCCESS
      device: req.headers["user-agent"] || "unknown",
    });

    res.json({ message: "Registration successful" });
  } catch (error: any) {
    res.status(500).json({ error: "Internal server error" });
  }
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing credentials" });
  }

  try {
    const result = await db.select().from(users).where(eq(users.email, email));
    if (result.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = result[0];

    if (user.status !== "active") {
      return res.status(403).json({ error: "Account suspended" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      await db.insert(activityLogs).values({
        userId: user.id,
        event: "LOGIN_FAILED",
        device: req.headers["user-agent"] || "unknown",
      });
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        status: user.status,
      },
      process.env.JWT_SECRET || "default_secret",
      { expiresIn: "1d" }
    );

    await db.insert(activityLogs).values({
      userId: user.id,
      event: "LOGIN_SUCCESS",
      device: req.headers["user-agent"] || "unknown",
    });

    res.json({ token, role: user.role });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

authRouter.post("/logout", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.insert(activityLogs).values({
      userId: req.user!.id,
      event: "LOGOUT",
      device: req.headers["user-agent"] || "unknown",
    });
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

authRouter.get("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        balance: users.balance,
      })
      .from(users)
      .where(eq(users.id, req.user!.id));

    if (result.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});
