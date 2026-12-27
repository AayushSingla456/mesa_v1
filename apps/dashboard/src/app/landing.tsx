"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Float, MeshDistortMaterial, Sphere, TorusKnot } from "@react-three/drei";
import { useRef, useState, useEffect } from "react";
import { depthIn } from "@/lib/motion";

// Premium 3D Hero Scene
function Hero3DScene() {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-40">
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#fbbf24" />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#d97706" />

        <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
          <TorusKnot args={[1.2, 0.35, 128, 32]} position={[2.5, 0.5, -1]}>
            <MeshDistortMaterial
              color="#d97706"
              roughness={0.15}
              metalness={0.95}
              distort={0.2}
              speed={2}
            />
          </TorusKnot>
        </Float>

        <Float speed={2} rotationIntensity={0.8} floatIntensity={1.5}>
          <Sphere args={[0.9, 64, 64]} position={[-2.8, -1, 0]}>
            <MeshDistortMaterial
              color="#f59e0b"
              roughness={0.2}
              metalness={0.8}
              distort={0.35}
              speed={3}
            />
          </Sphere>
        </Float>

        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}

// Food items showcase
const FEATURED_DISHES = [
  {
    id: "1",
    name: "Truffle & Aged Parmesan Tagliatelle",
    category: "Signature Pasta",
    price: "$28.00",
    desc: "Handcrafted egg pasta tossed in 24-month Parmigiano Reggiano wheel, topped with fresh Umbrian black truffle shavings.",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&q=80",
    badge: "Chef's Choice",
  },
  {
    id: "2",
    name: "Dry-Aged Wagyu Tomahawk",
    category: "Prime Cuts",
    price: "$95.00",
    desc: "45-day dry-aged Australian Wagyu M9+, seared over Japanese binchotan charcoal with bone marrow butter.",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
    badge: "Best Seller",
  },
  {
    id: "3",
    name: "Wild Alaskan King Salmon",
    category: "Seafood",
    price: "$36.00",
    desc: "Crispy skin salmon over saffron risotto, braised baby fennel, and champagne beurre blanc.",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80",
    badge: "Fresh Catch",
  },
];

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25V9" />
      </svg>
    ),
    title: "Real-Time Kitchen Sync",
    desc: "Zero-delay order propagation from guest device straight to kitchen display system & floor staff dashboard.",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    title: "Ultra-Fast Contactless Ordering",
    desc: "No apps to download. Guests scan table QR code, browse interactive menu, customize dishes, and pay instantly.",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
      </svg>
    ),
    title: "Executive Intelligence Suite",
    desc: "Live revenue stream tracking, table turn rate analytics, food cost ratios, and staff efficiency metrics.",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0f17] text-gray-100 overflow-x-hidden selection:bg-amber-500 selection:text-white">
      {/* Top Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-[#0b0f17]/90 backdrop-blur-md border-b border-white/10 py-4" : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-600 to-amber-800 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <span className="text-white font-extrabold text-lg tracking-wider">M</span>
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                MESA <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">PRO</span>
              </span>
              <p className="text-[10px] text-gray-400 tracking-widest uppercase font-medium">F&amp;B Business-in-a-Box</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
            <a href="#dishes" className="hover:text-amber-400 transition-colors">Experience Menu</a>
            <a href="#features" className="hover:text-amber-400 transition-colors">Suite Features</a>
            <a href="#tech" className="hover:text-amber-400 transition-colors">Technology</a>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/menu"
              className="text-sm font-semibold px-4 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all"
            >
              Guest View
            </Link>
            <Link
              href="/dashboard"
              className="btn-gold text-sm px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2"
            >
              <span>Control Room</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-24 pb-16 px-6">
        <Hero3DScene />

        <div className="max-w-7xl mx-auto w-full relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Next-Gen Hospitality OS
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]"
            >
              Elevate Dining Into an <span className="text-gold-gradient">Immersive Art</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-gray-400 max-w-2xl leading-relaxed font-normal"
            >
              Mesa turns traditional dining into a high-margin digital experience. Interactive 3D menus, instant contactless ordering, and real-time kitchen orchestration — all built for luxury restaurants.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <Link href="/menu" className="btn-gold px-8 py-4 rounded-xl text-base font-bold flex items-center gap-3">
                <span>Explore Guest Menu</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                </svg>
              </Link>
              <Link
                href="/dashboard"
                className="px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-all backdrop-blur-sm"
              >
                Owner Dashboard
              </Link>
            </motion.div>

            {/* Quick Stats Banner */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="pt-8 border-t border-white/10 grid grid-cols-3 gap-6"
            >
              <div>
                <p className="text-3xl font-extrabold text-white">32%</p>
                <p className="text-xs text-gray-400 mt-1">Higher Average Check</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-amber-400">&lt; 3s</p>
                <p className="text-xs text-gray-400 mt-1">Order Dispatch Latency</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-white">100%</p>
                <p className="text-xs text-gray-400 mt-1">Web-Native (Zero Apps)</p>
              </div>
            </motion.div>
          </div>

          {/* Hero Image Showcase */}
          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-amber-500/10 group"
            >
              <img
                src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1000&q=80"
                alt="Luxury Dining Experience"
                className="w-full h-[520px] object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-6 left-6 right-6 p-6 glass-card rounded-2xl border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">Featured Venue</p>
                    <h3 className="text-lg font-bold text-white mt-0.5">The Ember House · Main Dining Room</h3>
                  </div>
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Dishes Showcase */}
      <section id="dishes" className="py-24 px-6 bg-[#111827] relative border-y border-white/5 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Interactive Culinary Showcase</p>
            <h2 className="text-4xl font-extrabold text-white tracking-tight">Crafted For The Modern Palate</h2>
            <p className="text-gray-400 text-sm">Experience how Mesa presents menu items with high-definition imagery and crisp detail.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {FEATURED_DISHES.map((dish, i) => (
              <motion.div
                key={dish.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-60 overflow-hidden">
                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold bg-[#0b0f17]/80 text-amber-400 border border-amber-500/20 backdrop-blur-sm">
                      {dish.badge}
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="text-xs text-amber-500 font-semibold uppercase tracking-wider mb-1">{dish.category}</p>
                    <h3 className="text-xl font-bold text-white mb-2">{dish.name}</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{dish.desc}</p>
                  </div>
                </div>
                <div className="p-6 pt-0 flex items-center justify-between border-t border-white/5 mt-4">
                  <span className="text-xl font-extrabold text-white">{dish.price}</span>
                  <Link href="/menu" className="btn-gold text-xs px-4 py-2 rounded-lg font-bold">
                    Order Now
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section id="features" className="py-24 px-6 relative scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Built For Enterprise Operations</p>
            <h2 className="text-4xl font-extrabold text-white tracking-tight">The Three Pillars of Mesa Suite</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                viewport={{ once: true }}
                className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-amber-500/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section id="tech" className="py-24 px-6 bg-[#111827] relative border-t border-white/5 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Under the Hood</p>
            <h2 className="text-4xl font-extrabold text-white tracking-tight">Enterprise Technology, Zero Friction</h2>
            <p className="text-gray-400 text-sm">Every layer of Mesa is engineered for real-time throughput and web-native deployment — no app stores, no native builds.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                name: "Supabase Realtime",
                desc: "Postgres CDC streams every order change to the kitchen board and floor grid in under 300ms.",
                icon: "⚡",
              },
              {
                name: "Three.js 3D Engine",
                desc: "GPU-accelerated menu visuals and interactive product showcases rendered in-browser.",
                icon: "🧊",
              },
              {
                name: "Next.js Edge",
                desc: "Static-first guest pages, streamed dashboards, and instant hot-reload for staff tooling.",
                icon: "▲",
              },
              {
                name: "Row-Level Security",
                desc: "Owners, staff, and anonymous guests each see only what their role is granted — enforced at the database.",
                icon: "🔒",
              },
            ].map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-amber-500/30 transition-all"
              >
                <div className="text-2xl mb-4">{t.icon}</div>
                <h3 className="text-base font-bold text-white mb-2">{t.name}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{t.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 px-6 bg-[#070a10] text-gray-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center text-white font-black text-xs">M</div>
            <span className="text-gray-300 font-bold">MESA F&amp;B Business-in-a-Box</span>
          </div>
          <p>© 2026 Mesa Systems Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}