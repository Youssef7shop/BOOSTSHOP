import { Router } from "express";
import { db } from "../db/index.ts";
import { services } from "../db/schema.ts";
import { eq } from "drizzle-orm";

export const servicesRouter = Router();

servicesRouter.get("/", async (req, res) => {
  try {
    const activeServices = await db
      .select()
      .from(services)
      .where(eq(services.status, "active"));
    res.json(activeServices);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});
