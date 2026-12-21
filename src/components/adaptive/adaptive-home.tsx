"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { industries, byId, type Experience } from "@/lib/industry-experiences";
import { ButtonLink } from "@/components/site/button-link";
import { Faq, commonFaq } from "@/components/site/sections";

const easing = [0.22, 1, 0.36, 1] as const;
const bookingHref = (id: string) => id ? `/request-audit/?industry=${encodeURIComponent(id)}` : "/request-audit/";

const problems = [
  { id: "repeat", label: "Repetitive manual work", typical: "The same details are copied, checked and chased in more than one place.", friction: "Every repeat creates another chance for delay, inconsistency or rework.", improve: "Capture once, make ownership visible and use a repeatable checklist for routine steps." },
  { id: "systems", label: "Disconnected software", typical: "People bridge tools by retyping values or sending status updates by hand.", friction: "The team loses time reconciling versions and asking which record is current.", improve: "Map the source of truth and connect only the handoffs that need to move." },
  { id: "scattered", label: "Scattered information", typical: "Context is split across messages, files and individual memory.", friction: "A handoff starts with searching for the latest instruction or attachment.", improve: "Give the process one clear record, owner and place for exceptions." },
  { id: "response", label: "Slow customer responses", typical: "A request waits until someone notices it and works out who should reply.", friction: "Good service depends on availability and memory instead of a visible queue.", improve: "Acknowledge, route and remind on routine requests while people handle nuanced cases." },
  { id: "reporting", label: "Manual reporting", typical: "Numbers are assembled from several sources before the actual analysis begins.", friction: "Preparation consumes time and definitions can vary between reports.", improve: "Agree definitions, reduce repeated collection and leave review and interpretation with the team." },
  { id: "delays", label: "Operational delays", typical: "Work sits between steps while an input, approval or next owner is unclear.", friction: "A blocked task can look active even when nobody can move it forward.", improve: "Show blocked states, due dates, dependencies and the person responsible for the next decision." },
];

