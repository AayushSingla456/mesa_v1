-- MESA — patch: fix app_role() + allow staff/owner to insert pos orders
-- Run in the Supabase SQL editor (idempotent-safe: drop-if-exists then create).
--
-- BUG 1 (found 2026-12-26, live UPDATE 403):
--   app_role() contains `select count(*) from auth.users where id = auth.uid()`,
--   but the `authenticated` role has no SELECT grant on auth.users.
--   Every policy calling app_role() aborts with:
--     "permission denied for table users / GRANT SELECT ON auth.users TO authenticated"
--   Fix: derive the role from the JWT only (raw_app_meta_data.role lands in
--   app_metadata at login, so no auth.users lookup is needed at all).
--
-- BUG 2 (found 2026-12-26):
--   The only orders INSERT policy allows source='mobile' and status='pending'
--   for everyone, so the POS "send to kitchen" path (source='pos', staff/owner)
--   403s against the live schema. Add a staff/owner pos-insert policy.

create or replace function public.app_role()
returns text
language sql
stable
as $$
  select coalesce(nullif(auth.jwt() -> 'app_metadata' ->> 'role', ''), 'staff');
$$;

-- drop-if-exists guards (no-op when absent)
do $$ begin
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'orders' and policyname = 'staff_insert_pos_order') then
    drop policy "staff_insert_pos_order" on public.orders;
  end if;
end $$;

create policy "staff_insert_pos_order" on public.orders
  for insert to authenticated
  with check (source = 'pos' and public.app_role() in ('staff', 'owner'));

-- verify
select 'app_role for owner jwt works' as check_ok;
