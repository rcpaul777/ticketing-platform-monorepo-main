"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createBooking } from "../../actions";

export default function BookingForm({ eventId, currentPrice, remaining = 100 }: { eventId: string; currentPrice: number; remaining?: number }) {
  const [quantity, setQuantity] = useState("1");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [price, setPrice] = useState(currentPrice);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        const res = await fetch(`${apiUrl}/events/${eventId}`);
        if (res.ok) {
          const data = await res.json();
          setPrice(data.priceBreakdown.finalPrice);
        }
      } catch {
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [eventId]);

  const validateEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const validateQuantity = (value: string) => {
    if (value === "") return "";
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return "Please enter a valid number";
    if (num === 0) return "Quantity must be at least 1";
    if (num > remaining) return `Only ${remaining} ticket${remaining === 1 ? "" : "s"} remaining. You requested ${num}.`;
    return "";
  };

  const quantityErrorMessage = validateQuantity(quantity);
  const emailIsValid = validateEmail(email);
  const quantityNum = parseInt(quantity, 10);
  const quantityIsValid = !isNaN(quantityNum) && quantityNum >= 1 && quantityNum <= remaining && quantityErrorMessage === "";
  const isFormValid = emailIsValid && quantityIsValid && !loading;
  const total = quantityIsValid ? price * quantityNum : 0;

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuantity(e.target.value);
    setError("");
  };

  const handleBookNow = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (quantityErrorMessage) {
      setError(quantityErrorMessage);
      return;
    }

    setConfirmOpen(true);
  };

  const confirmBooking = async () => {
    setLoading(true);
    setError("");
    setConfirmOpen(false);

    try {
      const result = await createBooking({ eventId, userEmail: email, quantity: quantityNum });
      if (!result || !result.id) {
        throw new Error("Booking failed - no response from server");
      }
      router.push(`/bookings/success?bookingId=${result.id}&email=${encodeURIComponent(email)}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-6">
      <h2 className="text-xl font-light mb-4">Book Tickets</h2>
      
      <form onSubmit={handleBookNow} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            required
            className="w-full bg-slate-700/50 border border-slate-600 rounded px-3 py-2 text-slate-100"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">
            Quantity
            <span className="text-slate-500 ml-1">({remaining} available)</span>
          </label>
          <input
            type="text"
            value={quantity}
            onChange={handleQuantityChange}
            className="w-full bg-slate-700/50 border border-slate-600 rounded px-3 py-2 text-slate-100"
            placeholder="Enter quantity"
          />
        </div>

        <p className="text-lg text-slate-200">
          Total: ${total.toFixed(2)}
          {price !== currentPrice && (
            <span className="text-sm text-yellow-400 ml-2">(Price updated)</span>
          )}
        </p>

        {(error || quantityErrorMessage) && (
          <p className="text-red-400 text-sm">{error || quantityErrorMessage}</p>
        )}

        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed px-6 py-3 rounded-lg transition-colors"
        >
          {loading ? "Processing..." : remaining === 0 ? "Sold Out" : "Book Now"}
        </button>
      </form>

      {confirmOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-light mb-4">Confirm Booking</h3>
            <div className="space-y-2 mb-6 text-slate-300">
              <p><span className="text-slate-400">Email:</span> {email}</p>
              <p><span className="text-slate-400">Quantity:</span> {quantityNum}</p>
              <p><span className="text-slate-400">Price per ticket:</span> ${price.toFixed(2)}</p>
              <p className="text-lg font-medium"><span className="text-slate-400">Total:</span> ${total.toFixed(2)}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmBooking}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 px-4 py-2 rounded-lg transition-colors"
              >
                {loading ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
