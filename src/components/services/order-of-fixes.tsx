"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

/* The order we fix things in. Cards slide up and settle one by one as you scroll through the section. */

const STEPS = [
  { name: "Remove", text: "First, cut the steps nobody needs. The cheapest step is the one you stop doing." },
  { name: "Simplify", text: "Then shorten what is left: fewer hand-offs, fewer places the same detail lives." },
  { name: "Standardise", text: "Give each repeated task one way of being done, written down, so it no longer depends on memory." },
  { name: "Bring in AI", text: "Only now: drafting, sorting, summarising and reminding, where it genuinely saves time." },
];

function Step({ i, progress, s }: { i: number; progress: MotionValue<number>; s: (typeof STEPS)[number] }) {
  const start = i * 0.18;
  const y = useTransform(progress, [start, start + 0.25], [80, 0]);
  const opacity = useTransform(progress, [start, start + 0.2], [0.15, 1]);
  const bar = useTransform(progress, [start + 0.1, start + 0.35], ["0%", "100%"]);
  return (
    <motion.div style={{ y, opacity }} className={`flex min-h-[260px] flex-col justify-between rounded-[28px] p-7 ${i === 3 ? "bg-signal text-white" : "bg-white ring-1 ring-line"}`}>
      <div className={`h-[3px] overflow-hidden rounded-full ${i === 3 ? "bg-white/30" : "bg-line"}`}>
        <motion.div style={{ width: bar }} className={`h-full rounded-full ${i === 3 ? "bg-white" : "bg-ink"}`} />
      </div>
      <div>
        <h3 className="font-heading text-[1.7rem] font-semibold tracking-[-0.03em]">{s.name}</h3>
        <p className={`mt-3 text-[15px] leading-relaxed ${i === 3 ? "text-white/85" : "text-ink-2"}`}>{s.text}</p>
      </div>
    </motion.div>
  );
}

export function OrderOfFixes() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.55"] });
  return (
    <div ref={ref} className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((s, i) => <Step key={s.name} i={i} progress={scrollYProgress} s={s} />)}
    </div>
  );
}
