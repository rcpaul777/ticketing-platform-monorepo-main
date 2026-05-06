# Design Document

## Pricing Algorithm

The pricing engine lives in `packages/pricing` as a pure-function library, completely decoupled from the database and HTTP layer. Prices are calculated using three independent signals:

1. **Time adjustment** — compares `now` to the event date against three cascading thresholds (30d, 7d, 1d). Events within 24 hours carry a +50% raw adjustment.
2. **Demand adjustment** — counts bookings for that event in the last hour. A rate above 10/hr triggers a +15% raw increase.
3. **Inventory adjustment** — calculates remaining ticket percentage. Below 20% triggers a +25% raw increase.

Each raw adjustment is multiplied by a configurable weight (`TIME_WEIGHT=0.4`, `DEMAND_WEIGHT=0.3`, `INVENTORY_WEIGHT=0.3`) before being summed. The formula is `finalPrice = basePrice × (1 + weightedTime + weightedDemand + weightedInventory)`, clamped between floor and ceiling prices.

I chose weighted sums over multiplicative compounding because they are easier to reason about, predict, and tune. An operator can set all weights to zero to disable dynamic pricing without touching code. Weights are read from environment variables so they can be changed without redeploying.

## Concurrency Solution

The booking endpoint wraps the entire operation—fetching the event row, checking availability, calculating price, inserting the booking, and updating ticket count—in a single database transaction with row-level locking (`SELECT ... FOR UPDATE`). This guarantees that two simultaneous requests for the same event cannot read the same available-seat count and both succeed. The database serializes the requests; the second transaction sees the updated count after the first commits and fails if seats are exhausted. Drizzle's `tx.for("update")` provides the lock, and the transaction rolls back on any error.

## Monorepo Architecture

I chose Turborepo with pnpm workspaces. The pricing engine is an independent package consumed by both the API (at booking time) and the web app (at display time), ensuring both sides use identical logic. The database package owns the Drizzle schema, migrations, and seed script, so schema changes are versioned in one place. Shared ESLint and TypeScript configs enforce consistency. A single Express+Next codebase would have been simpler initially but harder to test and deploy independently.

## Trade-offs

- **No real-time WebSocket updates** — pricing recalculates on each request. This reduces complexity but means displayed prices may be stale by a few seconds during high traffic.
- **Global weights, not per-event** — simpler to manage but less granular. A niche concert and a stadium show share the same sensitivity parameters.
- **No payment processing** — bookings are recorded without actual charge capture, keeping scope focused on the pricing engine.
- **`sessionStorage` for email** — survives navigation but is lost on tab close. Production would use server-side sessions.

## Improvements With More Time

I would add Stripe payment processing, introduce per-event weight overrides for organizers, implement Redis-based rate limiting on the booking endpoint, add Playwright end-to-end tests, and switch to optimistic UI with WebSocket price updates.
