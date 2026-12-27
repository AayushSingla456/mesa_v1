# Mesa 🍽️

**F&B Business-in-a-Box** — a modern web platform for restaurants, cafes, and food halls. Built on a single Supabase backend with a Next.js frontend, Mesa serves two audiences:

- **Guests**: A premium, dark-luxury menu with live cart, table reservation, and real-time order tracking
- **Owners & Staff**: A live control room with KPIs, a kitchen queue, and a floor grid — all running in the browser

## Why Mesa?

Restaurants need more than a point-of-sale terminal. Mesa unifies the entire guest journey — from browsing the menu on their phone to tracking their order in real-time — with a staff control room that runs on the same browser. No separate apps, no native mobile SDKs, no WPF terminals. One web surface, two experiences.

## Architecture

```
┌─────────────────────────────────────┐
│         Supabase Backend            │
│  • Postgres (RLS + Triggers)        │
│  • Auth (Email/Password + Roles)    │
│  • Realtime (Postgres CDC)          │
│  • Edge Functions (optional)        │
└───────────────┬─────────────────────┘
                │
    ┌───────────┴────────────┐
    │                        │
    ▼                        ▼
┌─────────────────┐  ┌─────────────────────┐
│ Guest Menu      │  │ Owner Dashboard     │
│ /menu           │  │ /dashboard          │
│ (anonymous)     │  │ (authenticated)     │
│                 │  │                     │
│ • Browse menu   │  │ • 5 KPI cards       │
│ • Cart with     │  │ • Kitchen queue     │
│   thumbnails    │  │   (Pending → Pre-   │
│ • Table picker  │  │   paring → Ready →  │
│   (busy tables  │  │   Complete)         │
│   dimmed)       │  │ • Floor grid (8     │
│ • Place order   │  │   tables with live   │
│   (guest name,  │  │   occupancy)        │
│   phone, notes) │  │ • Realtime toasts   │
│ • Confirmation  │  │ • Status buttons    │
│   page with     │  │   (Start cooking,    │
│   live status   │  │   Mark ready, etc.) │
│   polling       │  │ • Optimistic UI     │
└─────────────────┘  └─────────────────────┘
```

### Data Flow

```
Guest places order (anon insert)
    │
    ▼
Postgres RLS: anon_insert_mobile_order
    │
    ▼
Order created (source='mobile', status='pending')
    │
    ▼
Triggers:
    • log_order_status → order_events
    • set_updated_at → timestamps
    │
    ▼
Realtime CDC publishes change to dashboard
    │
    ▼
Dashboard sees new ticket in kitchen queue
    │
    ▼
Staff clicks "Start cooking" → PATCH /orders/{id} {status: 'preparing'}
    │
    ▼
Postgres RLS: staff_update_orders
    │
    ▼
Trigger updates order_events + updated_at
    │
    ▼
Realtime notifies both dashboard and guest confirmation page
    │
    ▼
Guest sees live status update on /confirmation
```

## Features

### Guest Menu (`/menu`)
- Dark luxury design (`#0b0f17` bg, `#111827` cards, amber accent)
- Menu items with images, prices, and descriptions
- Cart with thumbnails and quantity steppers
- Table picker with busy-state awareness (tables with live orders are dimmed)
- Guest details form (name, phone, special notes)
- Order placement via REST fallback (no edge function required)
- Confirmation page with live status polling and phone callback hint

### Owner Dashboard (`/dashboard`)
- **5 KPI cards** (updated in real-time):
  - 💸 Revenue today (all sources, resets at local midnight)
  - 🔥 Live orders (pending → ready, date-agnostic)
  - 📊 Average order value (today, cancelled orders excluded)
  - 🪑 Tables in use (live floor count)
  - ✅ Served today (completed orders, resets at local midnight)
- **Kitchen queue** (3-column board):
  - Pending → Preparing → Ready
  - Each ticket shows: items, source (📱 guest web / 🖥️ pos), table, notes, total, elapsed time (⏱ 0–10m thresholds)
  - Action buttons: "Start cooking", "Mark ready", "Complete & serve" (optimistic updates with rollback on failure)
  - Cancel button (✕) on each ticket
- **Floor grid** (8 tables):
  - Live occupancy indicator (green = free, red = busy)
  - Table names and seat counts
- **Realtime toasts** for new orders and status changes
- **Optimistic UI** with rollback on write failure

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js (App Router, React 18, TypeScript) |
| UI | Tailwind CSS + Framer Motion (glassmorphism, animations) |
| State | React Context (cart), local state (dashboard) |
| Backend | Supabase (Postgres + Auth + Realtime + Edge Functions) |
| Database | PostgreSQL 15+ (RLS, triggers, CDC) |
| Realtime | Supabase Realtime (websocket, 30s polling fallback) |
| Auth | Supabase Auth (email/password, JWT roles) |

## Getting Started

### 1. Prerequisites

