"use client";

// The short sections of the home page: the gap (why), the calculator, what you receive and the closing offer. Styles are in home.css.
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { motion, useSpring, useTransform } from "motion/react";
import { engine, haptic, hapticDrag } from "vibration";
import { Pearl } from "@/components/home/pearl";
import { Name } from "@/components/site/logo";
import { createFigures, type Figures } from "@/lib/dot-figures";
import { pearlMagnet } from "@/lib/pearl-magnet";
import { followPin } from "@/lib/pinned";

function Head({ id, title, children }: { id: string; title: string; children: string }) {
  return <div className="home__head rise"><h2 id={id} className="home__title">{title}</h2><p>{children}</p></div>;
}

/* ---------- The gap: the problem and the proof. The screen holds still while the rows of dots fill up. ---------- */
const gap = [
  { share: 80, text: "say AI makes them more productive.", fact: "1,719 people asked", from: 0.03, to: 0.42 },
  { share: 37, text: "say it adds anything to company profit.", fact: "43 points lower", from: 0.48, to: 0.72 },
];
const part = (v: number, from: number, to: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

export function Gap() {
  const section = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!section.current || !stage.current) return;
    const rows = [...stage.current.querySelectorAll<HTMLElement>(".gap__row")];
    // Android phones feel the bars fill up, stronger and stronger. (iPhones never vibrate while the page scrolls, and Android only after a first tap.)
    let felt = 0;
    const grow = (p: number) => {
      const now = Math.floor(p * 34);
      if (now > felt && felt > 0 && engine === "vibrate" && navigator.userActivation?.hasBeenActive) haptic(Math.round(p > 0.97 ? 60 : 8 + 30 * p * p));
      felt = now;
    };
    return followPin(section.current, stage.current, (p) => {
      grow(part(p, gap[0].from, gap[gap.length - 1].to));
      rows.forEach((row, i) => {
        const { share, from, to } = gap[i], lit = Math.round(share * part(p, from, to));
        row.style.setProperty("--share", `${lit}%`); // whole dots, one per percent
        row.querySelector("strong")!.textContent = `${lit}%`;
        if (i) row.style.opacity = (0.3 + 0.7 * part(p, from - 0.05, from + 0.03)).toFixed(3); // waits quietly until it is its turn
      });
    });
  }, []);
  return (
    <section ref={section} className="gapscene" aria-labelledby="gap-title">
      <noscript><style>{".gapscene{height:auto!important}"}</style></noscript>
      <div ref={stage} className="gapscene__stage">
        <div className="wrap">
          <Head id="gap-title" title="Find where work slows down. Fix that first.">We study how work really moves through your team, then fix what holds it up. The process comes first, technology only where it helps.</Head>
          <div className="gap">
            {gap.map(({ share, text, fact }) => (
              <div key={share} className="gap__row" style={{ "--share": `${share}%` } as CSSProperties}>
                <p aria-hidden><strong>{share}%</strong><span>{text}</span><em>{fact}</em></p>
                <p className="sr-only">{share}% {text} {fact}.</p>
                <div className="gap__dots" aria-hidden><i /></div>
              </div>
            ))}
          </div>
          <div className="gap__foot">
            <p><b>That is why we start with the workflow, not a tool.</b> A faster task changes little if the work still waits for an approval, gets typed twice or sits in one person&rsquo;s inbox.</p>
            <a href="https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai" target="_blank" rel="noopener noreferrer">McKinsey, The State of AI in 2026</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Calculator: three sliders, one number ---------- */
const nf = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const WEEKS = 48;

function Rolling({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 170, damping: 26 });
  useEffect(() => { spring.set(value); }, [spring, value]);
  return <motion.span aria-hidden>{useTransform(spring, (v) => nf.format(Math.max(0, v)))}</motion.span>;
}

