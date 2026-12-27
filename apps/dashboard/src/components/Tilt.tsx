"use client";

// 3D pointer-tilt wrapper: ±10° rotateX/Y under perspective, spring back on leave.
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export default function Tilt({
  children,
  max = 10,
  scale = 1.02,
  className = "",
}: {
  children: React.ReactNode;
  max?: number;
  scale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 260, damping: 24 });
  const ry = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 260, damping: 24 });

  return (
    <div
      ref={ref}
      style={{ perspective: 1000 }}
      className={className}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width);
        y.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        x.set(0.5);
        y.set(0.5);
      }}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        whileHover={{ scale }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
