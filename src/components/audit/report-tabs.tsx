"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FlowMock, HoursMock, MapMock, ResultMock } from "@/components/home/deliverables";
import { cn } from "@/lib/utils";

/* A look inside the report: one tab per section, with an example of each. */

const TABS = [
  { id: "map", label: "Process map", text: "Every step of the process as it runs today: who does it, in which tool, and how long it takes.", view: <MapMock /> },
  { id: "hours", label: "Hours ranked", text: "Each step measured and ranked by the hours it costs every week, so the first fix is obvious.", view: <HoursMock /> },
  { id: "flow", label: "New workflow", text: "The same process redesigned: steps removed, hand-offs simplified, and AI only where it earns its place.", view: <FlowMock /> },
  { id: "result", label: "Before and after", text: "What we will measure again after 30 days, so you can see the change rather than take it on trust.", view: <div className="rounded-3xl bg-night p-3"><ResultMock /></div> },
];

export function ReportTabs() {
  const [tab, setTab] = useState(TABS[0].id);
  const t = TABS.find((x) => x.id === tab)!;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)] lg:gap-14">
      <div role="tablist" aria-label="Sections of the audit report" className="flex flex-col gap-1">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} id={`tab-${x.id}`} aria-controls="report-panel"
            onClick={() => setTab(x.id)}
            className={cn("relative rounded-2xl px-5 py-4 text-left transition-colors duration-300", tab === x.id ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
            {tab === x.id && <motion.span layoutId="report-tab" className="absolute inset-0 -z-10 rounded-2xl bg-white shadow-[0_10px_30px_-18px_rgba(17,17,19,0.35)] ring-1 ring-line" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
            <span className="block font-heading text-[1.2rem] font-semibold tracking-[-0.02em]">{x.label}</span>
            <AnimatePresence initial={false}>
              {tab === x.id && (
                <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35 }} className="block overflow-hidden text-[14.5px] leading-relaxed text-ink-2">
                  <span className="block pt-1.5">{x.text}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>
      <div id="report-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="relative min-h-[380px] rounded-[30px] border border-line bg-white p-4 md:p-6">
        <AnimatePresence mode="wait">
          <motion.div key={t.id} initial={{ opacity: 0, y: 16, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(4px)" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            {t.view}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
