"use client";

// "How it works" as one pinned scene (src/lib/flow.ts draws it). The steps and the notes are an example, not a real client.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createFlow, type Flow } from "@/lib/flow";

const steps = [
  { name: "Map", text: "We talk to the people doing the work and follow it as it really happens: every handoff, tool and copy-paste.", facts: ["Interviews", "Tools", "Handoffs"] },
  { name: "Pinpoint", text: "We measure where the hours go and mark the few steps that cost the most.", facts: ["Delays", "Double entry", "Missed follow-ups"] },
  { name: "Streamline", text: "We remove what isn\u2019t needed, connect your tools and automate what repeats. Then we measure again.", facts: ["Simplify", "Connect", "Automate"] },
];
const nodes = [
  { name: "Enquiry", after: "Captured once, in one place" }, { name: "Copied to Excel", note: "Typed twice" },
  { name: "Quote", after: "Filled in from the enquiry" }, { name: "Approval", note: "Chased on WhatsApp", after: "Sent to the right person" },
  { name: "Delivery", after: "Starts with the full details" }, { name: "Invoice", after: "Raised when the job is done" },
  { name: "Payment", note: "Tracked from memory", after: "Reminders go out on time" },
];
// Counted from the drawing itself: 7 steps become 6, the 3 orange ones are gone, the details are typed once.
const changes = [
  { from: 7, to: 6, text: "steps from enquiry to payment" },
  { from: 3, to: 0, text: "places where work gets stuck" },
  { from: 2, to: 1, text: "times the same details are typed" },
];

export function FlowScene() {
  const section = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), area = useRef<HTMLDivElement>(null), cable = useRef<HTMLCanvasElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLSpanElement>(null);
  const flow = useRef<Flow | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!section.current || !stage.current || !area.current || !cable.current || !canvas.current || !bar.current) return;
    flow.current = createFlow({
      section: section.current, stage: stage.current, area: area.current, cable: cable.current, canvas: canvas.current, bar: bar.current,
      nodes: [...stage.current.querySelectorAll<HTMLElement>(".flow__node")], onStep: setStep,
    });
    return () => { flow.current?.destroy(); flow.current = null; };
  }, []);

  return (
    <section ref={section} className="flow" aria-labelledby="method-title">
      <span id="method" className="flow__anchor" />
      <div ref={stage} className="flow__stage">
        <noscript><style>{".flow{height:auto!important}.flow__text{grid-template-rows:1fr!important;opacity:1!important}"}</style></noscript>
        <canvas ref={cable} aria-hidden className="flow__canvas" />
        <canvas ref={canvas} aria-hidden className="flow__canvas" />
        <div className="wrap flow__grid">
          <div className="flow__side">
            <h2 id="method-title" className="home__small">How it works</h2>
            <div className="flow__steps">
              <span className="flow__rail" aria-hidden><span ref={bar} /></span>
              {steps.map((s, i) => (
                <div key={s.name} className="flow__step" data-on={step === i || undefined}>
                  <h3><button type="button" onClick={() => flow.current?.goTo(i)}>{s.name}</button></h3>
                  <div className="flow__text"><div><p>{s.text}</p><p className="flow__facts">{s.facts.map((f) => <span key={f}>{f}</span>)}</p></div></div>
                </div>
              ))}
            </div>
          </div>
          <div ref={area} className="flow__area">
            <div className="flow__changes">
              <p className="home__small">What changes in this example</p>
              {changes.map((c, i) => (
                <p key={c.text} style={{ "--k": i } as CSSProperties}><b><s>{c.from}</s><i aria-hidden /><span className="sr-only"> becomes </span>{c.to}</b>{c.text}</p>
              ))}
            </div>
          </div>
        </div>
        <div className="flow__nodes" role="img" aria-label="Example: seven tangled steps from enquiry to payment. Three of them cost the most time. Afterwards six steps run in one straight line.">
          {nodes.map((n, i) => (
            <div key={n.name} className="flow__node" style={{ "--k": i } as CSSProperties}>
              <span className="flow__pearl"><span className="flow__hot" /></span>
              <span className="flow__label">{n.name}{n.note && <span className="flow__note">{n.note}</span>}</span>
              {n.after && <span className="flow__after">{n.after}</span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
