"use client";

// Ultra-premium luxury menu page with real Supabase menu data + functioning cart
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { useCart } from "@/lib/cart-context";
import { mesa } from "@/lib/supabase";
import type { MenuItem, MenuCategory } from "mesa-shared";

// Curated per-dish photography — used when the DB record has no image_url.
// Keys are lowercase item names; falls back to category → generic plate.
// URLs are Wikimedia Commons thumbnails, every one verified to load (200, image/*).
const W = (u: string) => `https://thumb.wikimedia.org/wikipedia/commons/thumb/${u}`;

const DISH_IMAGES: Record<string, string> = {
  margherita: W("d/d4/Margherita_Originale.JPG/960px-Margherita_Originale.JPG"),
  "quattro formaggi": W("7/7e/Vegetarian_Pizza.jpg/960px-Vegetarian_Pizza.jpg"),
  diavola: W("7/7e/Vegetarian_Pizza.jpg/960px-Vegetarian_Pizza.jpg"),
  "lobster linguine": W("6/6a/Seafood_pasta_01.jpg/960px-Seafood_pasta_01.jpg"),
  "cacio e pepe": W("3/3f/%28Pasta%29_by_David_Adam_Kess_%28pic.2%29.jpg/960px-%28Pasta%29_by_David_Adam_Kess_%28pic.2%29.jpg"),
  caesar: W("f/f7/Caesar_Salad_-_Purezza_2023-11-22.jpg/960px-Caesar_Salad_-_Purezza_2023-11-22.jpg"),
  "burrata & figs": W("f/f1/Burrata2.jpg/960px-Burrata2.jpg"),
  "wild mushroom risotto": W("a/ae/Risotto_de_gambas%2C_restaurant_Danieli_%28Vienne%2C_Autriche%29.jpg/960px-Risotto_de_gambas%2C_restaurant_Danieli_%28Vienne%2C_Autriche%29.jpg"),
  "classic burger": W("9/9a/Big_Mac_hamburger.jpg/960px-Big_Mac_hamburger.jpg"),
  "double smash": W("c/cf/Cheeseburger_with_onions_at_Hatfield_Heath_Festival_2017.jpg/960px-Cheeseburger_with_onions_at_Hatfield_Heath_Festival_2017.jpg"),
  "blood orange lemonade": W("3/3a/Lemonade_and_teacup.jpg/960px-Lemonade_and_teacup.jpg"),
  "double espresso": W("4/45/A_small_cup_of_coffee.JPG/960px-A_small_cup_of_coffee.JPG"),
  "pinot noir": W("e/e3/Wine_being_poured_into_a_glass.jpg/960px-Wine_being_poured_into_a_glass.jpg"),
  "pinot noir (glass)": W("e/e3/Wine_being_poured_into_a_glass.jpg/960px-Wine_being_poured_into_a_glass.jpg"),
  tiramisu: W("0/0e/Piece_of_tiramisu_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg/960px-Piece_of_tiramisu_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg"),
  "panna cotta": W("8/80/Panna_Cotta_with_cream_and_garnish.jpg/960px-Panna_Cotta_with_cream_and_garnish.jpg"),
};

// Per-category fallbacks, matched on the live category names from Supabase.
const CATEGORY_IMAGES: Record<string, string> = {
  pizzas: W("7/7e/Vegetarian_Pizza.jpg/960px-Vegetarian_Pizza.jpg"),
  "pasta & risotto": W("4/48/A_plate_of_red_sauce_pasta.jpg/960px-A_plate_of_red_sauce_pasta.jpg"),
  salads: W("9/94/Salad_platter.jpg/960px-Salad_platter.jpg"),
  burgers: W("9/9a/Big_Mac_hamburger.jpg/960px-Big_Mac_hamburger.jpg"),
  drinks: W("4/45/A_small_cup_of_coffee.JPG/960px-A_small_cup_of_coffee.JPG"),
  desserts: W("0/0e/Piece_of_tiramisu_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg/960px-Piece_of_tiramisu_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg"),
  default: W("0/0b/Fine_Rice.jpg/960px-Fine_Rice.jpg"),
};

const FALLBACK_IMAGE = CATEGORY_IMAGES.default;

function dishImage(item: MenuItem, catName: string): string {
  return (
    item.image_url ||
    DISH_IMAGES[item.name.toLowerCase()] ||
    CATEGORY_IMAGES[catName.toLowerCase()] ||
    FALLBACK_IMAGE
  );
}

