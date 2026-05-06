import Link from "next/link";
import ClearBookingsStorage from "./clear-storage";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <ClearBookingsStorage />
      <main className="max-w-5xl mx-auto px-8 py-16">
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="text-5xl font-light text-slate-100 tracking-tight">
              Dynamic Event Ticketing
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
              Book tickets for amazing events with intelligent pricing that adapts to demand.
            </p>
          </div>

          <Link href="/events" className="inline-block bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg transition-colors">
            Browse Events
          </Link>
        </div>
      </main>
    </div>
  );
}