/* The look follows the "Matte" hours slider by SLtowl (MIT): matte card, thin line, soft square handle, marks underneath. Own code. */
function Slider({ label, value, marks, onChange }: { label: string; value: number; marks: number[]; onChange: (v: number) => void }) {
  const max = marks[marks.length - 1], at = (v: number) => ({ "--at": (v - 1) / (max - 1) }) as CSSProperties;
  const track = useRef<HTMLSpanElement>(null), grip = useRef<HTMLSpanElement>(null), before = useRef(value), moved = useRef(false), owed = useRef({ ticks: 0, from: 0, last: 0 });
  // On phones that can, every number clicks under the finger like a dial, and the marked ones click harder.
  const change = (v: number) => {
    if (v === value) return;
    const mark = marks.some((m) => (value < m && v >= m) || (value > m && v <= m));
    if (moved.current && engine === "vibrate") haptic(mark ? 34 : 16);
    owed.current = { ...owed.current, ticks: mark ? 4 : 2, from: performance.now() };
    onChange(v);
  };
  const slide = useEffectEvent((t: number) => change(Math.round(1 + Math.min(1, Math.max(0, t)) * (max - 1))));
  // iPhones only allow this on a touch area of its own, so there a see-through grip lies over the handle and moves the value itself.
  useEffect(() => {
    const spot = grip.current, rail = track.current;
    if (!spot || !rail || !engine.startsWith("ios")) return;
    let off = 0;
    const place = (e: PointerEvent) => { const r = rail.getBoundingClientRect(); return (e.clientX - r.left - 13) / (r.width - 26); };
    const down = (e: PointerEvent) => { spot.style.left = `${spot.offsetLeft}px`; off = place(e) - (spot.offsetLeft - 13) / (rail.offsetWidth - 26); };
    // Apple fixes how strong one tick is, so a number is a quick double tick and a mark a short burst.
    const move = (e: PointerEvent) => {
      slide(place(e) - off);
      const o = owed.current, now = performance.now();
      if (now - o.from > 110) o.ticks = 0;
      if (o.ticks > 0 && now - o.last > 21) { haptic("heavy"); o.ticks--; o.last = now; }
    };
    const up = () => { spot.style.left = ""; };
    spot.dataset.on = "";
    const detach = hapticDrag(spot);
    spot.addEventListener("pointerdown", down);
    spot.addEventListener("pointermove", move);
    spot.addEventListener("pointerup", up);
    spot.addEventListener("pointercancel", up);
    return () => {
      detach();
      spot.removeEventListener("pointerdown", down);
      spot.removeEventListener("pointermove", move);
      spot.removeEventListener("pointerup", up);
      spot.removeEventListener("pointercancel", up);
    };
  }, []);
  return (
    <label className="calc__slider" style={at(value)}>
      <span>{label}</span>
      <output>{value}</output>
      <span
        ref={track}
        className="calc__track"
        onPointerDown={() => { before.current = value; moved.current = false; }}
        onPointerMove={() => { moved.current = true; }}
        onPointerCancel={() => onChange(before.current)} // the finger was only scrolling past: put the number back
      >
        <i /><input type="range" min={1} max={max} value={value} onChange={(e) => change(Number(e.target.value))} />
        <span ref={grip} className="calc__grip" aria-hidden />
      </span>
      <span className="calc__marks" aria-hidden>{marks.map((m) => <span key={m} style={at(m)}>{m}</span>)}</span>
    </label>
  );
}

