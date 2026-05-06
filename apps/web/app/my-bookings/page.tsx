"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

const STORAGE_KEY = "lastViewedEmail";

interface Booking {
  id: string;
  eventId: string;
  userEmail: string;
  quantity: number;
  pricePaid: string;
  bookedAt: string;
}

interface Event {
  id: string;
  name: string;
  currentPrice: string;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function MyBookingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlEmail = searchParams.get("email") || "";
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<Record<string, Event>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailInput, setEmailInput] = useState("");

  const prefillEmail = urlEmail || (typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) || "" : "");

  const loadBookings = async (userEmail: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/bookings`);
      if (!res.ok) throw new Error("Failed to fetch bookings");
      const allBookings = await res.json();
      const userBookings = allBookings.filter((b: Booking) => b.userEmail === userEmail);
      setBookings(userBookings);

      const eventRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/events`);
      if (!eventRes.ok) throw new Error("Failed to fetch events");
      const eventsList = await eventRes.json();
      const eventsMap: Record<string, Event> = {};
      eventsList.forEach((e: Event) => {
        eventsMap[e.id] = e;
      });
      setEvents(eventsMap);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlEmail) {
      sessionStorage.setItem(STORAGE_KEY, urlEmail);
      loadBookings(urlEmail);
    } else {
      const saved = typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
      if (saved) {
        router.replace(`/my-bookings?email=${encodeURIComponent(saved)}`);
      } else {
        setEmailInput("");
      }
    }
  }, [urlEmail]);

  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-light mb-8">My Bookings</h1>

      {!prefillEmail && (
        <div className="mb-6">
          <form onSubmit={(e) => { e.preventDefault(); router.push(`/my-bookings?email=${encodeURIComponent(emailInput)}`); }} className="flex gap-2">
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter your email"
              required
              className="flex-1 bg-slate-700/50 border border-slate-600 rounded px-3 py-2 text-slate-100"
            />
            <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 px-6 py-2 rounded-lg transition-colors">
              {loading ? "Loading..." : "View Bookings"}
            </button>
          </form>
        </div>
      )}

      {prefillEmail && (
        <div className="mb-6 flex items-center justify-between">
          <p className="text-slate-400">Showing bookings for: <span className="text-slate-200">{prefillEmail}</span></p>
          <button onClick={() => { sessionStorage.removeItem(STORAGE_KEY); router.push("/my-bookings"); setEmailInput(""); setBookings([]); }} className="text-sm text-blue-400 hover:underline">
            Change email
          </button>
        </div>
      )}

      {error && <p className="text-red-400 mb-4">{error}</p>}

      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 mt-2">Loading bookings...</p>
        </div>
      ) : bookings.length === 0 && prefillEmail ? (
        <p className="text-slate-400">No bookings found for this email</p>
      ) : bookings.length === 0 && !prefillEmail ? (
        <p className="text-slate-400">Enter your email to view bookings</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = events[booking.eventId];
            const currentPrice = event ? parseFloat(event.currentPrice) : 0;
            const pricePaidPerTicket = parseFloat(booking.pricePaid) / booking.quantity;

            return (
              <Link href={`/bookings/success?bookingId=${booking.id}&email=${encodeURIComponent(prefillEmail)}`} key={booking.id} className="block bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 hover:bg-slate-800/60 transition-all cursor-pointer">
                <h3 className="text-xl font-light text-slate-200 mb-2">{event?.name || "Unknown Event"}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400">Quantity</p>
                    <p>{booking.quantity}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Price Paid</p>
                    <p>${pricePaidPerTicket.toFixed(2)} / ticket</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Current Price</p>
                    <p>${currentPrice.toFixed(2)} / ticket</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Booked On</p>
                    <p>{formatDate(new Date(booking.bookedAt))}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-8 py-12 text-center text-slate-400">Loading...</div>}>
      <MyBookingsContent />
    </Suspense>
  );
}
