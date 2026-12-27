"use client";

// Premium slide-out cart drawer with dark luxury aesthetic
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { SPRING } from "@/lib/motion";
import { useCart } from "@/lib/cart-context";
import { mesa } from "@/lib/supabase";

export default function CartDrawer({ onClose }: { onClose: () => void }) {
  const { items, total, removeItem, updateQuantity, clearCart, itemCount } = useCart();
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tables, setTables] = useState<{ id: string; name: string; busy?: boolean }[]>([]);
  const [tableName, setTableName] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestNote, setGuestNote] = useState("");

  // Table picker: dining_tables is anon-readable, so the guest can reserve
  // their table and the order lands on the floor grid as PENDING. When the
  // table_availability view (patch 0004) exists, reserved tables are shown
  // as disabled so two guests can't book the same table.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const client = mesa();
        const { data: loc } = await client
          .from("locations")
          .select("id")
          .eq("slug", "ember-house")
          .maybeSingle();
        if (!loc?.id || cancelled) return;
        try {
          const avail = await client.mesa.getTableAvailability(loc.id);
          if (!cancelled)
            setTables(
              avail.map((t) => ({ id: t.id, name: t.name, busy: t.busy })),
            );
        } catch {
          // view not deployed yet — fall back to plain tables (all pickable)
          const ts = await client.mesa.getTables(loc.id);
          if (!cancelled) setTables(ts.map((t) => ({ id: t.id, name: t.name })));
        }
      } catch {
        /* no tables — picker stays hidden, order goes without a table */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePlaceOrder() {
    if (items.length === 0) return;
    setPlacing(true);
    setError(null);
    try {
      const client = mesa();
      const { data: loc } = await client.from("locations").select("id").limit(1).maybeSingle();
      if (!loc?.id) throw new Error("No location found");

      const result = await client.mesa.placeOrder({
        locationSlug: "ember-house",
        tableName: tableName ?? undefined,
        items: items.map((i) => ({ id: i.id, qty: i.quantity })),
        customer:
          guestName || guestPhone || guestNote
            ? {
                name: guestName || undefined,
                phone: guestPhone || undefined,
                note: guestNote || undefined,
              }
            : undefined,
      });

      if (result?.orderId) {
        // Persist the real order for the confirmation page (session only).
        sessionStorage.setItem(
          "mesa_last_order",
          JSON.stringify({
            orderId: result.orderId,
            items: items.map((i) => ({
              name: i.name,
              qty: i.quantity,
              price: i.price,
            })),
            subtotal: result.subtotal ?? total,
            total: result.total ?? total * 1.1,
            table: tableName,
            phone: guestPhone || null,
          }),
        );
        setPlaced(true);
        setTimeout(() => {
          clearCart();
          onClose();
          window.location.href = "/confirmation";
        }, 1200);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to place order");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={SPRING}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[#111827] border-l border-white/10 shadow-2xl shadow-black/50"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-white">Your Order</h2>
            <p className="text-xs text-gray-500">{itemCount} item{itemCount !== 1 ? "s" : ""}</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/5 hover:text-gray-300"
            aria-label="Close cart"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5">
          {placed ? (
            <div className="flex h-full flex-col items-center justify-center gap-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20"
              >
                <svg className="h-8 w-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </motion.div>
              <h3 className="text-lg font-bold text-white">Order Placed!</h3>
              <p className="text-sm text-gray-500">Redirecting to confirmation…</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
                <svg className="h-7 w-7 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343.955.955v0l.683 17.276a2.249 2.249 0 0 1-2.248 2.249H2.25M2.25 3h19.5M9.75 21h9.75c1.381 0 2.25-1.338 2.25-2.25V3h-2.25v15.75" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-400">Cart is empty</p>
              <button onClick={onClose} className="mt-1 text-xs font-bold text-amber-400 hover:text-amber-300">
                Browse menu →
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 py-4">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-14 w-14 shrink-0 rounded-lg object-cover border border-white/10"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-600">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25c-2.755 0-4.5 1.745-4.5 4.5V21M15.75 6.75h.008v3.75H12V6.75h3.75zM6.75 12.75H4.5m18-4.5V15.75M4.5 15.75h3.75m15 0h-3.75m-18-4.5v4.5m0 0v4.5h3.75v-4.5M6.75 12.75v-4.5h14.25v4.5" />
                      </svg>
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-semibold text-white">{item.name}</h4>
                    <p className="mt-0.5 text-xs text-gray-500">${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white"
                      aria-label="Decrease"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white"
                      aria-label="Increase"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                      aria-label="Remove"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L17.967 6m-1.132 4.69L15.66 9.4m4.34-1.853c-.528.374-1.06.75-1.592 1.125" />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <div className="mt-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400">
              <span className="font-semibold">{error}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && !placed && (
          <div className="border-t border-white/10 px-5 py-4">
            {/* Table picker — reserves the table on the floor grid */}
            {tables.length > 0 && (
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Dining at
                  </p>
                  {tables.some((t) => t.busy) && (
                    <p className="text-[10px] text-gray-600">dimmed = reserved now</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setTableName(null)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      tableName === null
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                        : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    Counter
                  </button>
                  {tables.map((t) => {
                    const disabled = t.busy && tableName !== t.name;
                    return (
                      <button
                        key={t.id}
                        onClick={() => !disabled && setTableName(t.name)}
                        disabled={disabled}
                        title={t.busy ? `${t.name} is reserved right now` : undefined}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                          tableName === t.name
                            ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                            : t.busy
                              ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-gray-600 line-through decoration-gray-700"
                              : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
                        }`}
                      >
                        {t.busy ? "● " : ""}{t.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Guest details — optional, used to call when the food is ready */}
            <div className="mb-4 grid grid-cols-2 gap-2">
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Name (optional)"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-amber-500/40 focus:outline-none"
              />
              <input
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="Phone (optional)"
                inputMode="tel"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-amber-500/40 focus:outline-none"
              />
              <input
                value={guestNote}
                onChange={(e) => setGuestNote(e.target.value)}
                placeholder="Allergies / special request…"
                className="col-span-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-amber-500/40 focus:outline-none"
              />
            </div>
            <div className="mb-3 flex items-center justify-between text-sm">
              <div>
                <p className="text-gray-400">Subtotal</p>
                <p className="text-xs text-gray-500">${total.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Service (10%)</p>
                <p className="text-sm font-semibold text-gray-300">${(total * 0.1).toFixed(2)}</p>
              </div>
            </div>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Total</span>
              <span className="text-lg font-bold text-white">${(total * 1.1).toFixed(2)}</span>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={placing}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-700 text-white text-sm font-bold shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all disabled:opacity-60"
            >
              {placing ? "Placing order…" : `Place Order · $${(total * 1.1).toFixed(2)}`}
            </button>
          </div>
        )}
      </motion.aside>
    </>
  );
}
