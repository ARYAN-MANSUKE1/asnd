"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

/*
  The signature scroll scene: a tangled process is mapped, its costly steps are pinpointed, then it straightens
  into a clean flow. Everything is driven by scroll position, so scrolling back up plays it in reverse.
*/

type Pt = [number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const NODES = [
  { id: 1, label: "Enquiry" },
  { id: 2, label: "Copied to Excel" },
  { id: 3, label: "Quote" },
  { id: 4, label: "Approval" },
  { id: 5, label: "Delivery" },
  { id: 6, label: "Invoice" },
  { id: 7, label: "Payment" },
];

// Costly steps that light up in the "pinpoint" stage.
const PINS: Record<number, string> = { 2: "Typed twice", 4: "Chased on WhatsApp", 7: "Tracked from memory" };

const CHAIN: [number, number, number][] = [
  [1, 2, 90], [2, 3, -120], [3, 4, 140], [4, 5, -110], [5, 6, 130], [6, 7, -150],
];
const WASTE: [number, number, number][] = [
  [2, 6, 160], [4, 1, -130], [7, 4, 120], [5, 2, -90],
];

type Layout = { w: number; h: number; font: number; padX: number; nodeH: number; before: Record<number, Pt>; after: Record<number, Pt> };

const LAYOUTS: Record<"wide" | "tall", Layout> = {
  wide: {
    w: 900, h: 720, font: 21, padX: 22, nodeH: 54,
    before: { 1: [170, 130], 2: [480, 95], 3: [760, 190], 4: [310, 330], 5: [640, 395], 6: [760, 600], 7: [200, 565] },
    after: { 1: [150, 270], 2: [300, 270], 3: [450, 270], 4: [750, 270], 5: [750, 470], 6: [450, 470], 7: [150, 470] },
  },
  tall: {
    w: 560, h: 860, font: 22, padX: 24, nodeH: 56,
    before: { 1: [160, 80], 2: [390, 175], 3: [170, 320], 4: [400, 420], 5: [150, 560], 6: [395, 680], 7: [210, 790] },
    after: { 1: [280, 80], 2: [280, 140], 3: [280, 210], 4: [280, 340], 5: [280, 470], 6: [280, 600], 7: [280, 730] },
  },
};

function curve(a: Pt, b: Pt, bend: number): string {
  const [x1, y1] = a, [x2, y2] = b;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  return `M${x1} ${y1} C${x1 + dx * 0.3 + nx * bend} ${y1 + dy * 0.3 + ny * bend} ${x1 + dx * 0.7 - nx * bend * 0.7} ${y1 + dy * 0.7 - ny * bend * 0.7} ${x2} ${y2}`;
}

function Stage({ p, kind, className }: { p: number; kind: "wide" | "tall"; className?: string }) {
  const L = LAYOUTS[kind];
  const draw = ease(seg(p, 0.02, 0.3));
  const pin = seg(p, 0.32, 0.44) * (1 - seg(p, 0.62, 0.7));
  const st = ease(seg(p, 0.6, 0.92));
  const done = seg(p, 0.92, 0.97);

  const pos = (id: number): Pt => [mix(L.before[id][0], L.after[id][0], st), mix(L.before[id][1], L.after[id][1], st)];
  const nodeW = (label: string) => label.length * L.font * 0.56 + L.padX * 2;
  const final = [1, 3, 4, 5, 6, 7].map((id) => L.after[id]);
  const finalPath = "M" + final.map(([x, y]) => `${x} ${y}`).join(" L");

  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} className={cn("h-full w-full", className)} role="img"
      aria-label="Illustration: a tangled seven-step process is mapped, three costly steps are marked, then it becomes a clean six-step flow.">
      {WASTE.map(([a, b, bend], i) => (
        <path key={`w${i}`} d={curve(pos(a), pos(b), bend * (1 - st))} fill="none"
          stroke={pin > 0.05 ? "var(--signal)" : "var(--ink-3)"} strokeWidth={kind === "tall" ? 2.4 : 1.6} strokeDasharray="5 7"
          opacity={clamp(draw * 1.6 - 0.6) * (1 - st) * (0.55 + pin * 0.45)} />
      ))}

      {CHAIN.map(([a, b, bend], k) => {
        const shown = clamp(draw * 6 - k);
        const fade = a === 2 || b === 2 ? 1 - st : 1;
        return (
          <path key={`c${k}`} d={curve(pos(a), pos(b), bend * (1 - st))} fill="none" stroke="var(--ink)"
            strokeWidth={kind === "tall" ? 2.6 : 1.8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - shown}
            opacity={fade * (0.35 + st * 0.5)} />
        );
      })}
      <path d={curve(pos(1), pos(3), 0)} fill="none" stroke="var(--ink)" strokeWidth={kind === "tall" ? 2.6 : 1.8} opacity={st * 0.85} />

      {done > 0.4 && (
        <circle r={kind === "tall" ? 9 : 7} fill="var(--signal)" opacity={done}>
          <animateMotion dur="3.4s" repeatCount="indefinite" path={finalPath} />
        </circle>
      )}

      {NODES.map((n, i) => {
        const [x, y] = pos(n.id);
        const show = clamp((draw * 7 - i) * 1.5);
        const gone = n.id === 2 ? st : 0;
        const w = nodeW(n.label), h = L.nodeH;
        const isPin = n.id in PINS;
        const hot = isPin ? pin : 0;
        const fixed = isPin && n.id !== 2 ? st : 0;
        return (
          <g key={n.id} transform={`translate(${x} ${y}) scale(${(0.85 + show * 0.15) * (1 - gone * 0.9)})`} opacity={show * (1 - gone)}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="var(--card)"
              stroke={hot > 0.05 ? "var(--signal)" : "var(--line)"} strokeWidth={hot > 0.05 ? 2.5 : 1.5} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={L.font} fontWeight={550} fill="var(--ink)"
              style={{ fontFamily: "var(--font-inter)", letterSpacing: "-0.01em" }}>
              {n.label}
            </text>
            {isPin && (
              <g transform={`translate(0 ${h / 2 + (kind === "tall" ? 24 : 20)})`} opacity={hot}>
                <rect x={-(PINS[n.id].length * L.font * 0.3 + 14)} y={-(L.font * 0.8)} width={PINS[n.id].length * L.font * 0.6 + 28}
                  height={L.font * 1.6} rx={L.font * 0.8} fill="var(--signal-soft)" />
                <text textAnchor="middle" dominantBaseline="central" fontSize={L.font * 0.86} fontWeight={600} fill="var(--signal)"
                  style={{ fontFamily: "var(--font-inter)" }}>
                  {PINS[n.id]}
                </text>
              </g>
            )}
            {fixed > 0.05 && (
              <g transform={`translate(${w / 2 - 4} ${-h / 2 + 4})`} opacity={fixed}>
                <circle r={L.font * 0.62} fill="var(--signal)" />
                <path d={`M${-L.font * 0.28} 0 L${-L.font * 0.06} ${L.font * 0.22} L${L.font * 0.3} ${-L.font * 0.22}`} fill="none"
                  stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const STEPS = [
  { name: "Map", text: "We map how the work really runs, not how it is meant to: every hand-off, every tool, every copy and paste." },
  { name: "Pinpoint", text: "We measure where the hours go and mark the steps that cost the most: details typed twice, clients chased by hand, status kept in someone's head." },
  { name: "Streamline", text: "We remove what isn't needed, simplify the rest and bring in AI only where it genuinely saves time. Then we measure again." },
];

export function Untangle() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setP(Math.round(v * 1000) / 1000));
  const phase = p < 0.31 ? 0 : p < 0.6 ? 1 : 2;

  return (
    <section ref={ref} className="relative h-[330vh]" aria-label="How an audit works, shown as a process being untangled">
      <div className="sticky top-0 flex h-dvh flex-col pb-6 pt-24 md:pt-28">
        <div className="wrap grid h-full min-h-0 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-12">
          <div className="flex flex-col lg:justify-center">
            <div className="flex items-center gap-3">
              {STEPS.map((s, i) => (
                <div key={s.name} className="flex-1">
                  <div className="h-[3px] overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-signal" style={{ width: `${clamp((p - i * 0.31) / 0.31) * 100}%` }} />
                  </div>
                  <p className={cn("mt-2 text-[13px] font-medium transition-colors", phase === i ? "text-ink" : "text-ink-3")}>{s.name}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-6 hidden lg:block">
              {STEPS.map((s, i) => (
                <div key={s.name} className={cn("border-l-2 py-4 pl-5 transition-all duration-500",
                  phase === i ? "border-signal opacity-100" : "border-line opacity-35")}>
                  <h3 className="h3">{s.name}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-ink-2">{s.text}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-4 min-h-[92px] lg:hidden">
              <AnimatePresence mode="wait">
                <motion.div key={phase} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
                  <h3 className="text-[1.3rem] font-semibold">{STEPS[phase].name}</h3>
                  <p className="mt-1 text-[15px] leading-snug text-ink-2">{STEPS[phase].text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="grain relative min-h-0 flex-1 overflow-hidden rounded-[28px] border border-line bg-paper-2 p-3 pb-12 md:p-6 md:pb-12">
            <Stage p={p} kind="tall" className="md:hidden" />
            <Stage p={p} kind="wide" className="hidden md:block" />
            <p className="absolute bottom-3 left-4 text-[12px] text-ink-3 md:bottom-4 md:left-6">
              Illustration of a typical service business. Your audit maps your own process.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