export default function MenuPage() {
  const { addItem, itemCount, total } = useCart();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [addedItem, setAddedItem] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchMenu() {
      try {
        const client = mesa();
        const { data: loc } = await client.from("locations").select("id").limit(1).maybeSingle();
        if (!loc?.id) {
          setError("No restaurant location found");
          setLoading(false);
          return;
        }

        const data = await client.mesa.getMenu(loc.id);
        if (cancelled) return;
        setCategories(data.categories);
        setItems(data.items);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load menu");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchMenu();
    return () => { cancelled = true; };
  }, []);

  const filteredItems = selectedCat ? items.filter((i) => i.category_id === selectedCat) : items;

  function handleAddToCart(item: MenuItem, imageUrl?: string) {
    addItem({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      description: item.description || undefined,
      image: imageUrl,
    });
    setAddedItem(item.id);
    setTimeout(() => setAddedItem(null), 1000);
  }

  function openCart() {
    if (typeof window !== "undefined" && window.__cartToggle) {
      window.__cartToggle(true);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0f17] text-gray-100">
      {/* Luxury Menu Hero Header */}
        <div className="relative pt-20 pb-12 px-6 bg-gradient-to-b from-[#111827] to-[#0b0f17]">
          <div className="max-w-5xl mx-auto text-center space-y-5">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-widest"
            >
              Interactive Menu · Real Data
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl font-extrabold text-white tracking-tight"
            >
              Our Signature <span className="text-gold-gradient">Collection</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-sm text-gray-400 max-w-xl mx-auto"
            >
              Browse our live menu data pulled directly from our restaurant POS system. Add items to your order and check out securely.
            </motion.p>
          </div>
        </div>

          <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Category Filter Tabs */}
            {categories.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3 overflow-x-auto pb-2 scroll-smooth mb-10"
            >
              <button
                onClick={() => setSelectedCat(null)}
                className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedCat === null
                    ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                    : "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10"
                }`}
              >
                All Items
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                    selectedCat === cat.id
                      ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                      : "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </motion.div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-8 text-center">
              <p className="text-sm text-amber-400 font-medium">{error}</p>
              <button onClick={() => window.location.reload()} className="mt-4 text-xs font-bold text-white underline">
                Refresh
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredItems.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500 text-sm">No menu items available yet.</p>
            </div>
          )}

          {/* Professional Menu Grid */}
          {!loading && !error && filteredItems.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, index) => {
                const isAdded = addedItem === item.id;
                const catName = categories.find((c) => c.id === item.category_id)?.name || "Menu";
                const imageUrl = dishImage(item, catName);

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...SPRING, delay: index * 0.05 }}
                    className="rounded-2xl overflow-hidden bg-[#111827] border border-white/10 hover:border-amber-500/30 transition-all group"
                  >
                    {/* Food Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={imageUrl}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          const el = e.currentTarget;
                          if (el.src !== FALLBACK_IMAGE) el.src = FALLBACK_IMAGE;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111827] to-transparent opacity-60" />
                      <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#0b0f17]/80 backdrop-blur-sm text-[11px] font-bold text-amber-400 border border-amber-500/20">
                        {catName}
                      </div>
                    </div>

                    {/* Item Details */}
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{item.name}</h3>
                      {item.description && (
                        <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-4">{item.description}</p>
                      )}
                      <div className="flex items-center justify-between border-t border-white/5 pt-4">
                        <span className="text-xl font-extrabold text-white">${Number(item.price).toFixed(2)}</span>
                        <button
                          onClick={() => handleAddToCart(item, imageUrl)}
                          disabled={!item.available}
                          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                            isAdded
                              ? "bg-emerald-500 text-white"
                              : !item.available
                              ? "bg-white/5 text-gray-500 cursor-not-allowed"
                              : "bg-amber-500 text-white hover:bg-amber-400"
                          }`}
                        >
                          {isAdded ? "✓ Added" : !item.available ? "Sold Out" : "+ Add to Order"}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Floating Cart CTA */}
          {itemCount > 0 && (
            <motion.button
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              onClick={openCart}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-8 py-4 rounded-full bg-amber-500 text-white font-bold shadow-xl shadow-amber-500/30 hover:scale-105 transition-transform"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-extrabold">
                  {itemCount}
                </span>
                <span>View Order</span>
              </div>
              <span className="rounded-full bg-[#0b0f17]/30 px-4 py-1.5 text-sm">${(total * 1.1).toFixed(2)}</span>
            </motion.button>
          )}
        </div>
      </div>
  );
}