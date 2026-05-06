import { getEvent } from "../../actions";
import Link from "next/link";
import BookingForm from "./booking-form";

export const dynamic = "force-dynamic";

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let event: any = null;
  let error: string | null = null;

  try {
    event = await getEvent(id);
  } catch {
    error = "Failed to load event details.";
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-8 py-12">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Link href="/events" className="text-blue-400 hover:underline">Back to Events</Link>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-8 py-12">
        <div className="text-center">
          <p className="text-slate-400">Event not found</p>
          <Link href="/events" className="text-blue-400 hover:underline">Back to Events</Link>
        </div>
      </div>
    );
  }

  const pb = event.priceBreakdown;
  const base = pb.basePrice;

  return (
    <div className="max-w-4xl mx-auto px-8 py-12">
      <h1 className="text-4xl font-light mb-4">{event.name}</h1>
      
      <div className="space-y-6 mb-8">
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
          <h2 className="text-xl font-light mb-4">Event Details</h2>
          <div className="space-y-2 text-slate-300">
            <p><span className="text-slate-400">Date:</span> {formatDate(new Date(event.date))}</p>
            <p><span className="text-slate-400">Venue:</span> {event.venue}</p>
            <p><span className="text-slate-400">Description:</span> {event.description}</p>
            <p><span className="text-slate-400">Available:</span> {event.remaining} / {event.totalTickets}</p>
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
          <h2 className="text-xl font-light mb-4">Price Breakdown</h2>
          <div className="space-y-3 text-slate-300">
            <p><span className="text-slate-400">Base Price:</span> ${base.toFixed(2)}</p>
            <p>
              <span className="text-slate-400">Time Adjustment:</span>{" "}
              <span className={pb.timeAdjustment >= 0 ? "text-green-400" : "text-red-400"}>
                {pb.timeAdjustment >= 0 ? "+" : ""}${(base * pb.timeAdjustment).toFixed(2)}
              </span>
              <span className="text-slate-500 ml-2">({pb.timeAdjustment >= 0 ? "+" : ""}{(pb.timeAdjustment * 100).toFixed(1)}%)</span>
            </p>
            <p>
              <span className="text-slate-400">Demand Adjustment:</span>{" "}
              <span className={pb.demandAdjustment >= 0 ? "text-green-400" : "text-red-400"}>
                {pb.demandAdjustment >= 0 ? "+" : ""}${(base * pb.demandAdjustment).toFixed(2)}
              </span>
              <span className="text-slate-500 ml-2">({pb.demandAdjustment >= 0 ? "+" : ""}{(pb.demandAdjustment * 100).toFixed(1)}%)</span>
            </p>
            <p>
              <span className="text-slate-400">Inventory Adjustment:</span>{" "}
              <span className={pb.inventoryAdjustment >= 0 ? "text-green-400" : "text-red-400"}>
                {pb.inventoryAdjustment >= 0 ? "+" : ""}${(base * pb.inventoryAdjustment).toFixed(2)}
              </span>
              <span className="text-slate-500 ml-2">({pb.inventoryAdjustment >= 0 ? "+" : ""}{(pb.inventoryAdjustment * 100).toFixed(1)}%)</span>
            </p>
            <div className="pt-3 border-t border-slate-600">
              <p className="text-lg font-medium text-slate-100">
                <span className="text-slate-400">Current Price:</span>{" "}
                <span className="text-xl">${pb.finalPrice.toFixed(2)}</span>
              </p>
            </div>
          </div>
        </div>

        <BookingForm eventId={event.id} currentPrice={event.priceBreakdown.finalPrice} remaining={event.remaining} />
      </div>
    </div>
  );
}