- Node.js 18+
- Supabase account (free tier works)
- A Supabase project (create one at [supabase.com](https://supabase.com))

### 2. Set Up the Database

1. **Run migrations** (Supabase SQL editor):
   ```sql
   -- 0000: Reset (optional, drops all tables)
   -- 0001: Initial schema
   ```
   - Copy contents of `supabase/migrations/0000_reset.sql` (skip if new project)
   - Copy contents of `supabase/migrations/0001_init.sql`

2. **Seed demo data** (optional):
   ```sql
   -- Copy and run supabase/seed.sql
   ```
   Creates:
   - 1 location ("The Ember House")
   - 4 menu categories with 12 items (pizza, pasta, desserts, drinks)
   - 8 dining tables (2–8 seats)
   - 3 sample orders (pending, preparing, completed)
   - 1 customer profile

3. **Apply patches** (Supabase SQL editor, in order):
   ```sql
   -- 0002: Fix app_role() function + allow staff/owner to insert POS orders
   -- 0003: Allow anon to read their own mobile orders + order items + events
   -- 0004: Create table_availability view for guest table picker
   ```
   - Copy contents of `supabase/patches/0002_fix_app_role_and_pos_insert.sql`
   - Copy contents of `supabase/patches/0003_mobile_order_visibility.sql`
   - Copy contents of `supabase/patches/0004_table_availability.sql`

4. **Create users** (Supabase Auth):
   - Open Supabase dashboard → Authentication → Users
   - Create owner account: `owner@mesa.dev` / `mesa@developement`
   - (Optional) Create staff account: `staff@mesa.dev` / `staff@mesa`
   - Assign roles via app_metadata:
     ```sql
     UPDATE auth.users
     SET raw_app_meta_data = jsonb_set(raw_app_meta_data, '{role}', '"owner"')
     WHERE email = 'owner@mesa.dev';
     ```

### 3. Configure the Web App

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file** (`apps/dashboard/.env.local`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://zarnuulyiwlctyunnokk.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_OYnyhWYyvGWTdWGY29gGgg_Z5_QW4xg
   ```

3. **Run the app**:
   ```bash
   # Development
   cd apps/dashboard
   npm run dev
   # Opens at http://localhost:3000

   # Production
   npm run build
   npx next start -p 3001
   # Opens at http://localhost:3001
   ```

### 4. Optional: Deploy Edge Function

The guest checkout works out of the box via a REST fallback in `packages/shared/src/client.ts`. For server-side pricing + customer upsert by phone, deploy the `place-order` edge function:

```bash
npx supabase login
npx supabase link --project-ref zarnuulyiwlctyunnokk
npx supabase functions deploy place-order
```

## Project Structure

```
mesa/
├── apps/
│   └── dashboard/              # Next.js web app
│       ├── src/
│       │   ├── app/
│       │   │   ├── menu/        # Guest menu page
│       │   │   ├── dashboard/   # Owner control room
│       │   │   ├── login/       # Auth page
│       │   │   └── confirmation/# Order tracking page
│       │   ├── components/
│       │   │   ├── CartDrawer.tsx       # Guest cart + table picker
│       │   │   ├── DashboardApp.tsx     # Main dashboard layout
│       │   │   ├── LiveBoard.tsx        # Kitchen queue (3 columns)
│       │   │   ├── OrderCard.tsx        # Ticket with actions
│       │   │   ├── TableGrid.tsx        # Floor occupancy view
│       │   │   ├── KpiCard.tsx          # KPI display component
│       │   │   ├── StatusChip.tsx       # Order status badge
│       │   │   └── NavBar.tsx           # Top navigation
│       │   └── lib/
│       │       ├── supabase.ts          # Supabase client singleton
│       │       └── cart-context.tsx     # Cart state (React Context)
│       └── package.json
│
├── packages/
│   └── shared/
│       └── src/
│           ├── client.ts        # Supabase client + API helpers
│           └── types.ts         # Shared TypeScript types
│
├── supabase/
│   ├── migrations/
│   │   ├── 0000_reset.sql       # Drop all tables (dev only)
│   │   └── 0001_init.sql       # Create schema + RLS + triggers
│   ├── patches/
│   │   ├── 0002_fix_app_role_and_pos_insert.sql
│   │   ├── 0003_mobile_order_visibility.sql
│   │   └── 0004_table_availability.sql
│   ├── functions/
│   │   └── place-order/        # Edge function (optional)
│   └── seed.sql                # Demo data (locations, menu, tables, orders)
│
├── README.md
└── package.json                # Monorepo root (npm workspaces)
```

## Known Semantics

- **Revenue / Avg order / Served today** KPIs reset at local midnight (cancelled orders excluded from revenue)
- **Live orders / Tables in use** are date-agnostic — they mirror the kitchen board, so an order from last night still counts until served
- **Guest order visibility**: Anon users can only read their own *pending* mobile orders; once staff move an order forward, the confirmation page's live status stops updating (by design — no PII leakage)
- **Table busy-state**: A table is "busy" if it has any order in `pending`, `preparing`, or `ready` status

## Demo Credentials

For the live Supabase project (`zarnuulyiwlctyunnokk`):

- **Owner**: `owner@mesa.dev` / `mesa@developement`
- **Staff**: `staff@mesa.dev` / `staff@mesa`

## Roadmap (v2)

- Multi-location support with location-based routing
- WhatsApp/SMS receipts for guests
- Dedicated kitchen display mode (landscape, large text)
- Loyalty tiers and reward points
- Edge function with customer upsert by phone (deployed)
- Menu management UI (owner-only CRUD)
- Inventory tracking and stock alerts

## License

MIT © 2026 Mesa F&B
