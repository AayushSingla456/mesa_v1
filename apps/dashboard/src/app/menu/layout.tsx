"use client";

import { AnimatePresence } from "framer-motion";
import { CartProvider } from "@/lib/cart-context";
import NavBar from "@/components/NavBar";
import CartDrawer from "@/components/CartDrawer";
import { useState, useEffect } from "react";

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);

  // Provide cart toggle globally so any component can trigger it
  useEffect(() => {
    (window as any).__cartToggle = (open: boolean) => setCartOpen(open);
    return () => {
      delete (window as any).__cartToggle;
    };
  }, []);

  return (
    <CartProvider>
      <div className="min-h-screen bg-[#0b0f17]">
        <NavBar />
        <div className="pt-16">{children}</div>
        <AnimatePresence>
          {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
        </AnimatePresence>
      </div>
    </CartProvider>
  );
}
