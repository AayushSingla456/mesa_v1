-- MESA seed data — realistic single-location demo
-- Plain SQL (no psql variables) — safe to run in the Supabase SQL editor
-- Run after 0001_init.sql (and 0000_reset.sql if re-applying). Idempotent:
-- clears mesa demo data first, so it can be re-run safely.

truncate public.order_events, public.order_items, public.orders,
        public.customers, public.dining_tables, public.menu_items,
        public.menu_categories, public.locations;

-- ---------- location ----------
insert into public.locations (id, name, slug, address) values
  ('3f6a2b1c-0000-4000-8000-000000000001', 'The Ember House', 'ember-house', '14 Alder Lane, Springfield');

-- ---------- categories ----------
insert into public.menu_categories (id, location_id, name, sort_order) values
  ('3f6a2b1c-0000-4000-8000-000000000101', '3f6a2b1c-0000-4000-8000-000000000001', 'Pizzas', 1),
  ('3f6a2b1c-0000-4000-8000-000000000102', '3f6a2b1c-0000-4000-8000-000000000001', 'Pasta & Risotto', 2),
  ('3f6a2b1c-0000-4000-8000-000000000103', '3f6a2b1c-0000-4000-8000-000000000001', 'Salads', 3),
  ('3f6a2b1c-0000-4000-8000-000000000104', '3f6a2b1c-0000-4000-8000-000000000001', 'Burgers', 4),
  ('3f6a2b1c-0000-4000-8000-000000000105', '3f6a2b1c-0000-4000-8000-000000000001', 'Drinks', 5),
  ('3f6a2b1c-0000-4000-8000-000000000106', '3f6a2b1c-0000-4000-8000-000000000001', 'Desserts', 6);

