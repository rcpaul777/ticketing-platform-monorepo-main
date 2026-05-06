import Link from "next/link";
import { LocalDate } from "../../../components/format-date";

export default async function BookingSuccessPage({ searchParams }: { searchParams: Promise<{ bookingId: string; email?: string }> }) {
  const { bookingId, email } = await searchParams;

  let booking: any = null;
  let error: string | null = null;

  try {
    const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    const res = await fetch(`${apiUrl}/bookings/${bookingId}`, { cache: "no-store" });
    if (res.ok) {
      booking = await res.json();
    } else {
      error = "Booking not found";
    }
  } catch {
    error = "Failed to load booking details";
  }

  if (error || !booking) {
    return (
      <div className="max-w-2xl mx-auto px-8 py-12">
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-8 text-center">
          <h1 className="text-3xl font-light mb-4 text-red-400">Error</h1>
          <p className="text-slate-400 mb-6">{error || "Booking not found"}</p>
          <Link href="/events" className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg transition-colors">
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const pricePaidLabel = booking.priceDifference >= 0 ? "You saved" : "Price increased by";
  const priceDiffAmount = Math.abs(booking.priceDifference).toFixed(2);
  const myBookingsUrl = email ? `/my-bookings?email=${encodeURIComponent(email)}` : "/my-bookings";

  return (
    <div className="max-w-2xl mx-auto px-8 py-12">
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-8">
        <h1 className="text-3xl font-light mb-2 text-center">Booking Confirmed!</h1>
        <p className="text-slate-400 mb-8 text-center">Your booking has been successfully processed.</p>

        <div className="space-y-6">
          <div className="bg-slate-700/30 rounded p-4">
            <h2 className="text-xl font-light text-slate-200 mb-3">{booking.event.name}</h2>
            <div className="space-y-2 text-sm text-slate-300">
              <p><span className="text-slate-400">Date:</span> <LocalDate date={booking.event.date} /></p>
              <p><span className="text-slate-400">Venue:</span> {booking.event.venue}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-700/30 rounded p-4">
              <p className="text-sm text-slate-400">Quantity</p>
              <p className="text-lg">{booking.quantity}</p>
            </div>
            <div className="bg-slate-700/30 rounded p-4">
              <p className="text-sm text-slate-400">Booking ID</p>
              <p className="text-sm font-mono truncate">{booking.id}</p>
            </div>
            <div className="bg-slate-700/30 rounded p-4 col-span-2">
              <p className="text-sm text-slate-400">Booked On</p>
              <p className="text-lg"><LocalDate date={booking.bookedAt} /></p>
            </div>
          </div>

          <div className="bg-slate-700/30 rounded p-4">
            <h3 className="text-lg font-light mb-3">Payment Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Price per ticket (at booking)</span>
                <span>${booking.pricePerTicket.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current price per ticket</span>
                <span>${booking.currentPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-600">
                <span className="text-slate-200">Total paid</span>
                <span className="text-lg font-medium">${booking.pricePaid}</span>
              </div>
            </div>
          </div>

          <div className={`rounded p-4 text-center ${booking.priceDifference >= 0 ? "bg-green-900/30 border border-green-700/50" : "bg-yellow-900/30 border border-yellow-700/50"}`}>
            <p className="text-sm text-slate-400">{pricePaidLabel}</p>
            <p className="text-xl font-medium">${priceDiffAmount} per ticket</p>
          </div>
        </div>

        <div className="mt-8 flex gap-4 justify-center">
          <Link href={myBookingsUrl} className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg transition-colors">
            View My Bookings
          </Link>
          <Link href="/events" className="bg-slate-700 hover:bg-slate-600 px-6 py-2 rounded-lg transition-colors">
            More Events
          </Link>
        </div>
      </div>
    </div>
  );
}
