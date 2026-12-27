"use client";

// Premium layout with navbar, content, and cart provider
import { AnimatePresence } from "framer-motion";
import { CartProvider } from "@/lib/cart-context";
import NavBar from "./NavBar";
import CartDrawer from "./CartDrawer";
import { useState, useEffect } from "react";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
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
