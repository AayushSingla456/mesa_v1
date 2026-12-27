-- MESA — role grants (run in the SQL editor ONCE, after 0001 + seed)
-- RLS controls which rows; GRANTs control which operations are allowed at all.
-- Safe to re-run.

-- menu + floor: public read (customers see the menu without logging in)
grant select on public.locations, public.menu_categories,
              public.menu_items, public.dining_tables
  to anon, authenticated;

-- mobile customers may insert their own pending order + items
grant insert on public.orders, public.order_items to anon;

-- staff/owner: full management via their policies
grant all on public.locations, public.menu_categories, public.menu_items,
            public.dining_tables, public.customers, public.orders,
            public.order_items, public.order_events
  to authenticated;

-- service role (edge functions) always gets everything
grant all on public.locations, public.menu_categories, public.menu_items,
            public.dining_tables, public.customers, public.orders,
            public.order_items, public.order_events
  to service_role;

-- verify: all four should print true
select
  has_table_privilege('anon', 'public.locations', 'select')       as anon_read_menu,
  has_table_privilege('anon', 'public.orders', 'insert')          as anon_insert_order,
  has_table_privilege('authenticated', 'public.orders', 'update') as staff_manage_orders,
  has_table_privilege('service_role', 'public.orders', 'select')  as service_select;
