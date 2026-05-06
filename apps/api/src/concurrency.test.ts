import request from "supertest";
import app from "./index";

describe("Concurrent Bookings", () => {
  it("prevents overbooking of last ticket", async () => {
    const event = {
      name: "Test Event",
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      venue: "Test Venue",
      description: "Test",
      totalTickets: 1,
      basePrice: "50.00",
      floorPrice: "30.00",
      ceilingPrice: "100.00",
    };

    const createRes = await request(app)
      .post("/events")
      .set("x-api-key", process.env.ADMIN_API_KEY || "test-key")
      .send(event);

    const eventId = createRes.body.id;

    const [res1, res2] = await Promise.all([
      request(app).post("/bookings").send({
        eventId,
        userEmail: "user1@test.com",
        quantity: 1,
      }),
      request(app).post("/bookings").send({
        eventId,
        userEmail: "user2@test.com",
        quantity: 1,
      }),
    ]);

    const successCount = [res1, res2].filter((r) => r.status === 201).length;
    const failCount = [res1, res2].filter((r) => r.status !== 201).length;

    expect(successCount).toBe(1);
    expect(failCount).toBe(1);

    const failRes = res1.status === 201 ? res2 : res1;
    expect(failRes.body.error).toBeDefined();
  });
});
