"use client";

import { forwardRef, useRef } from "react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/utils";

/* The tools a small Indian business already runs on, connected into one workflow (animated beams from Magic UI). */

const Tool = forwardRef<HTMLDivElement, { name: string; short: string; className?: string }>(({ name, short, className }, ref) => (
  <div ref={ref} title={name} className={cn("z-10 flex items-center gap-3 rounded-full border border-line bg-white p-1.5 shadow-[0_6px_20px_-12px_rgba(17,17,19,0.25)] sm:py-2 sm:pl-2 sm:pr-4", className)}>
    <span className="grid size-10 place-items-center rounded-full bg-paper-2 text-[12px] font-semibold text-ink sm:size-9">{short}</span>
    <span className="hidden whitespace-nowrap text-[14px] font-medium sm:inline">{name}</span>
  </div>
));
Tool.displayName = "Tool";

const LEFT = [["Gmail", "Gm"], ["WhatsApp Business", "Wa"], ["Excel", "Xl"]];
const RIGHT = [["Google Sheets", "Gs"], ["Tally", "Ta"], ["Zoho", "Zo"]];

export function ToolsBeam() {
  const box = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const l = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const r = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const beam = { containerRef: box, gradientStartColor: "#d66f46", gradientStopColor: "#ebb39a", pathColor: "#435a86", pathOpacity: 0.25, pathWidth: 1.5, duration: 4.5 };

  return (
    <>
    <div ref={box} className="relative mx-auto flex w-full max-w-4xl items-center justify-between gap-4 py-6 sm:gap-6">
      <div className="flex flex-col gap-8">
        {LEFT.map(([n, s], i) => <Tool key={n} ref={l[i]} name={n} short={s} className={i === 1 ? "-ml-2 sm:ml-6" : ""} />)}
      </div>
      <div ref={hub} className="z-10 grid size-20 shrink-0 place-items-center rounded-[26px] bg-night text-white shadow-[0_20px_50px_-20px_rgba(17,17,19,0.6)] md:size-24">
        <Logo className="h-4 w-auto md:h-5" />
      </div>
      <div className="flex flex-col items-end gap-8">
        {RIGHT.map(([n, s], i) => <Tool key={n} ref={r[i]} name={n} short={s} className={i === 1 ? "-mr-2 sm:mr-6" : ""} />)}
      </div>
      {l.map((ref, i) => <AnimatedBeam key={`l${i}`} {...beam} fromRef={ref} toRef={hub} curvature={(1 - i) * 40} delay={i * 0.4} />)}
      {r.map((ref, i) => <AnimatedBeam key={`r${i}`} {...beam} fromRef={hub} toRef={ref} curvature={(1 - i) * 40} delay={1 + i * 0.4} />)}
    </div>
    <p className="text-center text-[13px] text-ink-3 sm:hidden">{[...LEFT, ...RIGHT].map(([n]) => n).join(" \u00b7 ")}</p>
    </>
  );
}
