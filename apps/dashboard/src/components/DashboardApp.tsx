"use client";

// The live control room: one realtime feed drives KPIs, the kitchen
// board and the floor grid — the "three screens in sync" demo moment.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { mesa } from "@/lib/supabase";
import { SPRING } from "@/lib/motion";
import KpiCard from "./KpiCard";
import LiveBoard, { type LiveOrder } from "./LiveBoard";
import TableGrid from "./TableGrid";
import type { DiningTable, OrderStatus } from "mesa-shared";

interface Toast {
  id: string;
  text: string;
  color: string;
}

export default function DashboardApp() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [locationName, setLocationName] = useState("The Ember House");
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const locationRef = useRef<string | null>(null);

  const pushToast = useCallback((id: string, text: string, color: string) => {
    setToasts((t) => [...t.slice(-3), { id, text, color }]);
    setTimeout(
      () => setToasts((t) => t.filter((x) => x.id !== `${id}`)),
      4200,
    );
  }, []);

  // Kitchen control: advance / cancel an order. The local board updates
  // optimistically; on write failure the previous status is restored.
  const ordersRef = useRef<LiveOrder[]>([]);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  const handleStatusChange = useCallback(
    (orderId: string, status: OrderStatus) => {
      const prevStatus = ordersRef.current.find((o) => o.id === orderId)?.status ?? null;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
      );
      const label: Record<OrderStatus, string> = {
        pending: "marked Pending",
        preparing: "moved to Preparing",
        ready: "marked Ready to serve",
        completed: "completed",
        cancelled: "cancelled",
      };
      pushToast(`move-${orderId}-${status}`, `Order ${orderId.slice(0, 8)} ${label[status]}`, status === "cancelled" ? "#EF4444" : "#22C55E");
      mesa()
        .from("orders")
        .update({ status })
        .eq("id", orderId)
        .then(
          ({ error }) => {
            if (error) {
              pushToast(`fail-${orderId}`, `Status change failed: ${error.message}`, "#EF4444");
              if (prevStatus) {
                setOrders((prev) =>
                  prev.map((o) => (o.id === orderId ? { ...o, status: prevStatus } : o)),
                );
              }
            }
          },
          () => {},
        );
    },
    [pushToast],
  );

  useEffect(() => {
    let cancelled = false;
    let channel: ReturnType<ReturnType<typeof mesa>["channel"]> | null = null;
    const db = mesa();

    // 1. session gate — no session? back to /login
    db.auth
      .getSession()
      .then(({ data }) => {
        if (cancelled) return;
        if (!data.session) {
          router.replace("/login");
          return;
        }
        bootstrap();
      })
      .catch(() => {
        if (!cancelled) router.replace("/login");
      });

    async function bootstrap() {
      const client = mesa();
      const { data: loc, error: locErr } = await client
        .from("locations")
        .select("id, name")
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      if (locErr) {
        setLoadError(`Could not load location: ${locErr.message}`);
        setReady(true);
        return;
      }
      if (!loc) {
        setLoadError("No location found — run supabase/seed.sql first.");
        setReady(true);
        return;
      }
      setLocationName(loc.name);
      locationRef.current = loc.id;

      let initialOrders: LiveOrder[] = [];
      try {
        const [ordersData, tablesData] = await Promise.all([
          client.mesa.getOrders(loc.id),
          client.mesa.getTables(loc.id),
        ]);
        if (cancelled) return;
        initialOrders = ordersData;
        setOrders(ordersData);
        setTables(tablesData);
      } catch (e) {
        if (cancelled) return;
        setLoadError(e instanceof Error ? e.message : String(e));
        setReady(true);
        return;
      }
      setReady(true);

      // 2. realtime: any order change re-syncs the board. New orders are
      //    detected by diffing ids (the event payload's `new` row is empty —
      //    the live table lacks `replica identity full`, so payload fields
      //    like source/total are not trustworthy here).
      const prevIdsRef = { current: new Set<string>() };
      const syncOrders = () => {
        client.mesa.getOrders(loc.id).then((rows) => {
          if (cancelled) return;
          const ids = new Set(rows.map((r) => r.id));
          const newRows = rows.filter((r) => !prevIdsRef.current.has(r.id));
          prevIdsRef.current = ids;
          setOrders(rows);
          for (const o of newRows) {
            pushToast(`order-${o.id}`, `New order · ${o.id.slice(0, 8)} · $${Number(o.total).toFixed(2)}`, "#F59E0B");
          }
        }).catch(() => {
          /* transient — next event re-syncs */
        });
      };
      // seed the diff set so the initial load doesn't toast old orders
      prevIdsRef.current = new Set(initialOrders.map((r) => r.id));

      channel = client.channel(`dashboard-orders-${loc.id}`);
      channel
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders", filter: `location_id=eq.${loc.id}` },
          () => syncOrders(),
        )
        .on("system", "postgres_changes", (status) => {
          if (cancelled) return;
          // realtime-js delivers the system payload as an object:
          // { status: "ok" | "timed_out" | "error" | "closed", extension, message }
          setLive((status as { status?: string })?.status === "ok");
        })
        .subscribe();
    }

    return () => {
      cancelled = true;
      if (channel) db.removeChannel(channel).catch(() => {});
    };
  }, [router, pushToast]);

  // KPIs — computed in an effect so `new Date()` never runs during prerender.
  // "Today" means the restaurant's local day, not UTC.
  const [kpi, setKpi] = useState({
    revenue: "$0.00",
    liveCount: 0,
    aov: "$0.00",
    busyTables: "0 / —",
    servedToday: 0,
  });
  useEffect(() => {
    const localDay = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate(),
      ).padStart(2, "0")}`;
    const today = localDay(new Date());
    const todays = orders.filter((o) => localDay(new Date(o.created_at)) === today);
    // The kitchen queue is date-agnostic: a pending order placed last night is
    // still live on the board, so KPIs must match the board (all dates).
    const liveQueue = orders.filter(
      (o) => o.status === "pending" || o.status === "preparing" || o.status === "ready",
    );
    const revenue = todays
      .filter((o) => o.status !== "cancelled")
      .reduce((s, o) => s + Number(o.total), 0);
    const aov = todays.length ? revenue / todays.length : 0;
    const busyTables = new Set(liveQueue.map((o) => o.table_id).filter(Boolean)).size;
    const servedToday = todays.filter((o) => o.status === "completed").length;
    setKpi({
      revenue: `$${revenue.toFixed(2)}`,
      liveCount: liveQueue.length,
      aov: `$${aov.toFixed(2)}`,
      busyTables: `${busyTables} / ${tables.length || "—"}`,
      servedToday,
    });
  }, [orders, tables]);

  // table_id → "Table N" for kitchen tickets (the floor grid already shows it)
  const tableNames = new Map(tables.map((t) => [t.id, t.name]));

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      {/* header */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING}
        className="mb-8 flex items-center gap-3"
      >
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"
          style={{ background: "linear-gradient(135deg,#F59E0B,#EA580C)" }}
        >
          <span className="text-lg font-black">M</span>
          <span className="-ml-0.5 text-xs">→</span>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            {locationName}
          </h1>
          <p className="text-xs text-zinc-400">
            Live control room ·{" "}
            <span
              className={`inline-flex items-center gap-1 ${
                live ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  live ? "animate-pulse bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {live ? "connected" : "connecting…"}
            </span>
          </p>
        </div>
        <button
          onClick={() =>
            mesa().auth.signOut().then(() => router.replace("/login"))
          }
          className="ml-auto rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-gray-300 transition hover:bg-white/10"
        >
          Sign out
        </button>
      </motion.header>

      {!ready ? (
        <div className="py-24 text-center text-sm text-zinc-400">
          Loading the floor…
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-400">
          <p className="font-semibold">Couldn't load live data</p>
          <p className="mt-1 font-mono text-xs">{loadError}</p>
          <button
            onClick={() => location.reload()}
            className="mt-3 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.05 }}
          className="flex flex-col gap-6"
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <KpiCard label="Revenue today" value={kpi.revenue} sub="all sources" icon="💸" />
            <KpiCard label="Live orders" value={String(kpi.liveCount)} sub="pending → ready" icon="🔥" />
            <KpiCard label="Avg order" value={kpi.aov} sub="today" icon="📊" />
            <KpiCard label="Tables in use" value={kpi.busyTables} sub="live floor" icon="🪑" />
            <KpiCard label="Served today" value={String(kpi.servedToday)} sub="completed" icon="✅" />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <LiveBoard
                orders={orders}
                onStatusChange={handleStatusChange}
                tableNames={tableNames}
              />
            </div>
            <div className="xl:col-span-2">
              <TableGrid tables={tables} orders={orders} />
            </div>
          </div>
        </motion.div>
      )}

      {/* new-order toasts */}
      <div className="pointer-events-none fixed right-5 top-5 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 80, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              transition={SPRING}
              className="rounded-xl border bg-[#111827] px-4 py-3 text-sm font-medium shadow-lg shadow-black/30"
              style={{ borderColor: `${t.color}55`, color: t.color }}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
