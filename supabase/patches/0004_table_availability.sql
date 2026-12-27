-- MESA — patch 0004: guest-visible table availability
-- Apply in the Supabase SQL editor (like 0002 / 0003).
--
-- Why: the guest web menu lets customers reserve their table. To stop two
-- guests reserving the same table, the cart picker needs to know which
-- tables already have a live order. anon cannot read `orders` beyond its
-- own pending mobile rows (patch 0003), so this view exposes only the
-- minimum: one row per table + a `busy` flag (any pending/preparing/ready
-- order on that table). No PII, no prices, no item lists.
--
-- A view is read as its owner, so a plain SELECT grant for anon is enough.
-- `drop view` is included so the patch is safely re-runnable.

drop view if exists public.table_availability;

create view public.table_availability as
select
  t.id        as table_id,
  t.location_id,
  t.name,
  t.seats,
  exists (
    select 1
    from public.orders o
    where o.table_id = t.id
      and o.status in ('pending', 'preparing', 'ready')
  ) as busy
from public.dining_tables t;

grant select on public.table_availability to anon;
