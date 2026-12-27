"use client";

// Order confirmation — shows the real order that was just placed (saved to
// sessionStorage by CartDrawer) and its live status from Supabase.
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";
import { mesa } from "@/lib/supabase";
import type { OrderStatus } from "mesa-shared";
import { STATUS_COLORS } from "mesa-shared";

type PlacedOrder = {
  orderId: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  total: number;
  table?: string | null;
  phone?: string | null;
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Awaiting the kitchen",
  preparing: "In the kitchen",
  ready: "Ready to serve",
  completed: "Enjoy your meal",
  cancelled: "Cancelled",
};

export default function ConfirmationPage() {
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<OrderStatus | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("mesa_last_order");
      if (raw) setOrder(JSON.parse(raw) as PlacedOrder);
    } catch {
      /* ignore */
    }
    setLoaded(true);

    // Live status: poll the order we just placed (anon can read orders).
    let active = true;
    const poll = () => {
      const raw = sessionStorage.getItem("mesa_last_order");
      if (!raw) return;
      const { orderId } = JSON.parse(raw) as PlacedOrder;
      mesa()
        .from("orders")
        .select("status")
        .eq("id", orderId)
        .maybeSingle()
        .then(
          ({ data }) => {
            if (active && data) setStatus(data.status as OrderStatus);
          },
          () => {},
        );
    };
    poll();
    const timer = setInterval(poll, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const showLiveStatus = status && status !== "cancelled";
  const accent = status ? STATUS_COLORS[status] : "#22C55E";

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0b0f17] text-gray-100">
      {/* Subtle animated background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(217, 119, 6, 0.15), transparent), radial-gradient(ellipse 50% 50% at 100% 100%, rgba(16, 185, 129, 0.05), transparent)",
          }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 py-12 text-center">
        {/* Status badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}
            className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
          <span className="text-sm font-semibold text-emerald-400">
            {order ? "Order Accepted" : "Thanks for visiting"}
          </span>
        </motion.div>

        {/* Order number */}
        {order && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mb-4"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-1">
              Order Reference
            </p>
            <p className="text-2xl font-mono font-bold text-gray-300">
              #{order.orderId.slice(0, 8).toUpperCase()}
            </p>
          </motion.div>
        )}

        {/* Live status chip */}
        {showLiveStatus && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-8"
          >
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold"
              style={{ color: accent, borderColor: `${accent}55`, backgroundColor: `${accent}14` }}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                  style={{ backgroundColor: accent }}
                />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
              </span>
              {STATUS_LABEL[status]}
            </span>
            {order?.phone && (
              <p className="mt-2 text-xs text-gray-500">
                We'll call {order.phone} when your food is ready.
              </p>
            )}
          </motion.div>
        )}

        {/* Main message */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4"
        >
          {order ? "Thank You for Ordering" : "We'd love to seat you"}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="text-gray-400 text-base leading-relaxed mb-12"
        >
          {order ? (
            <>
              Your order has been received and is now with our kitchen team.
              <br />
              The live status above updates automatically — no need to refresh.
            </>
          ) : (
            <>
              It looks like you landed here without a recent order.
              <br />
              Head to the menu to start yours.
            </>
          )}
        </motion.p>

        {/* Order summary card */}
        {order && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="glass-card rounded-2xl p-8 mb-8 text-left"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white">Order Summary</h2>
              <span className="text-xs text-gray-500">
                {order.items.length} item{order.items.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Items */}
            <div className="space-y-4 mb-6">
              {order.items.map((i, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between py-3 ${
                    idx < order.items.length - 1 ? "border-b border-white/5" : ""
                  }`}
                >
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-200">{i.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">×{i.qty}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-300">
                    ${(i.price * i.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-white/10 pt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Subtotal</span>
                <span className="text-gray-300 font-medium">${Number(order.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Service Charge (10%)</span>
                <span className="text-gray-300 font-medium">${(order.total - Number(order.subtotal)).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-base pt-2 border-t border-white/10">
                <span className="text-white font-bold">Total</span>
                <span className="text-lg font-extrabold text-white">${Number(order.total).toFixed(2)}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tracking info */}
        {order && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-12"
          >
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4">
              <p className="text-xs text-gray-500 mb-1">Estimated Prep</p>
              <p className="text-lg font-bold text-amber-400">~30 min</p>
            </div>
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4">
              <p className="text-xs text-gray-500 mb-1">Table</p>
              <p className={`text-lg font-bold ${order.table ? "text-amber-400" : "text-gray-400"}`}>
                {order.table ?? "Counter"}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4">
              <p className="text-xs text-gray-500 mb-1">Channel</p>
              <p className="text-lg font-bold text-white">Guest Web</p>
            </div>
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4">
              <p className="text-xs text-gray-500 mb-1">Payment</p>
              <p className="text-lg font-bold text-emerald-400">At Table</p>
            </div>
          </motion.div>
        )}

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/menu"
            className="w-full sm:w-auto btn-gold px-8 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.008A2.752 2.752 0 0019.06 5.7c-.483-.093-.97-.189-1.45-.27a2.726 2.726 0 00-.28-.614A3.7 3.7 0 0118.43 3.7a3.7 3.7 0 003.7-3.7h-2.878a3.7 3.7 0 00-3.7 3.7c0 .98.385 1.88 1.02 2.57-.07.1-.15.2-.22.3a4.25 4.25 0 00-4.56 4.25v.648zm-4.56 0h4.56v-.648A4.25 4.25 0 0010.223 6.75V5.7c0-1.096-.55-2.06-1.388-2.668a4.25 4.25 0 014.56-4.25h2.878c2.1 0 3.775 1.686 3.775 3.775v.218a3.775 3.775 0 003.775 3.775H24c.442 0 .8.358.8.8v1.56c0 .442-.358.8-.8.8h-2.878a4.25 4.25 0 01-3.775-4.25v-.648z" />
            </svg>
            Order More
          </Link>
          <button
            onClick={() => window.history.back()}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-all text-sm"
          >
            Return to Menu
          </button>
        </motion.div>

        {/* Help hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          className="mt-10 text-xs text-gray-600"
        >
          Questions? Contact our concierge at (555) 123-4567
        </motion.p>
      </div>
    </main>
  );
}
