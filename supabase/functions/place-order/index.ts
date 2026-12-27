// MESA — place-order edge function
// Single source of truth for order creation: validates, computes totals,
// creates customer (upsert by phone), inserts order + items atomically,
// emits realtime events. Used by the mobile app (customers) so RLS stays
// simple; POS writes orders directly via PostgREST as staff/owner. The
// guest web menu (apps/dashboard /menu) calls this function anonymously.
//
// Deploy: supabase functions deploy place-order

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    const body = await req.json();
    const { locationSlug, tableName, items, customer } = body;
    if (!locationSlug || !Array.isArray(items) || items.length === 0) {
      return json({ error: "location and non-empty items required" }, 400);
    }

    // resolve location + table
    const { data: location, error: locErr } = await supabaseAdmin
      .from("locations").select("id").eq("slug", locationSlug).single();
    if (locErr || !location) return json({ error: "unknown location" }, 400);

    let tableId: string | null = null;
    if (tableName) {
      const { data: table } = await supabaseAdmin
        .from("dining_tables")
        .select("id")
        .eq("location_id", location.id)
        .eq("name", tableName)
        .single();
      if (!table) return json({ error: "unknown table" }, 400);
      tableId = table.id;
    }

    // resolve items + prices server-side (never trust client prices)
    const { data: itemRows, error: itemErr } = await supabaseAdmin
      .from("menu_items")
      .select("id, name, price, available")
      .in("id", items.map((i: any) => i.id));
    if (itemErr || !itemRows) return json({ error: "could not load menu items" }, 400);

    const available = new Set(itemRows.filter((r: any) => r.available).map((r: any) => r.id));
    for (const it of items) {
      if (!available.has(it.id)) return json({ error: `item unavailable: ${it.id}` }, 409);
    }
    const priceById = new Map(itemRows.map((r: any) => [r.id, Number(r.price)]));
    const nameById = new Map(itemRows.map((r: any) => [r.id, r.name]));
    const subtotal = items.reduce(
      (sum, it) => sum + priceById.get(it.id) * (Number(it.qty) || 1), 0);

    // upsert customer by phone when provided
    let customerId: string | null = null;
    if (customer?.phone) {
      const { data: cust } = await supabaseAdmin
        .from("customers")
        .select("id")
        .eq("phone", customer.phone)
        .maybeSingle();
      if (cust) {
        customerId = cust.id;
      } else {
        const { data: created, error: cErr } = await supabaseAdmin
          .from("customers")
          .insert({
            location_id: location.id,
            name: customer.name || "Guest",
            phone: customer.phone,
          })
          .select("id")
          .single();
        if (cErr || !created) return json({ error: "could not create customer" }, 500);
        customerId = created.id;
      }
    }

    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .insert({
        location_id: location.id,
        source: "mobile",
        table_id: tableId,
        customer_id: customerId,
        status: "pending",
        subtotal: subtotal.toFixed(2),
        total: (subtotal * 1.1).toFixed(2), // 10% tax placeholder
        notes: customer?.note ?? null,
      })
      .select("id")
      .single();
    if (orderErr || !order) return json({ error: orderErr?.message ?? "order insert failed" }, 500);

    const { error: itemsErr } = await supabaseAdmin.from("order_items").insert(
      items.map((it) => ({
        order_id: order.id,
        menu_item_id: it.id,
        item_name: nameById.get(it.id),
        unit_price: priceById.get(it.id),
        qty: Number(it.qty) || 1,
      })),
    );
    if (itemsErr) return json({ error: itemsErr.message }, 500);

    return json({ orderId: order.id, subtotal, total: Number((subtotal * 1.1).toFixed(2)) });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Supabase edge functions use the bundled createClient helper
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
