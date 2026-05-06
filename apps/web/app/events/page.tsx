import Link from "next/link";
import { getEvents } from "../actions";
import ClearBookingsStorage from "../clear-storage";
import { LocalDate } from "../../components/format-date";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  let events: any[] = [];
  let error: string | null = null;

  try {
    events = await getEvents();
  } catch {
    error = "Failed to load events. Please try again later.";
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-12">
      <ClearBookingsStorage />
      <h1 className="text-4xl font-light mb-8">Upcoming Events</h1>
      
      {error ? (
        <div className="text-center py-12">
          <p className="text-red-400 mb-4">{error}</p>
          <a href="/events" className="inline-block bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg transition-colors">
            Retry
          </a>
        </div>
      ) : events.length === 0 ? (
        <p className="text-slate-400">No events available</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event: any) => (
            <Link href={`/events/${event.id}`} key={event.id} className="group">
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6 hover:bg-slate-800/60 transition-all duration-300 h-full">
                <h3 className="text-xl font-light text-slate-200 mb-2">{event.name}</h3>
                <div className="space-y-2 text-sm text-slate-400">
                  <p><span className="text-slate-500">When:</span> <LocalDate date={event.date} /></p>
                  <p><span className="text-slate-500">Venue:</span> {event.venue}</p>
                  <p className="text-slate-200"><span className="text-slate-500">Price:</span> ${event.currentPrice}</p>
                  <p><span className="text-slate-500">Available:</span> {event.remaining} / {event.totalTickets}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
