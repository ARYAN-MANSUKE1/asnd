"use client";

import { useEffect } from "react";
import { motion } from "motion/react";

let loaded = false;

/** A light fade between pages. The first page a visitor opens shows at once, without waiting for JavaScript. */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => { loaded = true; }, []);
  return (
    <motion.div
      initial={loaded ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
