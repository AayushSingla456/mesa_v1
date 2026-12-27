"use client";

// Owner/staff sign-in. Session is stored by Supabase Auth in localStorage;
// the JWT's app_metadata.role (set via set-roles.sql) unlocks the RLS policies.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { mesa } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error: err } = await mesa().auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    if (data.session) router.replace("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0f17] px-6">
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={SPRING}
        className="w-full max-w-sm"
      >
        <div
          className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg"
          style={{ background: "linear-gradient(135deg,#F59E0B,#EA580C)" }}
        >
          <span className="text-2xl font-black">M</span>
          <span className="-ml-0.5 text-sm">→</span>
        </div>
        <h1 className="text-center text-2xl font-bold tracking-tight text-white">
          Mesa Control Room
        </h1>
        <p className="mt-1 text-center text-sm text-gray-500">
          Sign in with your owner or staff account
        </p>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="owner@mesa.dev"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm text-white placeholder:text-gray-600 outline-none transition focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
          />
          <input
            type="password"
            required
            placeholder="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm text-white placeholder:text-gray-600 outline-none transition focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
          />
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400"
            >
              {error}
            </motion.p>
          )}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={busy}
            className="rounded-xl py-3 text-sm font-semibold text-white shadow-md transition disabled:opacity-60"
            style={{ background: "linear-gradient(135deg,#F59E0B,#EA580C)" }}
          >
            {busy ? "Signing in…" : "Enter the control room"}
          </motion.button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-600">
          Accounts: <code>owner@mesa.dev</code> · <code>staff@mesa.dev</code>
        </p>
      </motion.div>
    </div>
  );
}
