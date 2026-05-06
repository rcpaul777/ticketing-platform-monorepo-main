import { db, events, bookings } from "./index";

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 7; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function setEventTime(baseDate: Date, hour: number, minute: number): Date {
  const d = new Date(baseDate);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function recentMinutes(minutesAgo: number): Date {
  return new Date(Date.now() - minutesAgo * 60 * 1000);
}

export async function seed() {
  console.log("Seeding database...");
  await db.delete(bookings);
  await db.delete(events);

  const now = new Date();
  const day = 24 * 60 * 60 * 1000;

  const thresholds = {
    timeBased: [{ days: 30, adjustment: 0 }, { days: 7, adjustment: 0.2 }, { days: 1, adjustment: 0.5 }],
    demandBased: [{ bookingsPerHour: 10, adjustment: 0.15 }],
    inventoryBased: [{ remainingPercent: 20, adjustment: 0.25 }],
  };

  const seededEvents = await db.insert(events).values([
    {
      id: generateId(),
      name: "Stand-up Comedy Tonight",
      date: setEventTime(new Date(now.getTime() + 1 * day), 20, 0),
      venue: "Downtown Comedy Club",
      description: "An intimate night of stand-up comedy with headliner Marcus Chen. Cash bar and table seating available.",
      totalTickets: 80,
      bookedTickets: 72,
      basePrice: "25.00",
      currentPrice: "25.00",
      floorPrice: "15.00",
      ceilingPrice: "80.00",
      pricingRules: {
        timeBased: { thresholds: thresholds.timeBased },
        demandBased: { thresholds: thresholds.demandBased },
        inventoryBased: { thresholds: thresholds.inventoryBased },
      },
    },
    {
      id: generateId(),
      name: "Jazz Night - Miles Tribute",
      date: setEventTime(new Date(now.getTime() + 3 * day), 20, 0),
      venue: "Blue Note Jazz Club, Greenwich Village",
      description: "A tribute to Miles Davis performed by the award-winning Sebastian Cole Quartet. Wine and small plates available.",
      totalTickets: 150,
      bookedTickets: 40,
      basePrice: "45.00",
      currentPrice: "45.00",
      floorPrice: "30.00",
      ceilingPrice: "120.00",
      pricingRules: {
        timeBased: { thresholds: thresholds.timeBased },
        demandBased: { thresholds: thresholds.demandBased },
        inventoryBased: { thresholds: thresholds.inventoryBased },
      },
    },
    {
      id: generateId(),
      name: "The Velvet Echo - Indie Rock Concert",
      date: setEventTime(new Date(now.getTime() + 5 * day), 19, 30),
      venue: "The Fillmore, San Francisco",
      description: "The Velvet Echo brings their new album 'Neon Horizons' to life with a full live band experience. VIP meet-and-greet upgrades available at the door.",
      totalTickets: 200,
      bookedTickets: 170,
      basePrice: "50.00",
      currentPrice: "50.00",
      floorPrice: "30.00",
      ceilingPrice: "150.00",
      pricingRules: {
        timeBased: { thresholds: thresholds.timeBased },
        demandBased: { thresholds: thresholds.demandBased },
        inventoryBased: { thresholds: thresholds.inventoryBased },
      },
    },
    {
      id: generateId(),
      name: "Bay Area Food & Wine Festival",
      date: setEventTime(new Date(now.getTime() + 10 * day), 12, 0),
      venue: "Fort Mason Center, San Francisco",
      description: "Over 50 local restaurants and wineries under one roof. Includes tastings, cooking demos, and live acoustic music.",
      totalTickets: 400,
      bookedTickets: 360,
      basePrice: "60.00",
      currentPrice: "60.00",
      floorPrice: "40.00",
      ceilingPrice: "180.00",
      pricingRules: {
        timeBased: { thresholds: thresholds.timeBased },
        demandBased: { thresholds: thresholds.demandBased },
        inventoryBased: { thresholds: thresholds.inventoryBased },
      },
    },
    {
      id: generateId(),
      name: "TechForward Summit 2026",
      date: setEventTime(new Date(now.getTime() + 25 * day), 9, 0),
      venue: "Moscone Center, San Francisco",
      description: "Two-day technology conference featuring keynote speakers from leading tech companies, hands-on workshops, and networking events.",
      totalTickets: 1000,
      bookedTickets: 100,
      basePrice: "199.00",
      currentPrice: "199.00",
      floorPrice: "100.00",
      ceilingPrice: "500.00",
      pricingRules: {
        timeBased: { thresholds: thresholds.timeBased },
        demandBased: { thresholds: thresholds.demandBased },
        inventoryBased: { thresholds: thresholds.inventoryBased },
      },
    },
    {
      id: generateId(),
      name: "Phantom of the Opera - Broadway Revival",
      date: setEventTime(new Date(now.getTime() + 60 * day), 19, 0),
      venue: "Majestic Theatre, New York",
      description: "The iconic musical returns with a brand new cast and stunning set design. A once-in-a-generation theatrical experience.",
      totalTickets: 300,
      bookedTickets: 150,
      basePrice: "120.00",
      currentPrice: "120.00",
      floorPrice: "80.00",
      ceilingPrice: "350.00",
      pricingRules: {
        timeBased: { thresholds: thresholds.timeBased },
        demandBased: { thresholds: thresholds.demandBased },
        inventoryBased: { thresholds: thresholds.inventoryBased },
      },
    },
  ]).returning();

  console.log(`Inserted ${seededEvents.length} events`);

  // Seed recent bookings to demonstrate demand adjustment for specific events
  const velvetEchoEvent = seededEvents.find(e => e.name.includes("Velvet Echo"));
  const techSummitEvent = seededEvents.find(e => e.name.includes("TechForward"));

  if (velvetEchoEvent) {
    // 15 bookings in the last hour for demand scenario (triggers 15% raw demand adjustment)
    const recentBookings = [];
    for (let i = 0; i < 15; i++) {
      recentBookings.push({
        id: generateId(),
        eventId: velvetEchoEvent.id,
        userEmail: `buyer${i}@example.com`,
        quantity: 2,
        pricePaid: "100.00",
        bookedAt: recentMinutes(Math.floor(Math.random() * 50) + 5),
      });
    }
    await db.insert(bookings).values(recentBookings);
    console.log(`Seeded ${recentBookings.length} recent bookings for The Velvet Echo (demand scenario)`);
  }

  if (techSummitEvent) {
    // 12 bookings in the last hour for demand scenario
    const recentBookings = [];
    for (let i = 0; i < 12; i++) {
      recentBookings.push({
        id: generateId(),
        eventId: techSummitEvent.id,
        userEmail: `attendee${i}@techcorp.com`,
        quantity: 1,
        pricePaid: "199.00",
        bookedAt: recentMinutes(Math.floor(Math.random() * 45) + 2),
      });
    }
    await db.insert(bookings).values(recentBookings);
    console.log(`Seeded ${recentBookings.length} recent bookings for TechForward Summit (demand scenario)`);
  }

  console.log("Seeding complete!");
}

export async function seedIfEmpty() {
  const result = await db.select().from(events).limit(1);
  if (result.length === 0) {
    await seed();
  }
}
