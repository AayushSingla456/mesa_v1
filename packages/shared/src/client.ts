// MESA — Supabase client factory + typed table helpers
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Location, MenuCategory, MenuItem, DiningTable, Customer,
  Order, OrderItem, OrderEvent, PlaceOrderRequest, PlaceOrderResult,
} from "./types";

export type MesaClient = SupabaseClient & { mesa: MesaApi };

export interface MesaApi {
  getMenu(locationId: string): Promise<{ categories: MenuCategory[]; items: MenuItem[] }>;
  getTables(locationId: string): Promise<DiningTable[]>;
  /**
   * Busy-state per table (patch 0004). Returns [] when the
   * `table_availability` view has not been created yet, so callers can
   * fall back to plain `getTables`.
   */
  getTableAvailability(locationId: string): Promise<(DiningTable & { busy: boolean })[]>;
  getOrders(locationId: string, opts?: { status?: string }): Promise<(Order & { items?: OrderItem[] })[]>;
  placeOrder(req: PlaceOrderRequest): Promise<PlaceOrderResult>;
}

function buildApi(client: SupabaseClient): MesaApi {
  return {
    async getMenu(locationId) {
      const [catRes, itemRes] = await Promise.all([
        client.from("menu_categories").select("*").eq("location_id", locationId).order("sort_order"),
        client.from("menu_items").select("*").eq("location_id", locationId),
      ]);
      if (catRes.error) throw new Error(`menu_categories: ${catRes.error.message}`);
      if (itemRes.error) throw new Error(`menu_items: ${itemRes.error.message}`);
      const items = (itemRes.data ?? []).map((r: any) => ({
        ...r,
        price: Number(r.price),
      }));
      return { categories: (catRes.data ?? []) as MenuCategory[], items: items as MenuItem[] };
    },
    async getTables(locationId) {
      const res = await client.from("dining_tables").select("*").eq("location_id", locationId);
      if (res.error) throw new Error(`dining_tables: ${res.error.message}`);
      return (res.data ?? []) as DiningTable[];
    },
    async getTableAvailability(locationId) {
      const res = await client
        .from("table_availability")
        .select("table_id, location_id, name, seats, busy")
        .eq("location_id", locationId);
      if (res.error) throw new Error(`table_availability: ${res.error.message}`);
      return (res.data ?? []).map((r: any) => ({
        id: r.table_id,
        location_id: r.location_id,
        name: r.name,
        seats: Number(r.seats),
        busy: Boolean(r.busy),
      }));
    },
    async getOrders(locationId, opts) {
      let q = client.from("orders").select("*, order_items(*)").eq("location_id", locationId);
      if (opts?.status) q = q.eq("status", opts.status);
      const res = await q;
      if (res.error) throw new Error(`orders: ${res.error.message}`);
      // PostgREST embeds land under `order_items`; Postgres numerics arrive as
      // strings. Normalize both so every client (dashboard / mobile / POS)
      // gets a consistent shape.
      return (res.data ?? []).map((row: any) => ({
        ...row,
        items: (row.order_items ?? []).map((i: any) => ({
          ...i,
          unit_price: Number(i.unit_price),
          qty: Number(i.qty),
        })),
        subtotal: Number(row.subtotal),
        total: Number(row.total),
      })) as (Order & { items?: OrderItem[] })[];
    },
    async placeOrder(req) {
      // server-side pricing + totals via edge function; falls back to direct
      // PostgREST insert when the function is not deployed (local dev).
      const { data, error } = await client.functions.invoke("place-order", { body: req });
      const err = error as { status?: number; message?: string } | undefined;
      // Fallback when the function is not deployed (404) or unreachable from
      // this client (NetworkError: CORS preflight fails in browsers when the
      // function isn't deployed; native has no preflight and gets a 404).
      // Any other failure (5xx, validation) is a real function error: surface it.
      if (error && err?.status && err.status !== 404) throw new Error(err.message ?? String(error));
      if (data && "orderId" in data) return data as PlaceOrderResult;

      // fallback path (function not deployed yet): direct insert
      const { data: location } = await client
        .from("locations").select("id").eq("slug", req.locationSlug).single();
      if (!location) throw new Error("unknown location");
      // resolve the table so the floor grid reserves it (mirrors the
      // edge function: unknown table name → hard error)
      let tableId: string | null = null;
      if (req.tableName) {
        const { data: table } = await client
          .from("dining_tables")
          .select("id")
          .eq("location_id", location.id)
          .eq("name", req.tableName)
          .maybeSingle();
        if (!table) throw new Error("unknown table");
        tableId = table.id;
      }
      // best-effort customer upsert by phone (mirrors the edge function).
      // Fails silently if anon has no insert grant — the order still lands.
      let customerId: string | null = null;
      if (req.customer?.phone) {
        const { data: existing } = await client
          .from("customers")
          .select("id")
          .eq("phone", req.customer.phone)
          .maybeSingle();
        if (existing) {
          customerId = existing.id;
        } else {
          const { data: created, error: cErr } = await client
            .from("customers")
            .insert({
              location_id: location.id,
              name: req.customer.name || "Guest",
              phone: req.customer.phone,
            })
            .select("id")
            .maybeSingle();
          if (!cErr && created) customerId = created.id;
        }
      }
      const { data: itemRows } = await client
        .from("menu_items").select("id, name, price, available")
        .in("id", req.items.map((i) => i.id));
      const price = new Map((itemRows ?? []).map((r) => [r.id, Number(r.price)]));
      const name = new Map((itemRows ?? []).map((r) => [r.id, r.name]));
      const subtotal = req.items.reduce((s, i) => s + (price.get(i.id) ?? 0) * i.qty, 0);
      const { data: order, error: oErr } = await client
        .from("orders").insert({
          location_id: location.id,
          source: "mobile",
          table_id: tableId,
          customer_id: customerId,
          status: "pending",
          subtotal: subtotal.toFixed(2),
          total: (subtotal * 1.1).toFixed(2), // 10% tax placeholder — matches place-order function
          notes: req.customer?.note ?? null,
        }).select("id").single();
      if (oErr || !order) throw new Error(oErr?.message ?? "order insert failed");
      await client.from("order_items").insert(
        req.items.map((i) => ({
          order_id: order.id,
          menu_item_id: i.id,
          item_name: name.get(i.id),
          unit_price: price.get(i.id),
          qty: i.qty,
        })),
      );
      return { orderId: order.id, subtotal, total: Number((subtotal * 1.1).toFixed(2)) };
    },
  };
}

export function createMesaClient(url: string, anonKey: string): MesaClient {
  const client = createClient(url, anonKey, {
    realtime: { params: { eventsPerSecond: 10 } },
  }) as SupabaseClient;
  const mesa = buildApi(client);
  return Object.assign(client, { mesa });
}

export { Location, Customer, Order, OrderItem, OrderEvent };
