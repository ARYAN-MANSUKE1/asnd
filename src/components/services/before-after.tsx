"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* Pick an area of work, then flip between how it runs today and how it runs once streamlined. */

const AREAS = [
  {
    id: "follow-ups",
    name: "Client follow-ups",
    before: ["Reminders sent by hand when someone remembers", "Spread across WhatsApp, calls and email", "No record of who was chased, or when", "Clients feel nagged, or forgotten"],
    after: ["Every open item has one owner and a due date", "Reminders go out on a schedule you set", "One place shows who has replied", "Your team only steps in when a client is stuck"],
  },
  {
    id: "reporting",
    name: "Reporting",
    before: ["The same report rebuilt every week", "Numbers copied from three different tools", "Formatting takes longer than the analysis", "Errors spotted after the report has gone out"],
    after: ["One source of truth for the numbers", "The report fills itself from that source", "Your team reviews and adds commentary", "AI drafts the summary; a person signs it off"],
  },
  {
    id: "documents",
    name: "Document collection",
    before: ["A fresh request written for every client", "Files arrive by email, WhatsApp and in person", "Someone checks by hand what is still missing", "The deadline week is always a scramble"],
    after: ["A standard checklist per type of client", "One upload link, files land in the right folder", "Missing items are visible at a glance", "Reminders start weeks before the deadline"],
  },
  {
    id: "onboarding",
    name: "Onboarding",
    before: ["Every new client set up differently", "Details asked for twice, by two people", "Welcome emails written from scratch", "Nobody is sure which step is done"],
    after: ["One intake form feeds every tool", "A checklist that runs the same every time", "Welcome emails drafted from a template", "Progress visible to the whole team"],
  },
  {
    id: "enquiries",
    name: "Enquiries and inboxes",
    before: ["Leads wait hours or days for a reply", "Two people answer the same enquiry", "Good leads go cold after one message", "Nobody knows where enquiries come from"],
    after: ["Every enquiry lands in one list", "A first reply goes out within minutes", "Follow-ups continue until there is an answer", "Sources tracked, so you know what works"],
  },
  {
    id: "data-entry",
    name: "Data entry",
    before: ["Details typed from one sheet into another", "Then typed again into the accounting tool", "Small typos turn into big reconciliations", "Hours a week that nobody counts"],
    after: ["Entered once, at the source", "Flows to the sheets and tools that need it", "Checks catch mismatches before they spread", "Those hours go back to client work"],
  },
];

export function BeforeAfter() {
  const [area, setArea] = useState(AREAS[0].id);
  const [after, setAfter] = useState(false);
  const a = AREAS.find((x) => x.id === area)!;
  const items = after ? a.after : a.before;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] lg:gap-10">
      <LayoutGroup id="areas">
        <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" role="tablist" aria-label="Areas of work">
          {AREAS.map((x) => (
            <button key={x.id} role="tab" aria-selected={area === x.id} onClick={() => setArea(x.id)}
              className={cn("relative shrink-0 rounded-full px-5 py-3 text-left text-[15px] font-medium transition-colors lg:rounded-2xl lg:py-4 lg:text-[1.1rem]",
                area === x.id ? "text-white" : "text-ink-2 hover:text-ink")}>
              {area === x.id && <motion.span layoutId="area-pill" className="absolute inset-0 -z-10 rounded-full bg-ink lg:rounded-2xl" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
              {x.name}
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div className={cn("relative overflow-hidden rounded-[32px] p-6 transition-colors duration-700 md:p-10", after ? "bg-night text-white" : "bg-paper-2")}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="font-heading text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold tracking-[-0.03em]">{a.name}</h3>
          <div className={cn("relative flex rounded-full p-1", after ? "bg-white/10" : "bg-white ring-1 ring-line")} role="group" aria-label="Show before or after">
            {["Today", "Streamlined"].map((label, i) => {
              const on = after === (i === 1);
              return (
                <button key={label} onClick={() => setAfter(i === 1)} aria-pressed={on}
                  className={cn("relative z-10 h-10 rounded-full px-4 text-[14px] font-medium transition-colors", on ? (after ? "text-ink" : "text-white") : after ? "text-white/75" : "text-ink-2")}>
                  {on && <motion.span layoutId="ba-thumb" className={cn("absolute inset-0 -z-10 rounded-full", after ? "bg-white" : "bg-ink")} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-10 space-y-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((it, i) => (
              <motion.li key={`${area}-${after}-${it}`} layout initial={{ opacity: 0, x: after ? 24 : -24 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: after ? -24 : 24 }} transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className={cn("flex items-start gap-3.5 rounded-2xl px-4 py-4 text-[1rem] md:text-[1.05rem]", after ? "bg-white/[0.06] ring-1 ring-white/10" : "bg-white ring-1 ring-line")}>
                <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full", after ? "bg-signal text-white" : "bg-paper-2 text-ink-3")}>
                  {after ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" strokeWidth={3} aria-hidden />}
                </span>
                {it}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p className={cn("mt-6 text-[13px]", after ? "text-white/60" : "text-ink-3")}>
          {after ? "A typical end state. Your own version depends on what the audit finds." : "What we hear most often from small teams."}
        </p>
      </div>
    </div>
  );
}
