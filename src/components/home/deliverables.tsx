"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/* What a client receives, as cards that stack and settle back as you scroll past them. */

const Example = ({ dark }: { dark?: boolean }) => (
  <span className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-medium", dark ? "bg-white/10 text-white/75" : "bg-white text-ink-3 ring-1 ring-line")}>
    Example
  </span>
);

export function MapMock() {
  const rows = [
    ["Enquiry arrives", "Front desk", "WhatsApp"],
    ["Details copied", "Executive", "Excel"],
    ["Quote drafted", "Manager", "Word"],
    ["Approval chased", "Executive", "Phone"],
    ["Invoice raised", "Accounts", "Tally"],
  ];
  return (
    <div className="rounded-2xl bg-paper-2 p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink-2">Client onboarding: as it runs today</p>
        <Example />
      </div>
      <div className="space-y-2">
        {rows.map(([step, who, tool], i) => (
          <div key={step} className="grid grid-cols-[22px_minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-[13.5px] ring-1 ring-line">
            <span className={cn("grid size-[22px] place-items-center rounded-full text-[11px] font-semibold", i === 1 || i === 3 ? "bg-signal text-white" : "bg-paper-2 text-ink-2")}>
              {i + 1}
            </span>
            <span className="truncate font-medium">{step}</span>
            <span className="truncate text-ink-2">{who}</span>
            <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[12px] text-ink-2">{tool}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HoursMock() {
  const rows: [string, number][] = [["Chasing approvals", 6.5], ["Re-typing client details", 4], ["Building the weekly report", 3.5], ["Invoice follow-ups", 2]];
  return (
    <div className="rounded-2xl bg-paper-2 p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink-2">Hours lost per week, by step</p>
        <Example />
      </div>
      <div className="space-y-4">
        {rows.map(([name, h], i) => (
          <div key={name}>
            <div className="mb-1.5 flex justify-between text-[13.5px]">
              <span className="font-medium">{name}</span>
              <span className="tabular-nums text-ink-2">{h} h</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-line">
              <motion.div className={cn("h-full rounded-full", i === 0 ? "bg-signal" : "bg-ink")} initial={{ width: 0 }}
                whileInView={{ width: `${(h / 6.5) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FlowMock() {
  const steps = [
    ["Enquiry form fills the tracker", "Google Sheets"],
    ["Quote drafted from a template", "Docs + AI draft"],
    ["Approval reminder goes out on schedule", "Gmail"],
    ["Weekly report pulled from the tracker", "Sheets"],
  ];
  return (
    <div className="rounded-2xl bg-paper-2 p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink-2">Client onboarding: streamlined</p>
        <Example />
      </div>
      <ol className="relative space-y-2 before:absolute before:bottom-6 before:left-[22px] before:top-6 before:w-px before:bg-line">
        {steps.map(([s, tool]) => (
          <li key={s} className="relative flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-line">
            <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-ink text-white">
              <Check className="size-3.5" strokeWidth={3} aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-[13.5px] font-medium">{s}</span>
            <span className="hidden rounded-full bg-signal-soft px-2 py-0.5 text-[12px] text-signal sm:inline">{tool}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ResultMock() {
  const rows: [string, number, number, string][] = [["Admin hours a week", 16, 6, "h"], ["Steps from enquiry to invoice", 9, 6, ""]];
  return (
    <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 md:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[13px] font-medium text-white/75">Before and after, measured</p>
        <Example dark />
      </div>
      <div className="space-y-6">
        {rows.map(([name, a, b, unit]) => (
          <div key={name}>
            <p className="text-[13.5px] text-white/85">{name}</p>
            {[["Before", a, "bg-white/25"], ["After", b, "bg-signal"]].map(([label, v, c]) => (
              <div key={label as string} className="mt-2 grid grid-cols-[52px_minmax(0,1fr)_40px] items-center gap-3 text-[13px]">
                <span className="text-white/65">{label}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div className={cn("h-full rounded-full", c as string)} initial={{ width: 0 }} whileInView={{ width: `${((v as number) / a) * 100}%` }}
                    viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
                </div>
                <span className="text-right tabular-nums text-white">{v as number}{unit}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const CARDS = [
  { tag: "Map", title: "A map of how the work really flows", text: "Every step, who does it, which tool it lives in and how long it takes. Most teams have never seen their own process written down.", visual: <MapMock /> },
  { tag: "Pinpoint", title: "The hours, ranked", text: "Each step measured, then ranked by the time it costs every week. You see exactly where the hours go, and which fix pays back first.", visual: <HoursMock /> },
  { tag: "Streamline", title: "A redesigned workflow", text: "Duplicate steps removed, hand-offs simplified, and AI brought in only where it genuinely saves time, inside the tools you already use.", visual: <FlowMock /> },
  { tag: "Measure", title: "Measured again after 30 days", text: "We compare the numbers before and after, so the result is something you can see, not something you have to take on trust.", visual: <ResultMock />, dark: true },
];

function Card({ i, progress, card }: { i: number; progress: MotionValue<number>; card: (typeof CARDS)[number] }) {
  const n = CARDS.length;
  // Each card settles over one segment of the scroll. Ranges must stay inside 0..1 and increase,
  // or the browser's animation engine rejects them (the last card has nothing after it, so it never dims).
  const seg = 1 / (n - 1);
  const s0 = Math.min(i * seg, 0.98);
  const d0 = Math.min(i * seg + seg * 0.35, 0.97);
  const d1 = Math.min(Math.max((i + 1) * seg, d0 + 0.02), 1);
  const scale = useTransform(progress, [s0, 1], [1, 1 - (n - 1 - i) * 0.045]);
  const dim = useTransform(progress, [d0, d1], [0, i === n - 1 ? 0 : 0.5]);
  return (
    <div className="sticky top-0 flex h-dvh items-center justify-center">
      <motion.article style={{ scale, top: `calc(-4vh + ${i * 22}px)` }}
        className={cn("relative grid w-full origin-top gap-8 rounded-[32px] p-6 shadow-[0_30px_80px_-40px_rgba(17,17,19,0.35)] md:grid-cols-2 md:gap-12 md:p-12",
          card.dark ? "bg-night text-white" : "border border-line bg-white")}>
        <div className="flex flex-col justify-between gap-6">
          <div>
            <span className={cn("inline-flex rounded-full px-3 py-1 text-[13px] font-medium", card.dark ? "bg-signal text-white" : "bg-signal-soft text-signal")}>{card.tag}</span>
            <h3 className="mt-5 font-heading text-[clamp(1.7rem,3vw,2.6rem)] font-semibold">{card.title}</h3>
          </div>
          <p className={cn("max-w-md text-[1.02rem] leading-relaxed", card.dark ? "text-white/80" : "text-ink-2")}>{card.text}</p>
        </div>
        <div>{card.visual}</div>
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 rounded-[32px] bg-paper-2" />
      </motion.article>
    </div>
  );
}

export function Deliverables() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="wrap relative">
      {CARDS.map((c, i) => (
        <Card key={c.tag} i={i} progress={scrollYProgress} card={c} />
      ))}
    </div>
  );
}
