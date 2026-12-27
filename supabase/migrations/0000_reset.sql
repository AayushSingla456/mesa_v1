-- ============================================================
-- MESA — reset (idempotent)
-- Run this BEFORE re-applying 0001_init.sql when the project
-- was partially applied. Safe to run on a clean project too.
-- ============================================================

-- drop mesa tables (dependency order, cascade)
drop table if exists public.order_events;
drop table if exists public.order_items;
drop table if exists public.orders;
drop table if exists public.customers;
drop table if exists public.dining_tables;
drop table if exists public.menu_items;
drop table if exists public.menu_categories;
drop table if exists public.locations;

-- drop mesa types
drop type if exists public.order_status;
drop type if exists public.order_source;

-- drop mesa functions
drop function if exists public.log_order_status();
drop function if exists public.set_updated_at();
drop function if exists public.app_role();
drop function if exists public.is_owner();

-- remove realtime publication memberships so 0001 can re-add them
do $$
begin
  if exists (select 1 from pg_publication_tables
             where pubname = 'supabase_realtime'
               and schemaname = 'public' and tablename = 'orders') then
    execute 'alter publication supabase_realtime drop table public.orders';
  end if;
  if exists (select 1 from pg_publication_tables
             where pubname = 'supabase_realtime'
               and schemaname = 'public' and tablename = 'order_events') then
    execute 'alter publication supabase_realtime drop table public.order_events';
  end if;
end $$;

-- done. Now run 0001_init.sql, then seed.sql.
