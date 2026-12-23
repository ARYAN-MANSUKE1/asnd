"use client";

// Home page, rebuilt from "ASND Website Redesign Research and Recommendation" (Dec 2026):
// hero -> evidence -> what we look for -> method -> one illustrative example -> calculator -> what you receive
// -> why ASND -> FAQ -> final CTA. Motion is used only where it explains something (active step, view switch, results).
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/site/button-link";
import { Faq } from "@/components/site/sections";
import { cn } from "@/lib/utils";

const easing = [0.22, 1, 0.36, 1] as const;
const REQUEST = "/request-audit/";

function Head({ eyebrow, title, lede, className }: { eyebrow: string; title: string; lede?: string; className?: string }) {
  return (
    <div className={cn("mb-10 max-w-3xl", className)}>
      <p className="eyebrow eyebrow-dot">{eyebrow}</p>
      <h2 className="h2 mt-3">{title}</h2>
      {lede && <p className="lede mt-4">{lede}</p>}
    </div>
  );
}

/* ---------- Hero ---------- */
const today = ["Request arrives", "Information is scattered", "Ownership is unclear", "Follow-up depends on memory"];
const investigate = ["Where time is spent", "Where work waits", "Where information breaks", "What should change first"];

function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-28 md:pb-20 md:pt-36">
      <div aria-hidden className="grain absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_82%)]" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
        <div className="min-w-0">
          <p className="eyebrow eyebrow-dot">Business optimisation + AI implementation</p>
          <h1 className="display mt-5 max-w-3xl text-[clamp(2.6rem,4.6vw,4.3rem)]">Find where work is slowing your business down. Then fix the right things.</h1>
          <p className="lede mt-6 max-w-xl">
            ASND studies how work actually moves through your team, finds the highest-value opportunities to improve it, and builds
            the right solution (process changes, integrations, automation or AI) around your business.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={REQUEST}>Request an optimisation audit</ButtonLink>
            <a href="#method" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-5 text-[15px] font-medium text-ink hover:border-ink">
              See how the audit works <ArrowDown size={15} aria-hidden />
            </a>
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-2">No prebuilt software. No AI for AI&rsquo;s sake. We start with the way your business works today.</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: easing }}
          className="min-w-0 rounded-[30px] border border-line bg-white p-6 shadow-[0_36px_90px_-55px_rgba(34,48,77,.42)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[.12em] text-ink-3">What happens today</p>
          <ol className="relative mt-4 space-y-2 before:absolute before:bottom-5 before:left-[15px] before:top-5 before:w-px before:bg-line">
            {today.map((t, i) => (
              <li key={t} className="relative flex items-center gap-3 rounded-xl bg-paper px-3 py-2.5 text-[15px]">
                <span className={cn("z-10 grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold", i === 0 ? "bg-white text-ink-2" : "bg-signal-soft text-signal-ink")}>{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <div className="my-6 flex items-center gap-3 text-sm font-medium text-ink-2"><span className="h-px flex-1 bg-line" />then we look closer<span className="h-px flex-1 bg-line" /></div>
          <p className="text-xs font-semibold uppercase tracking-[.12em] text-ink-3">What ASND investigates</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {investigate.map((t) => (
              <li key={t} className="flex items-center gap-2.5 rounded-xl bg-night px-3 py-3 text-[14px] font-medium text-white">
                <Check size={15} className="shrink-0 text-signal" aria-hidden />{t}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Evidence (third-party, sourced, with caveats) ---------- */
const evidence = [
  {
    area: "Customer support",
    stat: "About 15%",
    text: "more issues resolved per hour with AI assistance, across more than 5,000 customer-support agents. Gains varied widely by worker; they were largest for less-experienced agents.",
    source: "Brynjolfsson, Li & Raymond, Generative AI at Work, Quarterly Journal of Economics, 2025",
    href: "https://academic.oup.com/qje/article/140/2/889/7990658",
  },
  {
    area: "Enterprise adoption",
    stat: "88%",
    text: "of surveyed organisations used AI in 2025, while the use of AI agents is still early. Productivity gains are largest in structured work whose output is easy to measure.",
    source: "Stanford HAI, AI Index Report 2026, Economy chapter",
    href: "https://hai.stanford.edu/ai-index/2026-ai-index-report/economy",
  },
  {
    area: "Business-level value is not automatic",
    stat: "80% vs 37%",
    text: "80% of respondents said AI improved their own productivity; 37% said AI contributed any EBIT to their organisation. Individual tool use does not automatically become business value.",
    source: "McKinsey, The State of AI in 2026 (1,719 respondents, May–June 2026)",
    href: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai",
  },
];

function Evidence() {
  return (
    <section className="border-y border-line bg-paper-2 py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="What the research shows" title="AI can improve performance. But the result depends heavily on the work being changed." />
        <div className="grid gap-4 md:grid-cols-3">
          {evidence.map((e) => (
            <article key={e.area} className="flex flex-col rounded-[24px] bg-white p-6 sm:p-7">
              <p className="text-sm font-semibold text-ink-2">{e.area}</p>
              <p className="mt-4 font-heading text-4xl font-semibold tracking-tight">{e.stat}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{e.text}</p>
              <a href={e.href} target="_blank" rel="noopener noreferrer" className="mt-auto pt-5 text-[13px] leading-snug text-ink-3 underline underline-offset-2 hover:text-ink">{e.source}</a>
            </article>
          ))}
        </div>
        <p className="mt-8 font-heading text-xl font-semibold">That is why ASND starts with the workflow, not the tool.</p>
        <p className="mt-2 text-sm text-ink-2">These are third-party findings, not claims about ASND&rsquo;s own outcomes.</p>
      </div>
    </section>
  );
}

/* ---------- What ASND looks for ---------- */
const areas = [
  ["Repeated work", "Tasks people copy, check, chase or recreate every day."],
  ["Handoffs", "Work that waits because ownership, approval or context is unclear."],
  ["Software & data", "Systems that do not communicate, or need people to bridge them manually."],
  ["Customer flow", "Delays or friction between discovery, enquiry, sale and repeat business."],
  ["Decision information", "Reports and information that take too long to assemble or are hard to trust."],
  ["Hidden opportunities", "Processes that appear to work but could need materially less effort."],
];

function LooksFor() {
  return (
    <section className="py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="What ASND looks for" title="Six places where effort quietly leaks away." />
        <div className="grid gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {areas.map(([t, d]) => (
            <div key={t} className="bg-paper p-6 sm:p-7">
              <span className="block size-2.5 rounded-full bg-signal" aria-hidden />
              <h3 className="mt-5 font-heading text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Method: six phases ---------- */
const phases = [
  { name: "Discover", line: "Understand how the business really works", text: "We interview leaders, team heads and the people doing the work. We map important workflows, tools, handoffs, repetitive tasks and where time is being spent." },
  { name: "Diagnose", line: "Find the constraint", text: "We compare what people tell us with how the work actually moves. We look for delays, duplicated effort, missed opportunities and processes that could work with less effort." },
  { name: "Prioritise", line: "Decide what is worth changing", text: "We compare opportunities by expected value, implementation effort, risk and dependencies. Quick wins come first when they make sense; larger changes follow only when the case is clear." },
  { name: "Design", line: "Define the better workflow", text: "We simplify the process before adding technology. We define ownership, inputs, exceptions, approvals and where people should remain in control." },
  { name: "Implement", line: "Build and connect the solution", text: "Depending on the problem, we may integrate existing software, automate routine steps or build AI-assisted workflows around the systems your team already uses." },
  { name: "Measure & improve", line: "Make the change stick", text: "We compare the new workflow with the baseline, train the people using it and continue improving the system through ongoing support." },
];

function Method() {
  const [active, setActive] = useState(0);
  return (
    <section id="method" className="scroll-mt-20 border-y border-line bg-white py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="How the audit works" title="From diagnosis to a working solution, in six phases." />
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12">
          <div className="hidden lg:block">
            <div className="sticky top-28 rounded-[28px] bg-night p-8 text-white">
              <p className="text-sm text-white/75">Phase {active + 1} of {phases.length}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2, ease: easing }}>
                  <h3 className="mt-3 font-heading text-3xl font-semibold">{phases[active].name}</h3>
                  <p className="mt-2 text-[15px] text-white/85">{phases[active].line}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-7 flex gap-1.5" aria-hidden>
                {phases.map((_, i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-200", i <= active ? "bg-signal" : "bg-white/20")} />)}
              </div>
            </div>
          </div>
          <ol className="space-y-3">
            {phases.map((p, i) => (
              <motion.li key={p.name} onViewportEnter={() => setActive(i)} viewport={{ amount: 0.6 }}
                className={cn("rounded-[22px] border p-6 transition-colors duration-300 sm:p-7", active === i ? "border-signal/50 bg-signal-soft/40" : "border-line bg-paper")}>
                <p className="text-sm font-medium text-ink-2">Phase {i + 1}</p>
                <h3 className="mt-2 font-heading text-2xl font-semibold">{p.name} <span className="font-normal text-ink-2">— {p.line}</span></h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-2">{p.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
        <p className="mt-12 max-w-3xl font-heading text-2xl font-semibold leading-snug sm:text-3xl">The audit determines the intervention. The intervention does not determine the audit.</p>
      </div>
    </section>
  );
}

/* ---------- One illustrative example ---------- */
const current = [
  "Enquiry arrives",
  "Someone manually checks the inbox",
  "Lead details are copied into the CRM",
  "Ownership is assigned manually",
  "Follow-up depends on an individual remembering",
  "Management compiles pipeline status later",
];
const redesign = [
  "Enquiry captured once",
  "Required information validated",
  "Owner assigned by agreed rules",
  "CRM updated automatically",
  "Routine follow-up scheduled",
  "A salesperson handles judgement and conversation",
  "Pipeline status available continuously",
];

function Example() {
  const [view, setView] = useState<"current" | "redesign">("current");
  const steps = view === "current" ? current : redesign;
  return (
    <section className="py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="What this might look like" title="Inbound enquiry to sales follow-up." />
        <div className="rounded-[30px] border border-line bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-sm leading-relaxed text-ink-2">
              <strong className="text-ink">Illustrative example, not an ASND customer result.</strong> The right design depends on the company, systems, risk and workflow.
            </p>
            <div className="flex rounded-full bg-paper p-1 ring-1 ring-line" role="group" aria-label="Compare the workflow">
              {(["current", "redesign"] as const).map((v) => (
                <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
                  className={cn("min-h-11 rounded-full px-4 text-sm font-semibold transition-colors", view === v ? "bg-night text-white" : "text-ink-2 hover:text-ink")}>
                  {v === "current" ? "Current" : "Possible redesign"}
                </button>
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.ol key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: easing }}
              className="mt-7 grid gap-2" aria-live="polite">
              {steps.map((s, i) => (
                <li key={s} className={cn("flex items-center gap-3 rounded-xl px-4 py-3 text-[15px]", view === "redesign" ? "bg-paper" : "bg-paper")}>
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold",
                    view === "redesign" ? (s.startsWith("A salesperson") ? "bg-signal text-white" : "bg-night text-white") : "bg-white text-ink-2 ring-1 ring-line")}>
                    {view === "redesign" ? <Check size={14} aria-hidden /> : i + 1}
                  </span>
                  {s}
                  {view === "redesign" && s.startsWith("A salesperson") && <span className="ml-auto hidden rounded-full bg-signal-soft px-2.5 py-1 text-xs font-semibold text-signal-ink sm:inline">Human judgement</span>}
                </li>
              ))}
            </motion.ol>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ---------- Calculator (no default reduction: the visitor chooses) ---------- */
const nf = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

function NumberField({ id, label, value, onChange, min, max }: { id: string; label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  return (
    <label htmlFor={id} className="grid gap-2 text-sm font-medium text-white">
      {label}
      <input id={id} type="number" inputMode="numeric" min={min} max={max} value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(Math.max(0, Math.min(max, Number(e.target.value))))}
        className="min-h-12 rounded-xl border border-white/20 bg-white/10 px-4 text-base text-white outline-none focus:border-white focus:ring-2 focus:ring-signal/50" />
    </label>
  );
}

function Calculator() {
  const [people, setPeople] = useState(6);
  const [minutes, setMinutes] = useState(12);
  const [times, setTimes] = useState(20);
  const [weeks, setWeeks] = useState(48);
  const [share, setShare] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const weekly = useMemo(() => (people * minutes * times) / 60, [people, minutes, times]);
  const annual = weekly * weeks;
  const pct = share === -1 ? Math.max(0, Math.min(100, Number(custom) || 0)) : share;

  return (
    <section id="calculator" className="scroll-mt-20 border-y border-line bg-paper-2 py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="Make a baseline" title="How much time does one repeated task take?" lede="Use your own numbers. You choose the reduction scenario; we do not assume one." />
        <div className="grid gap-8 rounded-[30px] bg-night p-6 text-white sm:p-9 md:grid-cols-[1fr_.9fr]">
          <div className="grid content-start gap-5 sm:grid-cols-2">
            <NumberField id="c-people" label="People who perform the task" value={people} onChange={setPeople} min={1} max={500} />
            <NumberField id="c-min" label="Minutes each time" value={minutes} onChange={setMinutes} min={1} max={480} />
            <NumberField id="c-times" label="Times per person per week" value={times} onChange={setTimes} min={1} max={200} />
            <NumberField id="c-weeks" label="Working weeks per year" value={weeks} onChange={setWeeks} min={1} max={52} />
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium">Potential reducible share (your assumption)</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {[10, 25, 40].map((v) => (
                  <button key={v} type="button" onClick={() => setShare(v)} aria-pressed={share === v}
                    className={cn("min-h-11 rounded-full px-5 text-sm font-semibold transition-colors", share === v ? "bg-white text-ink" : "bg-white/10 text-white hover:bg-white/20")}>{v}%</button>
                ))}
                <button type="button" onClick={() => setShare(-1)} aria-pressed={share === -1}
                  className={cn("min-h-11 rounded-full px-5 text-sm font-semibold transition-colors", share === -1 ? "bg-white text-ink" : "bg-white/10 text-white hover:bg-white/20")}>Custom</button>
                {share === -1 && (
                  <label className="flex items-center gap-2 text-sm">
                    <span className="sr-only">Custom percentage</span>
                    <input type="number" min={0} max={100} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="%"
                      className="min-h-11 w-24 rounded-full border border-white/20 bg-white/10 px-4 text-base text-white outline-none focus:border-white" />%
                  </label>
                )}
              </div>
            </fieldset>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-white/10 p-6" aria-live="polite">
            <p className="text-sm text-white/85">Your current inputs imply</p>
            <p className="mt-1 font-heading text-5xl font-semibold tabular-nums">{nf.format(annual)}<span className="ml-2 text-lg font-normal">hours a year</span></p>
            <p className="mt-1 text-sm text-white/85">({nf.format(weekly)} hours a week)</p>
            <div className="my-5 h-px bg-white/20" />
            {pct === null ? (
              <p className="text-[15px] text-white/85">Choose a reduction scenario to see how much capacity it would release.</p>
            ) : (
              <p className="text-[15px] text-white/90">Under your <strong className="text-white">{pct}% reduction assumption</strong>, about{" "}
                <strong className="font-heading text-2xl text-white tabular-nums">{nf.format(annual * pct / 100)} hours</strong> of capacity would become available.</p>
            )}
            <p className="mt-5 text-sm leading-relaxed text-white/80">This is a scenario, not a forecast. Actual reducible effort depends on exceptions, implementation quality, review requirements, system constraints and adoption.</p>
          </div>
        </div>
        <a href={REQUEST} className="group mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-ink underline-offset-4 hover:underline">
          Want to know what portion may actually be reducible? Map this workflow with ASND
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </a>
      </div>
    </section>
  );
}

/* ---------- What you receive ---------- */
const deliverables = [
  ["Current-state workflow map", "Where work begins, moves, waits and requires human intervention."],
  ["Bottleneck & opportunity analysis", "Where time, cost, quality or growth is being constrained."],
  ["Prioritised opportunity map", "Improvements ranked by value, effort, feasibility and risk."],
  ["Recommended future workflow", "The process design, before any specific technology is selected."],
  ["Implementation roadmap", "What to improve first, what can wait and what needs a larger build."],
  ["Implementation scope", "Where ASND can build, integrate, automate or support AI deployment."],
];

function Receive() {
  return (
    <section id="receive" className="scroll-mt-20 py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="What you receive" title="An audit should leave you knowing what to do next." lede="A typical audit can include:" />
        <ol className="grid gap-3 md:grid-cols-2">
          {deliverables.map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-[20px] border border-line bg-white p-5 sm:p-6">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-night text-sm font-semibold text-white">{i + 1}</span>
              <div>
                <h3 className="font-heading text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Why ASND ---------- */
const compare = [
  ["Starts with", "A technology or automation", "Your workflow and business objective"],
  ["Diagnosis", "Usually limited to implementation scope", "Interviews, process mapping, metrics and constraints"],
  ["Recommendation", "Mostly technology-led", "Process, integration, automation or AI"],
  ["Prioritisation", "What can be built", "What is most worth changing"],
  ["Delivery", "Build", "Diagnose, design, build, train and support"],
];

function WhyAsendai() {
  return (
    <section className="border-y border-line bg-white py-16 md:py-24">
      <div className="wrap">
        <Head eyebrow="Why ASND" title="We do not arrive with a prebuilt product and look for somewhere to install it."
          lede="We start with your business. Founded by Krrish, Aryan and Ira, ASND combines process discipline with the ability to build what the audit recommends." />
        <div className="overflow-x-auto rounded-[22px] border border-line">
          <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
            <caption className="sr-only">How ASND&rsquo;s operating model compares with a typical tool or AI agency</caption>
            <thead>
              <tr className="bg-paper">
                <th scope="col" className="p-4 font-medium text-ink-2"><span className="sr-only">Aspect</span></th>
                <th scope="col" className="p-4 font-semibold text-ink-2">Typical tool / AI agency</th>
                <th scope="col" className="bg-night p-4 font-semibold text-white">ASND</th>
              </tr>
            </thead>
            <tbody>
              {compare.map(([a, b, c]) => (
                <tr key={a} className="border-t border-line">
                  <th scope="row" className="p-4 font-semibold">{a}</th>
                  <td className="p-4 text-ink-2">{b}</td>
                  <td className="bg-signal-soft/40 p-4 font-medium">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-2">&ldquo;Typical&rdquo; describes a common pattern, not every agency. It explains how we work rather than criticising anyone.</p>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
const faq = [
  { q: "What does an audit cover?", a: "One or more workflows you choose, agreed up front. We map how the work moves today, measure where time and waiting gather, and prioritise what is worth changing." },
  { q: "What access do you need?", a: "At the start, none. We work from interviews and from how your team shows us the work. If a later build needs access to a system, we agree exactly what, and you approve it first." },
  { q: "What happens to our data?", a: "No sensitive customer data is needed to request or start an audit. Interview notes stay confidential to your engagement, and nothing involving client data happens without your written go-ahead. See our privacy policy." },
  { q: "Do you implement the recommendations?", a: "Yes, if you want us to. We can simplify the process, integrate existing software, automate routine steps or build AI-assisted workflows, then train your team and support the system afterwards." },
  { q: "How long does it take?", a: "It depends on how many workflows are in scope and how many people we speak to. We agree the timeline with you before starting." },
  { q: "How is it priced?", a: "We scope each audit with you before any commitment, so you know what is included before work begins. Ask us about current terms when you request an audit." },
];

/* ---------- Page ---------- */
export function AdaptiveHome() {
  return (
    <>
      <Hero />
      <Evidence />
      <LooksFor />
      <Method />
      <Example />
      <Calculator />
      <Receive />
      <WhyAsendai />

      <section id="faq" className="scroll-mt-20 py-16 md:py-24">
        <div className="wrap grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
          <div><p className="eyebrow eyebrow-dot">Questions</p><h2 className="h2 mt-3">The practical details.</h2></div>
          <Faq items={faq} />
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-[32px] bg-night px-6 py-12 text-white sm:px-10 md:py-16">
            <div aria-hidden className="absolute -right-24 -top-28 size-80 rounded-full border border-white/10" />
            <div className="relative grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 className="max-w-3xl font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">You do not need to know what should be automated. That is the point of the audit.</h2>
                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/85">Tell us how your business operates and where work feels harder than it should. We will review the context and decide whether an ASND audit is a sensible next step.</p>
                <p className="mt-4 flex items-center gap-2 text-sm text-white/85"><ShieldCheck size={16} className="text-signal" aria-hidden />No sensitive customer data required at this stage.</p>
              </div>
              <ButtonLink href={REQUEST} variant="light">Request an optimisation audit</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
