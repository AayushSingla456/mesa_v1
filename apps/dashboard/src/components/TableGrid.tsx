"use client";

import { motion } from "framer-motion";
import type { DiningTable } from "mesa-shared";

export default function TableGrid({
  tables,
  orders,
}: {
  tables: DiningTable[];
  orders: { id: string; status: string; table_id: string | null }[];
}) {
  const busyByTable = new Map<string, string>();
  for (const o of orders) {
    if (
      o.table_id &&
      (o.status === "pending" || o.status === "preparing" || o.status === "ready")
    ) {
      busyByTable.set(o.table_id, o.status);
    }
  }

  const STATUS_COLOR: Record<string, string> = {
    pending: "#F59E0B",
    preparing: "#3B82F6",
    ready: "#22C55E",
  };

  return (
    <section className="rounded-xl border border-white/10 bg-[#111827] p-4">
      <h2 className="mb-3 text-sm font-semibold text-gray-300">Floor · live tables</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {tables.map((t) => {
          const status = busyByTable.get(t.id);
          const color = status ? STATUS_COLOR[status] : "#4B5563";
          return (
            <motion.div
              key={t.id}
              layout
              animate={status ? { scale: [1, 1.04, 1] } : {}}
              transition={{ duration: 0.5 }}
              className="rounded-xl border p-3 text-center"
              style={{
                borderColor: status ? `${color}55` : "rgba(255,255,255,0.08)",
                backgroundColor: status ? `${color}14` : "rgba(255,255,255,0.03)",
              }}
            >
              <p className="text-xs font-semibold text-gray-500">{t.name}</p>
              <p className="text-lg font-bold text-white tabular-nums">{t.seats}</p>
              <p
                className="mt-1 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: status ? STATUS_COLOR[status] : "#6B7280" }}
              >
                {status ?? "free"}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
