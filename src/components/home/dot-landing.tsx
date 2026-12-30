"use client";

// The first screen: a field of dots jumps into "Discover", then "Optimise", and then into the big asnd. logo (src/lib/dot-field.ts).
// It scrolls away like any other section; the page below is the same navy, so nothing cuts across the logo.
// The earlier version with the circles is still in landing.tsx; adaptive-home.tsx decides which one is shown.
// Links inside the page use Link too: after a plain <a href="#..."> the Back button from another page would get stuck.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { haptic } from "vibration";
import { Pearl } from "@/components/home/pearl";
import { Logo, Name } from "@/components/site/logo";
import { createDotField, type DotField } from "@/lib/dot-field";
import { pearlMagnet } from "@/lib/pearl-magnet";
import { usePastLanding } from "@/lib/use-past-landing";
import "./dot-landing.css";

const words = ["Discover", "Optimise"];
const labels = [...words.map((word) => ({ name: word, text: word })), { name: "logo", text: "asnd." }];
const delay = (ms: number) => ({ "--enter": `${ms}ms` }) as CSSProperties;
let played = false; // coming back from another page goes straight to the logo

export function DotLanding() {
  const past = usePastLanding(0.98);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<DotField | null>(null);
  const [shown, setShown] = useState("");
  const [flat, setFlat] = useState(false); // no WebGL in this browser: the flat logo is shown instead

  useEffect(() => {
    const root = stage.current, svg = root?.querySelector<SVGSVGElement>(".dotland__logo svg");
    if (!root || !svg || !canvas.current) return;
    const release = pearlMagnet(root);
    try {
      field.current = createDotField({
        stage: root, canvas: canvas.current, svg, words, intro: !played,
        family: getComputedStyle(root.querySelector(".dotland__words")!).fontFamily,
        onShow: (name) => { if (name === "logo") played = true; setShown(name); },
      });
    } catch {
      queueMicrotask(() => setFlat(true));
    }
    return () => { release(); field.current?.destroy(); field.current = null; };
  }, []);
  useEffect(() => { field.current?.setPaused(past); }, [past]);

  const all = flat || shown === "logo";
  return (
    <section className="landing dotland" aria-label="asnd." inert={past}>
      <div className="dotland__stage" ref={stage} data-flat={flat || undefined}>
        <canvas aria-hidden className="dotland__dots" ref={canvas} />
        <h1 className="dotland__logo"><Logo label="asnd." className="h-auto w-full" /></h1>
        <noscript><style>{".dotland__logo svg{opacity:1!important}.dotland__words span{opacity:1!important}"}</style></noscript>
        <div className="dotland__words dotland__enter" style={delay(900)} role="group" aria-label="What we do">
          {labels.map(({ name, text }) => (
            <button
              key={name}
              type="button"
              data-on={all || shown === name || undefined}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") field.current?.hold(name); }}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") field.current?.release(260); }}
              onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) field.current?.hold(name); }}
              onBlur={() => field.current?.release(260)}
              onClick={(e) => { field.current?.hold(name); if (!e.currentTarget.matches(":hover") || window.matchMedia("(hover: none)").matches) field.current?.release(1700); }}
            >
              {name === "logo" ? <Name className="dotland__name" /> : <span>{text}</span>}
            </button>
          ))}
        </div>
        <div className="dotland__actions dotland__enter" style={delay(1050)}>
          <Link href="/request-audit/" className="pearl" onClick={() => haptic("heavy")}><Pearl>Request an audit</Pearl></Link>
          <Link href="/#method" className="pearl pearl--glass"><Pearl>How it works</Pearl></Link>
        </div>
      </div>
    </section>
  );
}
