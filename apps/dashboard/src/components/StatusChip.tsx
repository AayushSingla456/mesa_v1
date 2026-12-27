"use client";

import { STATUS_COLORS, type OrderStatus } from "mesa-shared";

const LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function StatusChip({
  status,
  live = false,
}: {
  status: OrderStatus;
  /** pulse the dot while the order is live (not completed/cancelled) */
  live?: boolean;
}) {
  const color = STATUS_COLORS[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: `${color}1a`, color }}
    >
      <span className="relative flex h-2 w-2">
        {live && status !== "completed" && status !== "cancelled" && (
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40"
            style={{ backgroundColor: color }}
          />
        )}
        <span
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
        />
      </span>
      {LABELS[status]}
    </span>
  );
}
