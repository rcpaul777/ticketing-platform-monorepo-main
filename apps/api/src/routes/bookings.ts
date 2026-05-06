import { Router } from "express";
import { db } from "@repo/database";
import { events, bookings } from "@repo/database/src/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { calculatePrice, getWeights } from "@repo/pricing";
import { cacheDel } from "../cache";

const router = Router();

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 7; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

router.post("/", async (req, res) => {
  try {
    const { eventId, userEmail, quantity } = req.body;
    
    if (!eventId || !userEmail || !quantity) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    await db.transaction(async (tx) => {
      const eventList = await tx.select().from(events).where(eq(events.id, eventId)).for("update");
      
      if (eventList.length === 0) {
        throw new Error("Event not found");
      }
      
      const event = eventList[0]!;
      const remaining = event.totalTickets - event.bookedTickets;
      
      if (quantity > remaining) {
        throw new Error("Not enough tickets available");
      }
      
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentBookings = await tx.select().from(bookings).where(
        and(eq(bookings.eventId, eventId), gte(bookings.bookedAt, oneHourAgo))
      );
      const bookingsInLastHour = recentBookings.length;
      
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
      
      const totalPrice = (priceBreakdown.finalPrice * quantity).toFixed(2);
      
      const bookingResult = await tx.insert(bookings).values({
        id: generateId(),
        eventId,
        userEmail,
        quantity,
        pricePaid: totalPrice,
      }).returning();
      
      await tx.update(events).set({
        bookedTickets: event.bookedTickets + quantity,
        currentPrice: priceBreakdown.finalPrice.toFixed(2),
        updatedAt: new Date(),
      }).where(eq(events.id, eventId));
      
      await cacheDel("events:*");
      
      res.status(201).json({
        ...bookingResult[0],
        priceBreakdown,
      });
    });
  } catch (error: any) {
    console.error("Booking error:", error);
    console.error("Error stack:", error.stack);
    if (error.message === "Event not found") {
      return res.status(404).json({ error: "Event not found" });
    }
    if (error.message === "Not enough tickets available") {
      return res.status(400).json({ error: "Not enough tickets available" });
    }
    res.status(500).json({ error: `Failed to create booking: ${error.message}` });
  }
});

router.get("/", async (req, res) => {
  try {
    const { eventId } = req.query;
    
    let bookingList;
    if (eventId) {
      bookingList = await db.select().from(bookings).where(eq(bookings.eventId, eventId as string)).orderBy(desc(bookings.bookedAt));
    } else {
      bookingList = await db.select().from(bookings).orderBy(desc(bookings.bookedAt));
    }
    
    res.json(bookingList);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const bookingList = await db.select().from(bookings).where(eq(bookings.id, id));
    
    if (bookingList.length === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }
    
    const booking = bookingList[0]!;
    const eventList = await db.select().from(events).where(eq(events.id, booking.eventId));
    const event = eventList[0]!;
    
    const pricePerTicket = parseFloat(booking.pricePaid) / booking.quantity;
    const currentPrice = parseFloat(event.currentPrice);
    
    res.json({
      ...booking,
      event: {
        name: event.name,
        date: event.date,
        venue: event.venue,
      },
      pricePerTicket,
      currentPrice,
      priceDifference: currentPrice - pricePerTicket,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch booking" });
  }
});

export default router;
