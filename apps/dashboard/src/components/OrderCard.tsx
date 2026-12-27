"use client";

// Kitchen board card: shows the ticket and the actions staff can take.
// pending → Start cooking → preparing → Mark ready → ready → Complete → completed
import { motion } from "framer-motion";
import { depthIn, SPRING } from "@/lib/motion";
import StatusChip from "./StatusChip";
import type { Order, OrderItem, OrderStatus } from "mesa-shared";

type LiveOrder = Order & { items?: OrderItem[] };

const NEXT_ACTION: Partial<Record<OrderStatus, { to: OrderStatus; label: string; style: string }>> = {
  pending: { to: "preparing", label: "Start cooking", style: "bg-blue-500/15 text-blue-400 border-blue-500/30 hover:bg-blue-500/25" },
  preparing: { to: "ready", label: "Mark ready", style: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25" },
  ready: { to: "completed", label: "Complete & serve", style: "bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25" },
};

export default function OrderCard({
  order,
  onStatusChange,
  tableName,
  now,
}: {
  order: LiveOrder;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
  tableName?: string;
  now: number;
}) {
  const items = order.items ?? [];
  const action = NEXT_ACTION[order.status];
  // wait-time pressure: gray < 5m, amber 5–9m, red ≥ 10m
  const mins = Math.max(0, Math.floor((now - new Date(order.created_at).getTime()) / 60000));
  const waitTone =
    mins >= 10 ? "text-red-400" : mins >= 5 ? "text-amber-400" : "text-gray-500";

  return (
    <motion.article
      layout
      {...depthIn}
      transition={SPRING}
      style={{ transformStyle: "preserve-3d" }}
      className="rounded-xl border border-white/10 bg-[#111827] p-4 shadow-lg shadow-black/20"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-gray-500">
          #{order.id.slice(0, 8)}
        </span>
        <StatusChip status={order.status} live />
      </div>

      {/* Items: fixed-width qty column + wrapping name — receipt style */}
      {items.length > 0 ? (
        <ul className="mt-2 space-y-1 text-xs text-gray-300">
          {items.slice(0, 4).map((i) => (
            <li key={i.id} className="flex items-baseline gap-1.5 leading-snug">
              <span className="w-5 shrink-0 text-right text-[11px] font-bold text-amber-400/90 tabular-nums">
                {i.qty}×
              </span>
              <span className="min-w-0 break-words">{i.item_name}</span>
            </li>
          ))}
          {items.length > 4 && (
            <li className="pl-6 text-[10px] font-medium text-gray-500">
              +{items.length - 4} more
            </li>
          )}
        </ul>
      ) : (
        <p className="mt-2 text-xs italic text-gray-500">no items</p>
      )}

      {/* source + total: stacked so narrow columns never collide */}
      <div className="mt-3 border-t border-dashed border-white/10 pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[10px] text-gray-500">
            {order.source === "mobile" ? "📱 guest web" : "🖥️ pos"}
            {tableName ? ` · ${tableName}` : ""}
            {order.notes ? ` · “${order.notes}”` : ""}
          </p>
          <span
            className={`shrink-0 text-[10px] font-bold tabular-nums ${waitTone}`}
            title={`On the board ${mins} min`}
          >
            ⏱ {mins}m
          </span>
        </div>
        <p className="mt-1 text-right text-base font-bold text-white tabular-nums">
          ${Number(order.total).toFixed(2)}
        </p>
      </div>

      {/* kitchen actions */}
      {action && (
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() => onStatusChange(order.id, action.to)}
            className={`flex-1 rounded-lg border px-3 py-2 text-xs font-bold transition-all ${action.style}`}
          >
            {action.label}
          </button>
          <button
            onClick={() => onStatusChange(order.id, "cancelled")}
            className="rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 py-2 text-xs font-bold text-red-400 transition-all hover:bg-red-500/20"
            title="Cancel order"
          >
            ✕
          </button>
        </div>
      )}
    </motion.article>
  );
}