function ProblemExplorer() {
  const [active, setActive] = useState(0);
  const problem = problems[active];
  return (
    <div className="grid gap-6 lg:grid-cols-[.82fr_1.18fr] lg:gap-12">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1" role="group" aria-label="Explore business bottlenecks">
        {problems.map((item, index) => (
          <button key={item.id} type="button" aria-pressed={active === index} onClick={() => setActive(index)}
            className={`group flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${active === index ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-2 hover:border-ink/40 hover:text-ink"}`}>
            <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[11px] ${active === index ? "bg-signal text-white" : "bg-paper-2 text-ink-2"}`}>{String(index + 1).padStart(2, "0")}</span>
            <span>{item.label}</span><ChevronRight className={`ml-auto size-4 transition-transform ${active === index ? "translate-x-0.5 text-white/70" : "text-ink-3"}`} />
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={problem.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25, ease: easing }}
          className="relative overflow-hidden rounded-[30px] border border-white/70 bg-white p-6 shadow-[0_24px_64px_-48px_rgba(34,48,77,.28)] sm:p-8 lg:p-10">
          <div aria-hidden className="absolute -right-16 -top-16 size-52 rounded-full border border-night/10" />
          <p className="eyebrow eyebrow-dot">A common operational pattern</p>
          <h3 className="mt-3 max-w-2xl font-heading text-2xl font-semibold">{problem.label}</h3>
          <div className="relative mt-7 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-5"><p className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">What happens</p><p className="mt-2 text-sm leading-relaxed text-ink-2">{problem.typical}</p></div>
            <div className="rounded-2xl bg-white p-5"><p className="text-[11px] font-semibold uppercase tracking-wider text-signal">Why it slows down</p><p className="mt-2 text-sm leading-relaxed text-ink-2">{problem.friction}</p></div>
            <div className="rounded-2xl bg-night p-5 text-white"><p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">A better process</p><p className="mt-2 text-sm leading-relaxed text-white/85">{problem.improve}</p></div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function IndustryGrid({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label="Choose an industry">
      {industries.map((industry, index) => (
        <button key={industry.id} type="button" aria-pressed={selected === industry.id} onClick={() => onSelect(industry.id)}
          className={`group relative min-h-36 overflow-hidden rounded-[22px] border p-5 text-left transition-[background,border-color,transform] duration-300 hover:-translate-y-0.5 ${selected === industry.id ? "border-ink bg-night text-white" : "border-line bg-white text-ink hover:border-ink/40"}`}>
          <span className={`text-[11px] font-semibold uppercase tracking-[.14em] ${selected === industry.id ? "text-white/55" : "text-ink-3"}`}>Industry {String(index + 1).padStart(2, "0")}</span>
          <span className="mt-3 block font-heading text-xl font-semibold tracking-tight">{industry.label}</span>
          <span className={`mt-2 block max-w-sm text-[13px] leading-relaxed ${selected === industry.id ? "text-white/75" : "text-ink-2"}`}>{industry.workflow}</span>
          <span className={`absolute bottom-4 right-4 grid size-8 place-items-center rounded-full transition-colors ${selected === industry.id ? "bg-signal text-white" : "bg-paper text-ink-2 group-hover:bg-paper-2"}`} aria-hidden>{selected === industry.id ? <Check size={15} /> : <ArrowRight size={15} />}</span>
        </button>
      ))}
    </div>
  );
}

function WorkflowStory({ item }: { item: Experience }) {
  const [view, setView] = useState<"today" | "redesigned">("today");
  const [activeStage, setActiveStage] = useState(0);
  const steps = view === "today" ? item.today : item.redesigned;
  const stageIndex = Math.min(activeStage, steps.length - 1);
  const improvement = item.redesigned[Math.min(stageIndex, item.redesigned.length - 1)];
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-12">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_30px_80px_-55px_rgba(34,48,77,.45)]">
          <div className="border-b border-line/80 bg-paper px-5 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-3"><p className="text-[11px] font-semibold uppercase tracking-[.13em] text-ink-3">Illustrative workflow</p><span className="rounded-full bg-signal-soft px-2.5 py-1 text-[10px] font-semibold text-ink">No live systems</span></div>
            <h3 className="mt-2 font-heading text-xl font-semibold">{item.workflow}</h3>
            <div className="mt-4 flex rounded-full bg-white p-1 ring-1 ring-line" role="group" aria-label="Compare workflow"><button onClick={() => { setView("today"); setActiveStage(0); }} aria-pressed={view === "today"} className={`min-h-9 flex-1 rounded-full px-3 text-xs font-semibold transition-colors ${view === "today" ? "bg-ink text-white" : "text-ink-2 hover:text-ink"}`}>Current process</button><button onClick={() => { setView("redesigned"); setActiveStage(0); }} aria-pressed={view === "redesigned"} className={`min-h-9 flex-1 rounded-full px-3 text-xs font-semibold transition-colors ${view === "redesigned" ? "bg-ink text-white" : "text-ink-2 hover:text-ink"}`}>Possible redesign</button></div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="relative space-y-2 before:absolute before:bottom-6 before:left-[14px] before:top-5 before:w-px before:bg-line">
              <motion.span aria-hidden className="absolute left-[14px] top-5 z-[1] h-[calc(100%-2.75rem)] w-px origin-top bg-signal/70" animate={{ scaleY: stageIndex / Math.max(1, steps.length - 1) }} transition={{ duration: .32, ease: easing }} />
              {steps.map((step, index) => <button key={`${view}-${index}-${step}`} onClick={() => setActiveStage(index)} onFocus={() => setActiveStage(index)} aria-current={stageIndex === index ? "step" : undefined} className={`relative flex min-h-10 w-full items-center gap-3 rounded-xl px-2 text-left text-[13px] transition-[background,color] duration-300 ${stageIndex === index ? "bg-paper font-semibold text-ink" : "text-ink-2 hover:bg-paper/60"}`}><motion.span animate={{ scale: stageIndex === index ? 1.06 : 1 }} transition={{ type: "spring", stiffness: 420, damping: 34 }} className={`z-10 grid size-6 shrink-0 place-items-center rounded-full border transition-[background,border-color,color] duration-300 ${stageIndex === index ? "border-signal bg-signal text-white shadow-[0_0_0_4px_rgba(214,111,70,.12)]" : view === "redesigned" && index < stageIndex ? "border-night bg-night text-white" : "border-line bg-white text-ink-3"}`}>{view === "redesigned" && index < stageIndex ? <Check size={12} /> : index + 1}</motion.span>{step}</button>)}
            </div>
            <AnimatePresence mode="wait"><motion.div key={`${item.id}-${view}-${stageIndex}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .24, ease: easing }} className="mt-5 min-h-[230px] rounded-2xl border border-white/10 bg-night p-4 text-white shadow-[0_14px_32px_-22px_rgba(34,48,77,.7)] sm:p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-white/55">Stage {String(stageIndex + 1).padStart(2, "0")} · {view === "today" ? "current" : "redesigned"}</p>
              <h4 className="mt-2 font-heading text-lg font-semibold">{steps[stageIndex]}</h4>
              <p className="mt-2 text-[13px] leading-relaxed text-white/80">{view === "today" ? item.manualWork : `A possible next step: ${improvement}.`}</p>
              <div className="mt-4 border-t border-white/15 pt-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-white/55">Possible system roles</p><p className="mt-1 text-[12px] leading-relaxed text-white/75">{item.systems}</p></div>
            </motion.div></AnimatePresence>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-3">Typical process illustration. Tools and steps depend on the business; no integration or result is promised.</p>
      </aside>

      <div className="space-y-3" aria-label="Workflow stages">
        {steps.map((step, index) => <motion.article key={`${view}-${step}-${index}`} onViewportEnter={() => setActiveStage(index)} viewport={{ amount: .55, once: false }} className={`min-h-48 rounded-[24px] border p-5 transition-[background,border-color] duration-300 sm:min-h-[32vh] sm:p-7 ${stageIndex === index ? "border-signal/50 bg-signal-soft/40 shadow-[0_16px_40px_-34px_rgba(214,111,70,.55)]" : "border-line bg-white"}`}>
          <div className="flex items-start justify-between gap-4"><span className="text-[11px] font-semibold uppercase tracking-[.14em] text-ink-3">Step {String(index + 1).padStart(2, "0")}</span>{stageIndex === index && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-signal">In focus</span>}</div>
          <h4 className="mt-4 font-heading text-xl font-semibold">{step}</h4>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-white p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-signal">Manual work / friction</p><p className="mt-1 text-[12px] leading-relaxed text-ink-2">{view === "today" && index === item.frictionIndex ? item.friction : item.manualWork}</p></div>
            <div className="rounded-xl border border-line bg-white p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-ink-3">Possible improvement</p><p className="mt-1 text-[12px] leading-relaxed text-ink-2">{view === "today" ? improvement : "This step is part of a possible redesign; the right choice depends on the audit."}</p></div>
          </div>
        </motion.article>)}
        <div className="rounded-2xl border border-line bg-paper p-4"><p className="flex items-center gap-2 text-xs font-semibold text-ink"><Workflow size={15} className="text-signal" />Tasks that might be coordinated</p><p className="mt-2 text-[13px] leading-relaxed text-ink-2">{item.automate}</p><p className="mt-4 flex items-center gap-2 text-xs font-semibold text-ink"><ShieldCheck size={15} className="text-night" />Human review stays with</p><p className="mt-2 text-[13px] leading-relaxed text-ink-2">{item.human}</p></div>
      </div>
    </div>
  );
}

function HoursCalculator() {
  const [people, setPeople] = useState(3);
  const [minutes, setMinutes] = useState(15);
  const [times, setTimes] = useState(5);
  const [reduction, setReduction] = useState(40);
  const hours = useMemo(() => people * minutes * times / 60, [people, minutes, times]);
  const fields = [["People doing the task", people, setPeople, 1, 50, ""], ["Minutes per person", minutes, setMinutes, 1, 240, " min"], ["Times per week", times, setTimes, 1, 100, ""], ["Assumed reduction", reduction, setReduction, 0, 90, "%"]] as const;
  return <div className="grid gap-8 rounded-[30px] border border-white/15 bg-night p-6 text-white shadow-[0_28px_70px_-48px_rgba(34,48,77,.55)] md:grid-cols-[1fr_.9fr] md:p-9">
    <div><p className="text-[11px] font-semibold uppercase tracking-[.15em] text-white/55">Illustrative estimate</p><h3 className="mt-3 font-heading text-2xl font-semibold">Put a number on the repeated work.</h3><p className="mt-2 max-w-lg text-sm leading-relaxed text-white/75">Use your own inputs. The reduction is hypothetical and is not a forecast or guaranteed saving.</p>
      <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">{fields.map(([label, value, setter, min, max, suffix]) => <label key={label} className="grid gap-2 text-xs text-white/80"><span className="flex justify-between gap-2">{label}<strong className="text-white">{value}{suffix}</strong></span><input aria-label={label} type="range" min={min} max={max} value={value} onChange={event => setter(Number(event.target.value))} className="w-full accent-[#d66f46]" /></label>)}</div>
    </div>
    <div className="flex flex-col justify-center rounded-2xl border border-white/15 bg-white/10 p-6 shadow-inner"><p className="text-xs text-white/65">Current time spent</p><p className="mt-1 font-heading text-5xl font-semibold tabular-nums">{hours.toFixed(1)}<span className="ml-2 text-lg font-normal">hours / week</span></p><div className="my-5 h-px bg-white/15"/><p className="text-xs text-white/65">Possible time under your assumption</p><p className="mt-1 font-heading text-3xl font-semibold tabular-nums">{(hours * (1 - reduction / 100)).toFixed(1)} hours <span className="text-sm font-normal text-white/65">hypothetical</span></p><p className="mt-4 text-[11px] leading-relaxed text-white/55">Formula: people × minutes × times each week. Actual effort and outcomes depend on process exceptions, quality checks and the implementation.</p></div>
  </div>;
}

const services = [
  { title: "Process audit", phase: "Understand", text: "Map one workflow as it runs and identify where effort, errors or waiting gather." },
  { title: "Process improvement", phase: "Simplify", text: "Remove unnecessary steps, clarify ownership and make repeated work consistent." },
  { title: "Automation and integration", phase: "Connect", text: "Coordinate suitable routine actions between systems when the current setup supports it." },
  { title: "AI-assisted workflows", phase: "Assist", text: "Use AI for bounded drafting, sorting or extraction with a clear human review path." },
];
function ServiceExplorer() {
  const [active, setActive] = useState(0);
  return <div className="grid gap-6 lg:grid-cols-[.72fr_1.28fr] lg:gap-12"><div className="relative border-l border-line pl-4">{services.map((service, index) => <button key={service.title} onClick={() => setActive(index)} aria-pressed={active === index} className={`relative flex min-h-16 w-full items-center gap-3 border-b border-line text-left text-sm transition-colors ${active === index ? "font-semibold text-ink" : "text-ink-2 hover:text-ink"}`}><span className={`absolute -left-[21px] size-2.5 rounded-full ring-4 ring-paper ${active === index ? "bg-signal" : "bg-line"}`} /><span className="font-mono text-[11px] text-ink-3">0{index + 1}</span>{service.title}<ArrowRight className={`ml-auto size-4 transition-transform ${active === index ? "translate-x-1 text-signal" : "text-ink-3"}`} /></button>)}</div><AnimatePresence mode="wait"><motion.div key={active} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: .22, ease: easing }} className="relative min-h-64 overflow-hidden rounded-[28px] border border-line bg-white p-6 sm:p-9"><div aria-hidden className="absolute -bottom-20 -right-12 size-64 rounded-full border border-paper-2"/><p className="eyebrow eyebrow-dot">{services[active].phase}</p><h3 className="relative mt-4 max-w-xl font-heading text-3xl font-semibold">{services[active].title}</h3><p className="relative mt-4 max-w-xl text-base leading-relaxed text-ink-2">{services[active].text}</p><p className="relative mt-8 flex max-w-xl items-start gap-2 border-t border-line pt-4 text-xs leading-relaxed text-ink-3"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-signal"/>Recommendations follow the process. No tool, integration or AI solution is assumed in advance.</p></motion.div></AnimatePresence></div>;
}

const methodSteps = [
  { title: "Discover", text: "Talk with the people doing the work and map the current steps." },
  { title: "Audit", text: "Measure repeated effort and handoffs, then confirm where the bottleneck sits." },
  { title: "Design", text: "Simplify the process and define owners, exceptions and review points." },
  { title: "Implement", text: "Put agreed changes in place using appropriate tools and human checks." },
  { title: "Improve", text: "Compare with the baseline, learn from exceptions and refine the workflow." },
];
function MethodStory() {
  const [active, setActive] = useState(0);
  return <div className="grid items-start gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12"><div className="lg:sticky lg:top-28 lg:self-start"><div className="rounded-[28px] bg-ink p-6 text-white sm:p-8"><p className="text-[11px] font-semibold uppercase tracking-[.15em] text-white/55">The Asendai method</p><AnimatePresence mode="wait" initial={false}><motion.div key={active} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: .18, ease: easing }} className="min-h-28"><h3 className="mt-3 font-heading text-3xl font-semibold">{methodSteps[active].title}</h3><p className="mt-3 min-h-14 max-w-lg text-sm leading-relaxed text-white/75">{methodSteps[active].text}</p></motion.div></AnimatePresence><div className="mt-7 flex gap-1.5">{methodSteps.map((_, index) => <span key={index} className={`h-1 flex-1 rounded-full transition-colors duration-200 ${index <= active ? "bg-signal" : "bg-white/20"}`} />)}</div><p className="mt-3 text-[11px] text-white/50">{String(active + 1).padStart(2, "0")} / 05</p></div></div><div className="space-y-3">{methodSteps.map((step, index) => <motion.button key={step.title} onViewportEnter={() => setActive(index)} viewport={{ amount: .6, once: false }} onClick={() => setActive(index)} onFocus={() => setActive(index)} className={`block min-h-40 w-full rounded-[24px] border p-5 text-left transition-colors sm:min-h-[25vh] sm:p-7 ${active === index ? "border-signal/40 bg-signal-soft/40" : "border-line bg-white"}`}><span className="text-[11px] font-semibold uppercase tracking-[.14em] text-ink-3">Phase {String(index + 1).padStart(2, "0")}</span><span className="mt-3 block font-heading text-2xl font-semibold">{step.title}</span><span className="mt-2 block max-w-xl text-sm leading-relaxed text-ink-2">{step.text}</span></motion.button>)}</div></div>;
}

