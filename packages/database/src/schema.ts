import { pgTable, serial, varchar, integer, numeric, text, timestamp, jsonb, primaryKey } from "drizzle-orm/pg-core";

export const events = pgTable("events", {
  id: varchar("id", { length: 7 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  date: timestamp("date").notNull(),
  venue: varchar("venue", { length: 255 }).notNull(),
  description: text("description"),
  totalTickets: integer("total_tickets").notNull(),
  bookedTickets: integer("booked_tickets").notNull().default(0),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  currentPrice: numeric("current_price", { precision: 10, scale: 2 }).notNull(),
  floorPrice: numeric("floor_price", { precision: 10, scale: 2 }).notNull(),
  ceilingPrice: numeric("ceiling_price", { precision: 10, scale: 2 }).notNull(),
  pricingRules: jsonb("pricing_rules").notNull().default({
    timeBased: { thresholds: [] },
    demandBased: { thresholds: [] },
    inventoryBased: { thresholds: [] },
  }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id", { length: 7 }).primaryKey(),
  eventId: varchar("event_id", { length: 7 }).references(() => events.id).notNull(),
  userEmail: varchar("user_email", { length: 255 }).notNull(),
  quantity: integer("quantity").notNull(),
  pricePaid: numeric("price_paid", { precision: 10, scale: 2 }).notNull(),
  bookedAt: timestamp("booked_at").defaultNow(),
});