export function Calculator() {
  const [people, setPeople] = useState(6);
  const [minutes, setMinutes] = useState(12);
  const [times, setTimes] = useState(20);
  const [cut, setCut] = useState<number | null>(null); // the visitor picks it; we never assume a saving
  const hours = (people * minutes * times * WEEKS) / 60, fullWeeks = Math.round(hours / 40);
  return (
    <section id="calculator" className="home__section" aria-labelledby="calc-title">
      <div className="wrap">
        <Head id="calc-title" title="What does one repeated task cost you?">Think of one job your team repeats every week, like copying details or chasing a reply. Put in your own numbers.</Head>
        <div className="calc rise">
          <div className="calc__inputs">
            <Slider label="People doing it" value={people} marks={[1, 15, 30, 45, 60]} onChange={setPeople} />
            <Slider label="Minutes each time" value={minutes} marks={[1, 30, 60, 90]} onChange={setMinutes} />
            <Slider label="Times a week, each" value={times} marks={[1, 15, 30, 45, 60]} onChange={setTimes} />
          </div>
          <div className="calc__result">
            <p className="calc__number" style={{ "--n": nf.format(hours).length } as CSSProperties}><Rolling value={hours} /></p>
            <p className="calc__unit">hours a year. {fullWeeks > 0 && <span>About {nf.format(fullWeeks)} full working {fullWeeks === 1 ? "week" : "weeks"}.</span>}</p>
            <div className="calc__cut" role="group" aria-label="What if you cut it by">
              <span>Cut it by</span>
              {[10, 25, 40].map((v) => <button key={v} type="button" aria-pressed={cut === v} onClick={() => setCut(cut === v ? null : v)}>{v}%</button>)}
            </div>
            <p className="calc__back" data-on={cut !== null || undefined}>{cut === null ? "Pick your own scenario." : <><b><Rolling value={(hours * cut) / 100} /></b> hours back</>}</p>
            <p className="sr-only" aria-live="polite">{nf.format(hours)} hours a year{cut !== null && `, ${nf.format((hours * cut) / 100)} hours back if cut by ${cut}%`}</p>
          </div>
        </div>
        <p className="home__note">Based on {WEEKS} working weeks a year, 40 hours each. A scenario, not a forecast.</p>
      </div>
    </section>
  );
}

/* ---------- What you receive ---------- */
const receive = [
  ["Workflow map", "Where work starts, moves and waits", "Every step, tool and handoff, including the ones nobody wrote down."],
  ["Bottlenecks", "What costs time, money or quality", "The few places where work waits, gets repeated or depends on one person\u2019s memory."],
  ["Priorities", "Ranked by value, effort and risk", "Quick wins first when they make sense. Bigger changes only when the case is clear."],
  ["New workflow", "The better process, before any tool", "Who owns each step, what goes in, and where people stay in control."],
  ["Roadmap", "What comes first, what can wait", "A clear order to work in, and which parts need a larger build."],
  ["Build plan", "What we can build or connect", "Joining up the software you already use, automating routine steps, or adding AI where it helps."],
];

export function Receive() {
  const canvas = useRef<HTMLCanvasElement>(null), figures = useRef<Figures | null>(null);
  const [active, setActive] = useState(0), [held, setHeld] = useState(false), [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    try { figures.current = createFigures(el); } catch { return; } // no WebGL: the list stands on its own
    const watch = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); figures.current?.setPaused(!e.isIntersecting); });
    watch.observe(el);
    return () => { watch.disconnect(); figures.current?.destroy(); figures.current = null; };
  }, []);
  useEffect(() => { figures.current?.show(active); }, [active]);
  useEffect(() => { // goes through the six by itself until someone points at one
    if (!seen || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % receive.length), 2600);
    return () => window.clearInterval(timer);
  }, [seen, held]);

  return (
    <section id="receive" className="home__section" aria-labelledby="receive-title">
      <div className="wrap">
        <Head id="receive-title" title="What you walk away with.">An audit should leave you knowing exactly what to do next. A typical one includes:</Head>
        <div className="receive">
          <ul onPointerLeave={() => setHeld(false)}>
            {receive.map(([name, text], i) => (
              <li key={name} data-on={active === i || undefined} onPointerEnter={(e) => { setActive(i); setHeld(e.pointerType === "mouse"); }}>
                <h3>{name}</h3><p>{text}</p>
              </li>
            ))}
          </ul>
          <div className="receive__figure rise">
            <canvas ref={canvas} aria-hidden />
            <div className="receive__more">{receive.map(([name, , more], i) => <p key={name} data-on={active === i || undefined}>{more}</p>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Closing offer ---------- */
const promises = ["No sensitive data needed to start", "You approve any access first", "Scope and terms agreed before work begins"];

export function Closing() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => (root.current ? pearlMagnet(root.current) : undefined), []);
  return (
    <section ref={root} className="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <h2 id="closing-title" className="rise">Start with one workflow.</h2>
        <p className="closing__line rise">Let us help your business <Name /></p>
        <div className="rise"><Link href="/request-audit/" className="pearl" onClick={() => haptic("heavy")}><Pearl>Request an audit</Pearl></Link></div>
        <ul className="rise">{promises.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </section>
  );
}
