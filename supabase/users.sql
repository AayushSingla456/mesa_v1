-- MESA — create owner + staff auth users (version-proof)
-- Inserts directly into auth.users with a real bcrypt password, confirmed
-- email, and the role in raw_app_meta_data (which RLS reads). Idempotent:
-- safe to re-run. Change the two passwords below before running.
--
-- LIVE instance credentials (Supabase zarnuulyiwlctyunnokk):
--   owner@mesa.dev / mesa@developement   (role: owner, full CRUD)
--   staff@mesa.dev — password not recorded here; reset via SQL if needed.

create extension if not exists pgcrypto;

insert into auth.users (id, aud, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values (
  gen_random_uuid(),
  'authenticated',
  'owner@mesa.dev',
  crypt('change-me-owner', gen_salt('bf')),   -- <-- owner password
  now(),
  '{"role":"owner","provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb
)
on conflict (email) do nothing;

insert into auth.users (id, aud, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values (
  gen_random_uuid(),
  'authenticated',
  'staff@mesa.dev',
  crypt('change-me-staff', gen_salt('bf')),   -- <-- staff password
  now(),
  '{"role":"staff","provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb
)
on conflict (email) do nothing;

-- verify
select email, raw_app_meta_data ->> 'role' as role from auth.users
where email in ('owner@mesa.dev', 'staff@mesa.dev');
