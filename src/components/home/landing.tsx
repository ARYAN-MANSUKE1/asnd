"use client";

// The first screen: the asnd. logo, three words, two buttons. The logo is there in the first frame and never moves.
// Behind it 28 soft circles act out the three words, one after another (src/lib/landing-field.ts).
// The rest of the page slides up over this screen (see .landing and .landing-sheet in globals.css).
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { createField, type Field } from "@/lib/landing-field";
import { usePastLanding } from "@/lib/use-past-landing";

const steps = [
  { word: "discover", ms: 6500 },
  { word: "optimise", ms: 6000 },
  { word: "ascend", ms: 9500 },
];
const delay = (ms: number) => ({ "--enter": `${ms}ms` }) as CSSProperties;

export function Landing() {
  const past = usePastLanding();
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field | null>(null);
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false); // the visitor is pointing at a word
  const [round, setRound] = useState(0); // a tap restarts the clock, so the tapped word gets its full time

  useEffect(() => {
    if (!canvas.current) return;
    const f = createField(canvas.current);
    field.current = f;
    canvas.current.dataset.on = "";
    return () => { f.destroy(); field.current = null; };
  }, []);
  useEffect(() => { field.current?.setStep(step); }, [step]);
  useEffect(() => { field.current?.setPaused(past); }, [past]);
  useEffect(() => {
    if (held || past || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setStep((step + 1) % steps.length), steps[step].ms);
    return () => window.clearTimeout(timer);
  }, [step, held, past, round]);

  return (
    <section className="landing" aria-label="asnd." inert={past}>
      <div aria-hidden className="landing__light" />
      <div aria-hidden className="landing__grain" />
      <canvas aria-hidden className="landing__field" ref={canvas} />
      <div className="landing__stage">
        <nav className="landing__corners landing__enter" style={delay(420)} aria-label="Quick links">
          <a href="#receive">What you receive</a>
          <a href="#faq">FAQ</a>
        </nav>
        <h1 className="landing__logo"><Logo label="asnd." className="h-auto w-full" /></h1>
        <div className="landing__words" role="group" aria-label="What we do">
          {steps.map((s, i) => (
            <button
              key={s.word}
              type="button"
              className="landing__enter"
              style={delay(60 + i * 130)}
              aria-pressed={step === i}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") { setStep(i); setHeld(true); } }}
              onPointerLeave={() => setHeld(false)}
              onClick={() => { setStep(i); setRound((r) => r + 1); }}
            >
              <span>{s.word}</span>
            </button>
          ))}
        </div>
        <div className="landing__actions landing__enter" style={delay(420)}>
          <Link href="/request-audit/" className="landing__cta">Request an audit</Link>
          <a href="#method" className="landing__more">How it works</a>
        </div>
      </div>
    </section>
  );
}
