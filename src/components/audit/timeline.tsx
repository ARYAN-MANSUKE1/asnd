"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

/* The audit, step by step. A line fills as you scroll and each step lights up as the line reaches it. */

const STEPS = [
  { when: "Day 1", title: "Walkthrough call", time: "30 minutes", text: "You show us how the work runs today. We ask a lot of “and then what happens?”" },
  { when: "Days 2 to 5", title: "Mapping", time: "A few short questions", text: "We map every step, hand-off and tool, and send you a handful of questions to fill the gaps." },
  { when: "Days 6 to 9", title: "Measuring", time: "Nothing needed from you", text: "We estimate how long each step takes and how often it happens, then rank the steps by hours lost." },
  { when: "Day 10", title: "Findings session", time: "45 minutes", text: "We walk you through the map, the ranked list and the redesigned workflow, and agree what to change first." },
  { when: "Weeks 3 to 6", title: "Streamline together", time: "Optional", text: "If you want, we put the top one or two changes in place with your team, then measure again after 30 days." },
];

export function AuditTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.65", "end 0.55"] });
  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", setP);

  return (
    <ol ref={ref} className="relative">
      <div aria-hidden className="absolute bottom-3 left-[15px] top-3 w-[2px] rounded-full bg-line md:left-[calc(30%+15px)]" />
      <motion.div aria-hidden style={{ scaleY: scrollYProgress }} className="absolute bottom-3 left-[15px] top-3 w-[2px] origin-top rounded-full bg-signal md:left-[calc(30%+15px)]" />
      {STEPS.map((s, i) => {
        const on = p >= i / STEPS.length - 0.02;
        return (
          <li key={s.title} className="relative grid gap-2 pb-14 pl-12 last:pb-0 md:grid-cols-[30%_minmax(0,1fr)] md:gap-0 md:pl-0">
            <div className="md:pr-12 md:text-right">
              <p className={cn("font-heading text-[1.05rem] font-semibold transition-colors duration-500", on ? "text-ink" : "text-ink-3")}>{s.when}</p>
              <p className="text-[14px] text-ink-3">{s.time}</p>
            </div>
            <span className={cn("absolute left-[6px] top-[3px] grid size-5 place-items-center rounded-full border-2 bg-white transition-colors duration-500 md:left-[calc(30%+6px)]",
              on ? "border-signal" : "border-line")}>
              <span className={cn("size-2 rounded-full transition-colors duration-500", on ? "bg-signal" : "bg-transparent")} />
            </span>
            <div className={cn("transition-opacity duration-500 md:pl-12", on ? "opacity-100" : "opacity-40")}>
              <h3 className="h3">{s.title}</h3>
              <p className="mt-2 max-w-xl text-[1.02rem] leading-relaxed text-ink-2">{s.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
