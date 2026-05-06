import { db, events, bookings } from "./index";

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 7; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function localEventDate(daysFromNow: number, hour: number, minute: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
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

  const thresholds = {
    timeBased: [{ days: 30, adjustment: 0 }, { days: 7, adjustment: 0.2 }, { days: 1, adjustment: 0.5 }],
    demandBased: [{ bookingsPerHour: 10, adjustment: 0.15 }],
    inventoryBased: [{ remainingPercent: 20, adjustment: 0.25 }],
  };

  const seededEvents = await db.insert(events).values([
    {
      id: generateId(),
      name: "Stand-up Comedy Night",
      date: localEventDate(1, 20, 0),
      venue: "Downtown Comedy Club, 123 Main St",
      description: "An intimate evening of laughter with headliner Marcus Chen, fresh off his Comedy Central special. Featuring openers Riley Park and The Unnamed Duo. Doors at 7 PM, show starts at 8 PM. Full bar and kitchen available — try the signature 'Laugh Track' cocktail.",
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
      name: "Jazz Night: Kind of Blue Tribute",
      date: localEventDate(3, 19, 30),
      venue: "Blue Note Jazz Club, 131 W 3rd St, Greenwich Village, NYC",
      description: "The award-winning Sebastian Cole Quartet performs an evening dedicated to Miles Davis' masterpiece. Expect deep cuts from the album alongside Cole's original compositions inspired by the modal jazz era. Premium table seating includes complimentary wine and tapas. Show runs approximately 2 hours with one intermission.",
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
      name: "The Velvet Echo — Neon Horizons Tour",
      date: localEventDate(5, 20, 0),
      venue: "The Fillmore, 1805 Geary Blvd, San Francisco",
      description: "Indie rock favorites The Velvet Echo bring their critically acclaimed album 'Neon Horizons' to life with a full live band experience. Special guest opener: Luna Waves. General admission standing room with balcony seating available for VIP ticket holders. Merch booth opens 90 minutes before doors. Age 16+ event.",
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
      date: localEventDate(10, 11, 0),
      venue: "Fort Mason Center, Building A, San Francisco",
      description: "A culinary celebration featuring over 50 local restaurants and Bay Area wineries. Includes unlimited tastings from participating vendors, live cooking demonstrations by Chef Maria Gonzalez, acoustic sets by The Harbor Collective, and a dedicated kids' zone. General admission includes 20 tasting tokens. VIP pass includes reserved lounge seating and 50 tokens.",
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
      date: localEventDate(25, 9, 0),
      venue: "Moscone Center, 747 Howard St, San Francisco",
      description: "The premier technology conference of the year. Two full days of keynotes from industry leaders at Google, Stripe, and Anthropic, plus 40+ hands-on workshops covering AI/ML, cloud infrastructure, developer tools, and cybersecurity. Includes lunch both days, networking reception on Day 1, and access to the career fair. Early bird pricing ends June 1.",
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
      name: "The Phantom of the Opera — 2026 Revival",
      date: localEventDate(60, 19, 0),
      venue: "Majestic Theatre, 245 W 44th St, New York",
      description: "Andrew Lloyd Webber's legendary musical returns to Broadway with a stunning new production. Featuring a completely redesigned chandelier sequence, new choreography by Jennifer Weber, and an ensemble cast led by Elena Vasquez as Christine and David Okafor as the Phantom. Running time: 2 hours 30 minutes with one intermission. Recommended for ages 8+.",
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

  const velvetEchoEvent = seededEvents.find(e => e.name.includes("Velvet Echo"));
  const techSummitEvent = seededEvents.find(e => e.name.includes("TechForward"));

  if (velvetEchoEvent) {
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
