// MESA — shared domain types (mirror supabase/migrations/0001_init.sql)

export type OrderStatus = "pending" | "preparing" | "ready" | "completed" | "cancelled";
export type OrderSource = "pos" | "mobile";

export interface Location {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  created_at: string;
}

export interface MenuCategory {
  id: string;
  location_id: string;
  name: string;
  sort_order: number;
}

export interface MenuItem {
  id: string;
  location_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  available: boolean;
  image_url: string | null;
}

export interface DiningTable {
  id: string;
  location_id: string;
  name: string;
  seats: number;
}

export interface Customer {
  id: string;
  location_id: string | null;
  name: string;
  phone: string | null;
  loyalty_points: number;
}

export interface Order {
  id: string;
  location_id: string;
  source: OrderSource;
  table_id: string | null;
  customer_id: string | null;
  status: OrderStatus;
  subtotal: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price: number;
  qty: number;
}

export interface OrderEvent {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

export interface CartLine {
  id: string;          // menu_item_id
  qty: number;
}

export interface PlaceOrderRequest {
  locationSlug: string;
  tableName?: string;
  items: CartLine[];
  customer?: {
    name?: string;
    phone?: string;
    note?: string;
  };
}

export interface PlaceOrderResult {
  orderId: string;
  subtotal: number;
  total: number;
}

// ---- design tokens shared across all three surfaces ----
export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "#F59E0B",     // amber
  preparing: "#3B82F6",   // blue
  ready: "#22C55E",       // green
  completed: "#9CA3AF",   // gray
  cancelled: "#EF4444",   // red
};

export const ACCENT = { from: "#F59E0B", to: "#EA580C" };
