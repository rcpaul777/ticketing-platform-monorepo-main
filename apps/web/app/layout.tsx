import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "TicketHub - Event Ticketing",
  description: "Dynamic event ticketing platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} bg-slate-900 text-slate-100`}>
        <nav className="border-b border-slate-700/50 backdrop-blur-sm bg-slate-900/80 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-light tracking-tight">
              TicketHub
            </Link>
            <div className="flex gap-6">
              <Link href="/events" className="text-slate-300 hover:text-slate-100 transition-colors">
                Events
              </Link>
              <Link href="/my-bookings" className="text-slate-300 hover:text-slate-100 transition-colors">
                My Bookings
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
