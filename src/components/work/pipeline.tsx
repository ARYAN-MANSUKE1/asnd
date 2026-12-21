"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/* Case study: our own outreach. One lead travels through the pipeline as you scroll; scroll up and it travels back. */

const STAGES = [
  { name: "Find", text: "Each weekday morning it looks for businesses with a clear sign of repetitive work, such as a new job posting for data entry or operations.", card: "New company found" },
  { name: "Check", text: "It confirms the company's own website and the contact details published there, and skips anything it cannot verify.", card: "Website and email confirmed" },
  { name: "Write", text: "It drafts a personal first email based on what the company actually does.", card: "Personal email drafted" },
  { name: "Send", text: "A limited number go out each day, spaced out the way a person would send them. No address is ever written to twice.", card: "Sent at 10:31" },
  { name: "Follow up", text: "Four days later, one polite follow-up, and only to people who have not replied.", card: "One follow-up queued" },
  { name: "Track", text: "Every reply and status lands in one shared sheet, so nobody has to remember who said what.", card: "Reply logged in the sheet" },
];

export function Pipeline() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [stage, setStage] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setStage(Math.min(STAGES.length - 1, Math.floor(v * STAGES.length * 0.999))));

  return (
    <section ref={ref} className="relative h-[300vh]" aria-label="How our outreach pipeline works">
      <div className="sticky top-0 flex h-dvh items-center pt-16">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow eyebrow-dot">The streamlined version</p>
            <h2 className="h2 mt-4">Six steps that now run without us.</h2>
            <div className="relative mt-8 min-h-[150px]">
              <AnimatePresence mode="wait">
                <motion.div key={stage} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.35 }}>
                  <p className="font-heading text-[1.5rem] font-semibold tracking-[-0.03em]">{STAGES[stage].name}</p>
                  <p className="mt-2 max-w-md text-[1.05rem] leading-relaxed text-ink-2">{STAGES[stage].text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative rounded-[32px] bg-paper-2 p-4 md:p-6">
            <ol className="space-y-2">
              {STAGES.map((s, i) => (
                <li key={s.name} className={cn("relative flex h-[60px] items-center justify-between rounded-2xl px-5 transition-colors duration-500 md:h-[66px]",
                  i < stage ? "bg-white text-ink" : i === stage ? "bg-white text-ink" : "bg-transparent text-ink-3")}>
                  <span className="flex items-center gap-3 text-[15px] font-medium">
                    <span className={cn("grid size-6 place-items-center rounded-full transition-colors duration-500", i < stage ? "bg-ink text-white" : i === stage ? "bg-signal text-white" : "bg-line")}>
                      {i < stage ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                    {s.name}
                  </span>
                  {i === stage && (
                    <motion.span layoutId="lead-card" transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      className="rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(17,17,19,0.6)]">
                      {s.card}
                    </motion.span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
