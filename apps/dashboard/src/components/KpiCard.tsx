"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Tilt from "./Tilt";

export default function KpiCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <Tilt className="w-full">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="rounded-xl border border-white/10 bg-[#111827] p-5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{label}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white tabular-nums">
              {value}
            </p>
            {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
          </div>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
            style={{ background: "linear-gradient(135deg,#F59E0B14,#EA580C14)" }}
          >
            {icon}
          </div>
        </div>
      </motion.div>
    </Tilt>
  );
}
