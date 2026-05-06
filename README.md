# TicketHub - Dynamic Event Ticketing Platform

A full-stack event ticketing platform with dynamic pricing. Ticket prices automatically adjust based on time until event, booking velocity, and remaining inventory.

## Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9
- **Docker & Docker Compose** (for the recommended one-command setup)

## Quick Start (Docker — 1 Command)

```bash
docker-compose up -d --build
```

That's it. Wait ~30 seconds for services to boot, then open:

- **Web app**: http://localhost:3000
- **API**: http://localhost:4000
- **Health check**: http://localhost:4000/health

Everything starts automatically: PostgreSQL, Redis, API (schema + seed), and the Next.js web app.

## Local Development (No Docker)

```bash
# 1. Install dependencies
pnpm install

# 2. Set up environment files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp packages/database/.env.example packages/database/.env

# 3. Start PostgreSQL and Redis (e.g., via Docker)
docker-compose up -d postgres redis

# 4. Push schema and seed data
pnpm --filter database db:push
pnpm --filter database db:seed

# 5. Start the dev servers
pnpm dev
```

## Running the Application

| Command | What it does |
|---------|-------------|
| `pnpm dev` | Start both API (port 4000) and Web (port 3000) |
| `pnpm --filter api dev` | Start API only |
| `pnpm --filter web dev` | Start Web only |
| `docker-compose up -d --build` | Build and start all services in production mode |
| `docker-compose down -v` | Stop and remove all containers and data |

## Running Tests

```bash
# Pricing engine tests (no database needed)
pnpm --filter pricing test

# API tests (requires running PostgreSQL)
pnpm --filter api test

# All tests via Docker (isolated environment)
docker-compose --profile test up test
```

## Environment Variables

### API (`apps/api/.env`)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | — |
| `REDIS_URL` | Redis connection string | No | `redis://localhost:6379` |
| `PORT` | API server port | No | `4000` |
| `ADMIN_API_KEY` | API key for creating events | Yes | `test-key` |
| `TIME_WEIGHT` | Weight for time-based pricing (0–1) | No | `0.4` |
| `DEMAND_WEIGHT` | Weight for demand-based pricing (0–1) | No | `0.3` |
| `INVENTORY_WEIGHT` | Weight for inventory-based pricing (0–1) | No | `0.3` |

### Web (`apps/web/.env`)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_URL` | API server URL | No | `http://localhost:4000` |

### Database (`packages/database/.env`)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | — |

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/events` | GET | — | List all events with current prices |
| `/events/:id` | GET | — | Event details with full price breakdown |
| `/events` | POST | `x-api-key` header | Create a new event |
| `/bookings` | POST | — | Book tickets (dynamic pricing applied) |
| `/bookings/:id` | GET | — | Booking details with price comparison |
| `/bookings` | GET | — | List all bookings (query: `?eventId=...`) |
| `/analytics/events/:id` | GET | — | Event metrics and revenue data |
| `/analytics/summary` | GET | — | System-wide summary |
| `/seed` | POST | `x-api-key` header | Seed sample data |
| `/health` | GET | — | Health check (includes Redis status) |

## Dynamic Pricing

Prices adjust automatically based on three factors:

| Factor | Threshold | Raw Impact | Weighted Impact |
|--------|-----------|------------|-----------------|
| Time (< 1 day) | Event starts within 24h | +50% | +20% |
| Time (< 7 days) | Event starts within 7d | +20% | +8% |
| Demand (> 10/hr) | Booking rate exceeds 10/hr | +15% | +4.5% |
| Inventory (< 20%) | Less than 20% tickets remain | +25% | +7.5% |

**Formula**: `finalPrice = basePrice × (1 + (rawTime × TIME_WEIGHT) + (rawDemand × DEMAND_WEIGHT) + (rawInventory × INVENTORY_WEIGHT))`

Weights are configurable via environment variables to tune price sensitivity without code changes.

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Cache**: Redis
- **Monorepo**: Turborepo
- **Testing**: Jest
