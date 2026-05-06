import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { redis } from "./cache";
import { db } from "@repo/database";
import { sql } from "drizzle-orm";
import { seedIfEmpty } from "@repo/database/src/seed";
import eventRoutes from "./routes/events";
import bookingRoutes from "./routes/bookings";
import analyticsRoutes from "./routes/analytics";
import seedRoutes from "./routes/seed";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/events", eventRoutes);
app.use("/bookings", bookingRoutes);
app.use("/analytics", analyticsRoutes);
app.use("/seed", seedRoutes);

app.get("/health", async (req, res) => {
  let redisStatus = "disconnected";
  try {
    await redis.ping();
    redisStatus = "connected";
  } catch {
  }
  res.json({ status: "ok", redis: redisStatus });
});

async function createTables() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "events" (
      "id" varchar(7) PRIMARY KEY NOT NULL,
      "name" varchar(255) NOT NULL,
      "date" timestamp NOT NULL,
      "venue" varchar(255) NOT NULL,
      "description" text,
      "total_tickets" integer NOT NULL,
      "booked_tickets" integer DEFAULT 0 NOT NULL,
      "base_price" numeric(10, 2) NOT NULL,
      "current_price" numeric(10, 2) NOT NULL,
      "floor_price" numeric(10, 2) NOT NULL,
      "ceiling_price" numeric(10, 2) NOT NULL,
      "pricing_rules" jsonb DEFAULT '{"timeBased":{"thresholds":[]},"demandBased":{"thresholds":[]},"inventoryBased":{"thresholds":[]}}'::jsonb NOT NULL,
      "created_at" timestamp DEFAULT now(),
      "updated_at" timestamp DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "bookings" (
      "id" varchar(7) PRIMARY KEY NOT NULL,
      "event_id" varchar(7) NOT NULL REFERENCES "events"("id"),
      "user_email" varchar(255) NOT NULL,
      "quantity" integer NOT NULL,
      "price_paid" numeric(10, 2) NOT NULL,
      "booked_at" timestamp DEFAULT now()
    );
  `);
  console.log("Schema setup complete!");
}

async function start() {
  try {
    await redis.connect();
    console.log("Redis connected");
  } catch {
    console.log("Redis not available, running without cache");
  }

  try {
    await createTables();
    await seedIfEmpty();
    console.log("Database ready");
  } catch (e) {
    console.error("Database setup failed:", e);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`API server running on port ${PORT}`);
  });
}

if (require.main === module) {
  start();
}

export default app;
