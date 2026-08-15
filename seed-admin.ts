import { db } from "./src/db/index.ts";
import { users } from "./src/db/schema.ts";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

async function seedAdmin() {
  const email = "admin@example.com";
  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    console.log("Admin already exists. Username: admin, Password: password123");
    return;
  }
  
  const passwordHash = await bcrypt.hash("password123", 10);
  await db.insert(users).values({
    username: "admin",
    email: email,
    passwordHash: passwordHash,
    role: "admin",
    balance: "999999.00",
  });
  console.log("Admin seeded. Email: admin@example.com, Password: password123");
}
seedAdmin().catch(console.error).finally(() => process.exit(0));
