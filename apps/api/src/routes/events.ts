import { Router } from "express";
import { db } from "@repo/database";
import { events, bookings } from "@repo/database/src/schema";
import { eq } from "drizzle-orm";
import { calculatePrice, getWeights } from "@repo/pricing";
import { cacheGet, cacheSet, cacheDel } from "../cache";

const router = Router();

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 7; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

router.get("/", async (req, res) => {
  try {
    const cached = await cacheGet("events:list");
    if (cached) {
      return res.json(cached);
    }

    const eventsList = await db.select().from(events).orderBy(events.date);
    const weights = getWeights();
    
    const eventsWithDetails = eventsList.map((event) => {
      const remaining = event.totalTickets - event.bookedTickets;
      const rules = event.pricingRules as any;
      const thresholds = {
        timeBased: rules.timeBased.thresholds,
        demandBased: rules.demandBased.thresholds,
        inventoryBased: rules.inventoryBased.thresholds,
      };
      const priceBreakdown = calculatePrice(
        parseFloat(event.basePrice),
        parseFloat(event.floorPrice),
        parseFloat(event.ceilingPrice),
        thresholds,
        weights,
        event.date,
        0,
        event.totalTickets,
        event.bookedTickets
      );
      return {
        ...event,
        remaining,
        currentPrice: priceBreakdown.finalPrice.toFixed(2),
        priceBreakdown,
      };
    });
    
    await cacheSet("events:list", eventsWithDetails, 15);
    res.json(eventsWithDetails);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const cached = await cacheGet(`events:${id}`);
    if (cached) {
      return res.json(cached);
    }

    const eventList = await db.select().from(events).where(eq(events.id, id));
    
    if (eventList.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    
    const event = eventList[0]!;
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentBookings = await db.select().from(bookings).where(
      eq(bookings.eventId, id)
    );
    const bookingsInLastHour = recentBookings.filter(
      (b) => b.bookedAt && b.bookedAt >= oneHourAgo
    ).length;
    
    const rules = event.pricingRules as any;
    const weights = getWeights();
    const thresholds = {
      timeBased: rules.timeBased.thresholds,
      demandBased: rules.demandBased.thresholds,
      inventoryBased: rules.inventoryBased.thresholds,
    };
    
    const priceBreakdown = calculatePrice(
      parseFloat(event.basePrice),
      parseFloat(event.floorPrice),
      parseFloat(event.ceilingPrice),
      thresholds,
      weights,
      event.date,
      bookingsInLastHour,
      event.totalTickets,
      event.bookedTickets
    );
    
    const remaining = event.totalTickets - event.bookedTickets;
    
    const response = {
      ...event,
      remaining,
      priceBreakdown,
    };
    
    await cacheSet(`events:${id}`, response, 10);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch event" });
  }
});

router.post("/", async (req, res) => {
  try {
    const apiKey = req.headers["x-api-key"];
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const { name, date, venue, description, totalTickets, basePrice, floorPrice, ceilingPrice, pricingRules } = req.body;
    
    const rules = pricingRules || {
      timeBased: { thresholds: [{ days: 30, adjustment: 0 }, { days: 7, adjustment: 0.2 }, { days: 1, adjustment: 0.5 }] },
      demandBased: { thresholds: [{ bookingsPerHour: 10, adjustment: 0.15 }] },
      inventoryBased: { thresholds: [{ remainingPercent: 20, adjustment: 0.25 }] },
    };
    
    const result = await db.insert(events).values({
      id: generateId(),
      name,
      date: new Date(date),
      venue,
      description,
      totalTickets,
      bookedTickets: 0,
      basePrice: basePrice.toString(),
      currentPrice: basePrice.toString(),
      floorPrice: floorPrice.toString(),
      ceilingPrice: ceilingPrice.toString(),
      pricingRules: rules,
    }).returning();
    
    await cacheDel("events:*");
    res.status(201).json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to create event" });
  }
});

export default router;