-- ---------- menu items ----------
insert into public.menu_items (id, location_id, category_id, name, description, price, available, image_url) values
  ('3f6a2b1c-0000-4000-8000-000000000201', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000101', 'Margherita', 'San Marzano tomato, fior di latte, basil, olive oil', 9.50, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000202', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000101', 'Quattro Formaggi', 'Mozzarella, gorgonzola, parmesan, pecorino on tomato', 11.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000203', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000101', 'Diavola', 'Spicy salami, chili honey, fior di latte', 12.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000204', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000102', 'Lobster Linguine', 'Butter-poached lobster tail, cherry tomato, bisque cream', 19.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000205', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000102', 'Cacio e Pepe', 'Tonnarelli, pecorino romano, cracked black pepper', 13.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000206', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000103', 'Caesar', 'Little gem, sourdough croutons, parmesan, caesar dressing', 8.50, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000207', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000103', 'Burrata & Figs', 'Burrata, roasted figs, thyme, balsamic, toasted walnuts', 11.50, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000208', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000102', 'Wild Mushroom Risotto', 'Porcini, shiitake, carnaroli rice, aged parmesan', 14.50, false, null),
  ('3f6a2b1c-0000-4000-8000-000000000209', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000104', 'Classic Burger', 'Chargrilled beef, cheddar, pickles, house sauce, brioche', 12.50, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000210', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000104', 'Double Smash', 'Two smashed patties, American cheese, caramelized onion', 14.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000211', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000105', 'Blood Orange Lemonade', 'Blood orange, raw sugar, fresh mint', 4.50, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000212', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000105', 'Double Espresso', 'Single-origin Ethiopian blend', 3.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000213', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000105', 'Pinot Noir (glass)', 'Willamette Valley, 2022', 8.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000214', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000106', 'Tiramisu', 'Mascarpone, espresso-soaked savoiardi, cocoa', 7.00, true, null),
  ('3f6a2b1c-0000-4000-8000-000000000215', '3f6a2b1c-0000-4000-8000-000000000001', '3f6a2b1c-0000-4000-8000-000000000106', 'Panna Cotta', 'Vanilla bean, berry compote', 6.50, true, null);

-- ---------- dining tables ----------
insert into public.dining_tables (id, location_id, name, seats) values
  ('3f6a2b1c-0000-4000-8000-000000000301', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 1', 2),
  ('3f6a2b1c-0000-4000-8000-000000000302', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 2', 2),
  ('3f6a2b1c-0000-4000-8000-000000000303', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 3', 4),
  ('3f6a2b1c-0000-4000-8000-000000000304', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 4', 4),
  ('3f6a2b1c-0000-4000-8000-000000000305', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 5', 4),
  ('3f6a2b1c-0000-4000-8000-000000000306', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 6', 6),
  ('3f6a2b1c-0000-4000-8000-000000000307', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 7', 8),
  ('3f6a2b1c-0000-4000-8000-000000000308', '3f6a2b1c-0000-4000-8000-000000000001', 'Table 8', 2);

-- ---------- demo customers (loyalty history for dashboard) ----------
insert into public.customers (id, location_id, name, phone, loyalty_points) values
  ('3f6a2b1c-0000-4000-8000-000000000401', '3f6a2b1c-0000-4000-8000-000000000001', 'Ava Thompson',  '+1-555-0101', 80),
  ('3f6a2b1c-0000-4000-8000-000000000402', '3f6a2b1c-0000-4000-8000-000000000001', 'Liam Garcia',   '+1-555-0102', 45),
  ('3f6a2b1c-0000-4000-8000-000000000403', '3f6a2b1c-0000-4000-8000-000000000001', 'Noor Patel',    '+1-555-0103', 10);

-- ---------- sample live orders so dashboard/POS demos have data on day one ----------
insert into public.orders (id, location_id, source, table_id, customer_id, status, subtotal, total, notes) values
  ('3f6a2b1c-0000-4000-8000-000000000501', '3f6a2b1c-0000-4000-8000-000000000001', 'mobile', '3f6a2b1c-0000-4000-8000-000000000305', '3f6a2b1c-0000-4000-8000-000000000401', 'pending',   23.00, 25.30, 'Extra napkins please'),
  ('3f6a2b1c-0000-4000-8000-000000000502', '3f6a2b1c-0000-4000-8000-000000000001', 'pos',    '3f6a2b1c-0000-4000-8000-000000000303', '3f6a2b1c-0000-4000-8000-000000000402', 'preparing', 31.50, 34.65, null),
  ('3f6a2b1c-0000-4000-8000-000000000503', '3f6a2b1c-0000-4000-8000-000000000001', 'mobile', '3f6a2b1c-0000-4000-8000-000000000307', null,                          'ready',     56.00, 61.60, 'Anniversary - dessert on the house'),
  ('3f6a2b1c-0000-4000-8000-000000000504', '3f6a2b1c-0000-4000-8000-000000000001', 'pos',    '3f6a2b1c-0000-4000-8000-000000000301', null,                          'completed', 18.50, 20.35, null);

insert into public.order_items (order_id, menu_item_id, item_name, unit_price, qty) values
  ('3f6a2b1c-0000-4000-8000-000000000501', '3f6a2b1c-0000-4000-8000-000000000201', 'Margherita', 9.50, 2),
  ('3f6a2b1c-0000-4000-8000-000000000501', '3f6a2b1c-0000-4000-8000-000000000211', 'Blood Orange Lemonade', 4.50, 2),
  ('3f6a2b1c-0000-4000-8000-000000000502', '3f6a2b1c-0000-4000-8000-000000000205', 'Cacio e Pepe', 13.00, 1),
  ('3f6a2b1c-0000-4000-8000-000000000502', '3f6a2b1c-0000-4000-8000-000000000209', 'Classic Burger', 12.50, 1),
  ('3f6a2b1c-0000-4000-8000-000000000502', '3f6a2b1c-0000-4000-8000-000000000213', 'Pinot Noir (glass)', 8.00, 1),
  ('3f6a2b1c-0000-4000-8000-000000000503', '3f6a2b1c-0000-4000-8000-000000000204', 'Lobster Linguine', 19.00, 2),
  ('3f6a2b1c-0000-4000-8000-000000000503', '3f6a2b1c-0000-4000-8000-000000000214', 'Tiramisu', 7.00, 2),
  ('3f6a2b1c-0000-4000-8000-000000000503', '3f6a2b1c-0000-4000-8000-000000000210', 'Double Smash', 14.00, 2),
  ('3f6a2b1c-0000-4000-8000-000000000503', '3f6a2b1c-0000-4000-8000-000000000215', 'Panna Cotta', 6.50, 1),
  ('3f6a2b1c-0000-4000-8000-000000000504', '3f6a2b1c-0000-4000-8000-000000000206', 'Caesar', 8.50, 1),
  ('3f6a2b1c-0000-4000-8000-000000000504', '3f6a2b1c-0000-4000-8000-000000000212', 'Double Espresso', 3.00, 2);

-- ---------- matching status events ----------
insert into public.order_events (order_id, status, note) values
  ('3f6a2b1c-0000-4000-8000-000000000501', 'pending',   'Order placed via QR at Table 5'),
  ('3f6a2b1c-0000-4000-8000-000000000502', 'pending',   'Order placed at POS'),
  ('3f6a2b1c-0000-4000-8000-000000000502', 'preparing', null),
  ('3f6a2b1c-0000-4000-8000-000000000503', 'pending',   'Order placed via QR at Table 7'),
  ('3f6a2b1c-0000-4000-8000-000000000503', 'preparing', null),
  ('3f6a2b1c-0000-4000-8000-000000000503', 'ready',     'Sent to runner'),
  ('3f6a2b1c-0000-4000-8000-000000000504', 'pending',   'Order placed at POS'),
  ('3f6a2b1c-0000-4000-8000-000000000504', 'preparing', null),
  ('3f6a2b1c-0000-4000-8000-000000000504', 'completed', 'Order closed');
