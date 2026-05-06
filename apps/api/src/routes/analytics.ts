import { Router } from "express";
import { db } from "@repo/database";
import { events, bookings } from "@repo/database/src/schema";
import { eq } from "drizzle-orm";
import { calculatePrice } from "@repo/pricing";

const router = Router();

router.get("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const eventList = await db.select().from(events).where(eq(events.id, id));
    
    if (eventList.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    
    const event = eventList[0]!;
    const eventBookings = await db.select().from(bookings).where(eq(bookings.eventId, id));
    
    const totalSold = event.bookedTickets;
    const revenue = eventBookings.reduce((sum, b) => sum + parseFloat(b.pricePaid), 0);
    const averagePrice = totalSold > 0 ? revenue / totalSold : 0;
    const remaining = event.totalTickets - totalSold;
    
    res.json({
      eventId: id,
      totalSold,
      revenue: revenue.toFixed(2),
      averagePrice: averagePrice.toFixed(2),
      remaining,
      totalTickets: event.totalTickets,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch event analytics" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const allEvents = await db.select().from(events);
    const allBookings = await db.select().from(bookings);
    
    const totalEvents = allEvents.length;
    const totalBookings = allBookings.length;
    const totalRevenue = allBookings.reduce((sum, b) => sum + parseFloat(b.pricePaid), 0);
    const totalTicketsSold = allEvents.reduce((sum, e) => sum + e.bookedTickets, 0);
    const totalTicketsAvailable = allEvents.reduce((sum, e) => sum + e.totalTickets, 0);
    
    res.json({
      totalEvents,
      totalBookings,
      totalRevenue: totalRevenue.toFixed(2),
      totalTicketsSold,
      totalTicketsAvailable,
      occupancyRate: totalTicketsAvailable > 0 ? ((totalTicketsSold / totalTicketsAvailable) * 100).toFixed(2) : "0.00",
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch summary analytics" });
  }
});

export default router;
