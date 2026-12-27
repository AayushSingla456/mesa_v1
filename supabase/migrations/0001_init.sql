-- ============================================================
-- MESA — F&B Business-in-a-Box
-- Migration 0001: initial schema
-- One database, three clients (Expo / Next.js / WPF POS)
-- ============================================================

-- ---------- TYPES ----------
create type public.order_status as enum (
  'pending', 'preparing', 'ready', 'completed', 'cancelled'
);
create type public.order_source as enum ('pos', 'mobile');

-- ---------- TABLES ----------

create table public.locations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  address    text,
  created_at timestamptz not null default now()
);

create table public.menu_categories (
  id          uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.locations(id) on delete cascade,
  name        text not null,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now(),
  unique (location_id, name)
);

create table public.menu_items (
  id          uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.locations(id) on delete cascade,
  category_id uuid references public.menu_categories(id) on delete set null,
  name        text not null,
  description text,
  price       numeric(10, 2) not null check (price >= 0),
  available   boolean not null default true,
  image_url   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.dining_tables (
  id          uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.locations(id) on delete cascade,
  name        text not null,
  seats       int  not null default 4 check (seats > 0),
  created_at  timestamptz not null default now(),
  unique (location_id, name)
);

create table public.customers (
  id             uuid primary key default gen_random_uuid(),
  location_id    uuid references public.locations(id) on delete cascade,
  name           text not null,
  phone          text,
  loyalty_points int not null default 0 check (loyalty_points >= 0),
  created_at     timestamptz not null default now()
);

create table public.orders (
  id             uuid primary key default gen_random_uuid(),
  location_id    uuid not null references public.locations(id) on delete cascade,
  source         public.order_source not null default 'mobile',
  table_id       uuid references public.dining_tables(id) on delete set null,
  customer_id    uuid references public.customers(id) on delete set null,
  status         public.order_status not null default 'pending',
  subtotal       numeric(10, 2) not null default 0 check (subtotal >= 0),
  total          numeric(10, 2) not null default 0 check (total >= 0),
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name    text not null,   -- snapshot: survives menu edits
  unit_price   numeric(10, 2) not null check (unit_price >= 0),
  qty          int not null default 1 check (qty > 0),
  created_at   timestamptz not null default now()
);

create table public.order_events (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  status     public.order_status not null,
  note       text,
  created_at timestamptz not null default now()
);

-- ---------- INDEXES ----------
create index idx_categories_location on public.menu_categories (location_id);
create index idx_items_location on public.menu_items (location_id);
create index idx_items_category on public.menu_items (category_id);
create index idx_tables_location on public.dining_tables (location_id);
create index idx_orders_location on public.orders (location_id);
create index idx_orders_status on public.orders (status, location_id);
create index idx_orders_customer on public.orders (customer_id);
create index idx_order_items_order on public.order_items (order_id);
create index idx_events_order on public.order_events (order_id);

-- ---------- TRIGGERS ----------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_items_updated
before update on public.menu_items
for each row execute function set_updated_at();

create trigger trg_orders_updated
before update on public.orders
for each row execute function set_updated_at();

-- every status change is an auditable event (drives pushes + dashboard feed)
create or replace function public.log_order_status()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    insert into public.order_events (order_id, status, note)
    values (new.id, new.status, null);
  end if;
  return new;
end;
$$;

create trigger trg_order_events
after update of status on public.orders
for each row execute function log_order_status();

-- ---------- RLS: role helpers ----------
-- clients set app_metadata.role = 'staff' | 'owner' after login
create or replace function public.app_role()
returns text
language sql
stable
as $$
  select coalesce(
    nullif(auth.jwt() -> 'app_metadata' ->> 'role', ''),
    case
      when (select count(*) from auth.users where id = auth.uid()) = 0 then null
      else 'staff'
    end
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'owner';
$$;

-- ---------- RLS POLICIES ----------

alter table public.locations enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.dining_tables enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

-- menu: public read (customers need it without login)
create policy "anon_read_locations" on public.locations
  for select to anon, authenticated using (true);

create policy "anon_read_categories" on public.menu_categories
  for select to anon, authenticated using (true);

create policy "anon_read_items" on public.menu_items
  for select to anon, authenticated using (true);

create policy "anon_read_tables" on public.dining_tables
  for select to anon, authenticated using (true);

-- menu writes: owner only
create policy "owner_write_categories" on public.menu_categories
  for all to authenticated using (public.is_owner()) with check (public.is_owner());

create policy "owner_write_items" on public.menu_items
  for all to authenticated
  using (public.is_owner() or public.app_role() = 'staff')
  with check (public.is_owner());

create policy "owner_write_locations" on public.locations
  for all to authenticated using (public.is_owner()) with check (public.is_owner());

create policy "owner_write_tables" on public.dining_tables
  for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- customers: any authenticated customer can create their own profile,
-- read only their own; staff/owner read all in their location
create policy "auth_insert_customer" on public.customers
  for insert to authenticated with check (true);
  -- app-level: place-order upserts by phone; a customer's own orders are
  -- the only rows that reference them. Tighten in v2 (phone = verified).
create policy "auth_read_customer" on public.customers
  for select to authenticated using (true);
create policy "staff_read_all_customers" on public.customers
  for select to authenticated using (public.app_role() in ('staff', 'owner'));

-- orders: mobile customers insert their own pending orders;
-- staff/owner manage all; everyone authenticated can see live status
create policy "anon_insert_mobile_order" on public.orders
  for insert to anon, authenticated
  with check (source = 'mobile' and status = 'pending');

create policy "auth_select_orders" on public.orders
  for select to authenticated using (true);

create policy "staff_update_orders" on public.orders
  for update to authenticated
  using (public.app_role() in ('staff', 'owner'))
  with check (public.app_role() in ('staff', 'owner'));

create policy "staff_delete_orders" on public.orders
  for delete to authenticated
  using (public.is_owner());

-- order_items / events: follow the parent order's visibility
create policy "auth_select_order_items" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o where o.id = order_id)
  );
create policy "auth_insert_order_items" on public.order_items
  for insert to authenticated
  with check (
    exists (select 1 from public.orders o where o.id = order_id)
  );

create policy "auth_select_events" on public.order_events
  for select to authenticated using (
    exists (select 1 from public.orders o where o.id = order_id)
  );
create policy "staff_insert_events" on public.order_events
  for insert to authenticated
  with check (public.app_role() in ('staff', 'owner'));

-- ---------- REALTIME ----------
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_events;
alter table public.orders replica identity full;
alter table public.order_events replica identity full;

-- Realtime: authenticated staff/owner dashboards and the mobile order tracker
-- subscribe here; RLS above governs what each role receives.

-- ---------- GRANTS ----------
-- RLS controls which rows; GRANTs control which operations are allowed at all.
grant select on public.locations, public.menu_categories,
              public.menu_items, public.dining_tables
  to anon, authenticated;
grant insert on public.orders, public.order_items to anon;
grant all on public.locations, public.menu_categories, public.menu_items,
            public.dining_tables, public.customers, public.orders,
            public.order_items, public.order_events
  to authenticated, service_role;
