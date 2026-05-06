"use server";

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function getEvents() {
  const res = await fetch(`${API_URL}/events`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch events");
  return res.json();
}

export async function getEvent(id: string) {
  const res = await fetch(`${API_URL}/events/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch event");
  return res.json();
}

export async function createBooking(data: { eventId: string; userEmail: string; quantity: number }) {
  const res = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Booking failed");
  }
  
  return res.json();
}

export async function getBookingsByUser(userEmail: string) {
  const res = await fetch(`${API_URL}/bookings`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch bookings");
  const allBookings = await res.json();
  return allBookings.filter((b: any) => b.userEmail === userEmail);
}

export async function getBookingsByEvent(eventId: string) {
  const res = await fetch(`${API_URL}/bookings?eventId=${eventId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch bookings");
  return res.json();
}

export async function getEventAnalytics(eventId: string) {
  const res = await fetch(`${API_URL}/analytics/events/${eventId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json();
}

export async function getSummaryAnalytics() {
  const res = await fetch(`${API_URL}/analytics/summary`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json();
}
