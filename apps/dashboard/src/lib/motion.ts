// Professional motion system — clean, accessible animations for enterprise UI
import type { Transition } from "framer-motion";

export const FADE = { duration: 0.4, ease: [0.16, 1, 0.3, 1] };
export const SLIDE = { type: "spring", stiffness: 260, damping: 24 };

export const cubic = {
  cubic: "cubic-bezier(0.4, 0, 0.2, 1)",
  "cubic-smooth": "cubic-bezier(0.16, 1, 0.3, 1)",
  "ease-out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
};

export const depthIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const ENTER_VIEWPORT = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { type: "spring", stiffness: 200, damping: 24 },
};

export const TRANSITION = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.8,
};

export const TRANSITION_SLOW = {
  type: "spring",
  stiffness: 180,
  damping: 30,
  mass: 1,
};

export const TRANSITION_FAST = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.7,
};

export const FADE_FAST = { duration: 0.2, ease: "easeOut" };
export const FADE_SLOW = { duration: 0.6, ease: "easeOut" };

// Legacy exports for backwards compatibility
export const SPRING: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.8,
};

export const slideIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// Extended window type for cart toggle
declare global {
  interface Window {
    __cartToggle?: (open: boolean) => void;
  }
}