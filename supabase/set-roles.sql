-- MESA — attach roles to owner/staff users (run AFTER creating them
-- in the dashboard: Authentication -> Users -> Add user).
-- The role is stored in raw_app_meta_data, which becomes the JWT
-- "app_metadata" claim that RLS reads. Idempotent + merges safely.

update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
                              || '{"role":"owner"}'::jsonb
 where email = 'owner@mesa.dev';

update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
                              || '{"role":"staff"}'::jsonb
 where email = 'staff@mesa.dev';

-- verify
select email, raw_app_meta_data ->> 'role' as role
from auth.users
where email in ('owner@mesa.dev','staff@mesa.dev');
