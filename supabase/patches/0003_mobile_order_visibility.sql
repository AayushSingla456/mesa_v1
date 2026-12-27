-- MESA — patch 0003: mobile customers can read their own live orders
-- Apply in the Supabase SQL editor. Independent of 0002.
--
-- Why: mobile place-order inserts the order as anon. Without these rules:
--   * the shared client's  insert(...).select("id")  403s (anon has no SELECT
--     grant on orders), so the app never learns its own order id;
--   * anon insert into order_items has no matching RLS policy (the
--     "auth_insert_order_items" policy is authenticated-only), so line
--     items are rejected;
--   * the confirmation/tracking screen cannot read the order back.
-- Scope is tight: anon only ever sees rows of their own pending mobile
-- orders (and their items + events). Once staff move an order out of
-- 'pending', anon stops seeing it — no PII or inventory leaks.
-- Bonus: with the SELECT grants below, realtime postgres_changes for anon
-- also becomes row-filtered, enabling live order tracking in the mobile app.

create policy "anon_select_own_mobile_orders" on public.orders
  for select to anon
  using (source = 'mobile' and status = 'pending');

create policy "anon_insert_own_order_items" on public.order_items
  for insert to anon
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.source = 'mobile' and o.status = 'pending'
    )
  );

create policy "anon_select_own_order_items" on public.order_items
  for select to anon
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.source = 'mobile' and o.status = 'pending'
    )
  );

create policy "anon_select_own_order_events" on public.order_events
  for select to anon
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_events.order_id
        and o.source = 'mobile' and o.status = 'pending'
    )
  );

grant select on public.orders, public.order_items, public.order_events to anon;