export function AdaptiveHome() {
  const [selected, setSelected] = useState("general");
  const item = byId(selected);
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroOffset = useTransform(scrollY, [0, 650], reducedMotion ? [0, 0] : [0, 90]);

  useEffect(() => {
    const read = () => setSelected(new URLSearchParams(window.location.search).get("industry") || "general");
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function choose(id: string) {
    setSelected(id);
    const url = new URL(window.location.href);
    if (id === "general") url.searchParams.delete("industry");
    else url.searchParams.set("industry", id);
    window.history.pushState({}, "", url);
  }

  return <>
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-10 pt-24 md:pb-12 md:pt-24">
      <div aria-hidden className="grain absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_82%)]" />
      <div className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.04fr_.96fr] lg:gap-14">
        <motion.div className="min-w-0" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, ease: easing }}>
          <p className="eyebrow eyebrow-dot">Business process optimisation</p>
          <h1 className="display mt-5 max-w-3xl text-[clamp(2.8rem,4.8vw,4.4rem)]">Make the work behind your business work better.</h1>
          <p className="lede mt-6 max-w-xl">Asendai finds operational inefficiencies, improves the way work moves and connects disconnected systems. We understand the process before choosing technology.</p>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href={bookingHref(selected === "general" ? "" : selected)}>Request an audit</ButtonLink><a href="#problems" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-medium text-ink hover:border-ink">Explore the process <ArrowDown size={15} /></a></div>
          <p className="mt-5 max-w-md text-xs leading-relaxed text-ink-3">First clarify the work. Then decide what to simplify, connect or support with AI.</p>
        </motion.div>
        <div className="relative min-w-0 min-h-[360px] sm:min-h-[410px] lg:min-h-[470px] lg:-translate-y-12">
          <motion.div style={{ y: heroOffset }} aria-hidden className="absolute right-0 top-2 size-64 rounded-full border border-night/10 sm:right-8 sm:size-80" />
          <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7, delay: .12, ease: easing }} className="absolute inset-x-0 top-0 mx-auto max-w-xl rounded-[30px] border border-white/80 bg-white p-5 shadow-[0_36px_90px_-55px_rgba(34,48,77,.42)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-ink-3">Work, made visible</p><p className="mt-1 font-heading text-lg font-semibold">One process · several handoffs</p></div><a href="#workflow" className="inline-flex min-h-10 items-center rounded-xl bg-night px-4 py-2 text-left text-white shadow-lg transition-colors hover:bg-night-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night"><span><span className="block text-[9px] uppercase tracking-wider text-white/60">Start with</span><span className="mt-0.5 block text-xs font-semibold">A real workflow</span></span></a></div>
            <div className="relative mt-7 space-y-3 before:absolute before:bottom-7 before:left-[15px] before:top-5 before:w-px before:bg-line">{[{ name: "Request", tag: "Intake" }, { name: "Information", tag: "Scattered" }, { name: "Handoff", tag: "Unclear owner" }, { name: "Review", tag: "Manual follow-up" }].map((row, index) => <motion.div key={row.name} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25 + index * .09 }} className="relative flex items-center gap-3 rounded-xl border border-line bg-paper px-3 py-3"><span className={`z-10 grid size-7 place-items-center rounded-full ${index === 1 ? "bg-signal text-white" : "bg-white text-ink-2"}`}>{index + 1}</span><span className="text-sm font-semibold">{row.name}</span><span className="ml-auto text-[10px] text-ink-3">{row.tag}</span></motion.div>)}</div>
            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-ink-2">The inefficiency is rarely one dramatic failure. It accumulates between steps.</p>
          </motion.div>
        </div>
      </div>
    </section>

    <motion.section id="problems" className="scroll-mt-20 border-y border-line bg-paper-2 py-16 md:py-24" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: .1 }} transition={{ duration: .45 }}>
      <div className="wrap"><div className="mb-9 grid gap-5 lg:grid-cols-[.8fr_1.2fr] lg:items-end"><div><p className="eyebrow eyebrow-dot">Where the hours go</p><h2 className="h2 mt-3">Small bottlenecks become a big part of the week.</h2></div><p className="lede">Choose a pattern to see how it affects daily work and what a clearer process could change.</p></div><ProblemExplorer /></div>
    </motion.section>

    <section id="industry" className="scroll-mt-20 py-16 md:py-24"><div className="wrap"><div className="mb-9 grid gap-6 lg:grid-cols-[1fr_.8fr] lg:items-end"><div><p className="eyebrow eyebrow-dot">Explore your kind of work</p><h2 className="h2 mt-3 max-w-3xl">Different industries. Distinct operational realities.</h2></div><p className="text-sm leading-relaxed text-ink-2">Choose an industry to change the workflow story below. You can switch at any time; this is an illustration, not a customer case.</p></div><IndustryGrid selected={selected} onSelect={choose} /></div></section>

    <section id="workflow" className="scroll-mt-20 bg-white py-16 md:py-24"><div className="wrap"><div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow eyebrow-dot">A closer look</p><AnimatePresence mode="wait"><motion.h2 key={selected + "-title"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .2 }} className="h2 mt-3 max-w-3xl">{selected === "general" ? "Follow the work, stage by stage." : item.workflow}</motion.h2></AnimatePresence><p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-2">Scroll through the stages or select one. Compare today with a possible redesign; the right answer depends on the real process.</p></div><Link href={bookingHref(selected === "general" ? "" : selected)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-night px-5 text-sm font-medium text-white hover:bg-night-2">Explore this in an audit <ArrowRight size={15} /></Link></div><WorkflowStory key={item.id} item={item} /></div></section>

    <section className="py-16 md:py-24"><div className="wrap"><div className="mb-9 grid gap-5 lg:grid-cols-[.8fr_1.2fr] lg:items-end"><div><p className="eyebrow eyebrow-dot">Make a baseline</p><h2 className="h2 mt-3">Estimate time spent on a repeated task.</h2></div><p className="text-sm leading-relaxed text-ink-2">The calculator uses your inputs. Possible time reduction is an assumption for exploration, not an Asendai result or promise.</p></div><HoursCalculator /></div></section>

    <section className="border-y border-line bg-paper-2 py-16 md:py-24"><div className="wrap"><div className="mb-9"><p className="eyebrow eyebrow-dot">Ways to improve operations</p><h2 className="h2 mt-3 max-w-3xl">The process determines the intervention.</h2></div><ServiceExplorer /></div></section>

    <section id="method" className="scroll-mt-20 py-16 md:py-24"><div className="wrap"><div className="mb-9 grid gap-5 lg:grid-cols-[1fr_.8fr] lg:items-end"><div><p className="eyebrow eyebrow-dot">A measured approach</p><h2 className="h2 mt-3">Understand, improve, then measure again.</h2></div><p className="text-sm leading-relaxed text-ink-2">Scroll the phases to see how discovery becomes a practical change and an observable result.</p></div><MethodStory /></div></section>

    <section className="pb-16 md:pb-24"><div className="wrap"><div className="relative overflow-hidden rounded-[32px] bg-night px-6 py-12 text-white sm:px-10 md:py-16"><div aria-hidden className="absolute -right-24 -top-28 size-80 rounded-full border border-white/10"/><div className="relative grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end"><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-white/60">Request an audit</p><h2 className="mt-4 max-w-3xl font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Start with one process that should work better.</h2><p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75">Describe the workflow and the part that takes too much effort. We’ll discuss whether an audit is a useful next step.</p></div><ButtonLink href={bookingHref(selected === "general" ? "" : selected)} variant="signal">Request an audit</ButtonLink></div></div></div></section>

    <section className="pb-20 md:pb-28"><div className="wrap grid gap-8 lg:grid-cols-[.7fr_1.3fr]"><div><p className="eyebrow eyebrow-dot">Questions</p><h2 className="h2 mt-3">Before you begin.</h2></div><Faq items={commonFaq} /></div></section>
  </>;
}
