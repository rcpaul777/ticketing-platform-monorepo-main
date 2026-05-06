import request from "supertest";
import app from "./index";

describe("Booking Flow Integration", () => {
  let eventId: string;

  beforeAll(async () => {
    const eventRes = await request(app)
      .post("/events")
      .set("x-api-key", process.env.ADMIN_API_KEY || "test-key")
      .send({
        name: "Integration Test Event",
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        venue: "Test Venue",
        description: "Test event for integration",
        totalTickets: 100,
        basePrice: "50.00",
        floorPrice: "30.00",
        ceilingPrice: "150.00",
      });
    eventId = eventRes.body.id;
  });

  it("creates a booking and updates inventory", async () => {
    const bookingRes = await request(app)
      .post("/bookings")
      .send({ eventId, userEmail: "test@test.com", quantity: 2 });

    expect(bookingRes.status).toBe(201);
    expect(bookingRes.body.eventId).toBe(eventId);
    expect(bookingRes.body.userEmail).toBe("test@test.com");
    expect(bookingRes.body.quantity).toBe(2);
    expect(bookingRes.body.pricePaid).toBeDefined();
    expect(bookingRes.body.priceBreakdown).toBeDefined();
  });

  it("returns event with updated remaining tickets", async () => {
    const eventRes = await request(app).get(`/events/${eventId}`);

    expect(eventRes.status).toBe(200);
    expect(eventRes.body.remaining).toBe(98);
    expect(eventRes.body.bookedTickets).toBe(2);
  });

  it("calculates price correctly based on demand", async () => {
    await request(app).post("/bookings").send({ eventId, userEmail: "demand@test.com", quantity: 10 });

    const eventRes = await request(app).get(`/events/${eventId}`);
    expect(eventRes.status).toBe(200);
    expect(eventRes.body.bookedTickets).toBe(12);
  });

  it("fails when requesting more tickets than available", async () => {
    const smallEventRes = await request(app)
      .post("/events")
      .set("x-api-key", process.env.ADMIN_API_KEY || "test-key")
      .send({
        name: "Small Event",
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        venue: "Small Venue",
        description: "Small test event",
        totalTickets: 2,
        basePrice: "25.00",
        floorPrice: "15.00",
        ceilingPrice: "75.00",
      });

    const smallEventId = smallEventRes.body.id;

    await request(app).post("/bookings").send({ eventId: smallEventId, userEmail: "user1@test.com", quantity: 2 });

    const failRes = await request(app).post("/bookings").send({ eventId: smallEventId, userEmail: "user2@test.com", quantity: 1 });

    expect(failRes.status).toBe(400);
    expect(failRes.body.error).toContain("Not enough tickets");
  });

  it("returns bookings for an event", async () => {
    const bookingsRes = await request(app).get(`/bookings?eventId=${eventId}`);

    expect(bookingsRes.status).toBe(200);
    expect(Array.isArray(bookingsRes.body)).toBe(true);
    expect(bookingsRes.body.length).toBeGreaterThan(0);
    expect(bookingsRes.body[0].eventId).toBe(eventId);
  });

  it("returns event analytics", async () => {
    const analyticsRes = await request(app).get(`/analytics/events/${eventId}`);

    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.eventId).toBe(eventId);
    expect(analyticsRes.body.totalSold).toBeDefined();
    expect(analyticsRes.body.revenue).toBeDefined();
    expect(analyticsRes.body.averagePrice).toBeDefined();
    expect(analyticsRes.body.remaining).toBeDefined();
  });

  it("returns system-wide summary analytics", async () => {
    const summaryRes = await request(app).get("/analytics/summary");

    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.totalEvents).toBeDefined();
    expect(summaryRes.body.totalBookings).toBeDefined();
    expect(summaryRes.body.totalRevenue).toBeDefined();
    expect(summaryRes.body.totalTicketsSold).toBeDefined();
    expect(summaryRes.body.totalTicketsAvailable).toBeDefined();
    expect(summaryRes.body.occupancyRate).toBeDefined();
  });

  it("respects floor price when demand is low", async () => {
    const floorEventRes = await request(app)
      .post("/events")
      .set("x-api-key", process.env.ADMIN_API_KEY || "test-key")
      .send({
        name: "Floor Price Event",
        date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        venue: "Floor Venue",
        description: "Test floor price",
        totalTickets: 200,
        basePrice: "100.00",
        floorPrice: "80.00",
        ceilingPrice: "200.00",
      });

    const floorEventId = floorEventRes.body.id;
    const eventRes = await request(app).get(`/events/${floorEventId}`);

    expect(eventRes.status).toBe(200);
    expect(parseFloat(eventRes.body.priceBreakdown.finalPrice)).toBeGreaterThanOrEqual(80);
  });

  it("respects ceiling price when demand is high", async () => {
    const ceilingEventRes = await request(app)
      .post("/events")
      .set("x-api-key", process.env.ADMIN_API_KEY || "test-key")
      .send({
        name: "Ceiling Price Event",
        date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        venue: "Ceiling Venue",
        description: "Test ceiling price",
        totalTickets: 10,
        basePrice: "50.00",
        floorPrice: "30.00",
        ceilingPrice: "60.00",
      });

    const ceilingEventId = ceilingEventRes.body.id;
    const eventRes = await request(app).get(`/events/${ceilingEventId}`);

    expect(eventRes.status).toBe(200);
    expect(parseFloat(eventRes.body.priceBreakdown.finalPrice)).toBeLessThanOrEqual(60);
  });
});
