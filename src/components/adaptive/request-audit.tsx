"use client";

// Audit request form (redesign report, Dec 2026): three short steps, real submission to the form endpoint
// (a Google Apps Script web app, see tools/lead_form.gs in AI-BASE) with an explicit confirmation.
// If no endpoint is configured or the request fails, the visitor gets a clearly labelled email-draft fallback.
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Loader2, Mail, ShieldCheck } from "lucide-react";
import { site } from "@/lib/site";
import { Name } from "@/components/site/logo";
import { cn } from "@/lib/utils";

const field = "min-h-12 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-night focus:ring-2 focus:ring-signal/30 aria-[invalid=true]:border-destructive";
const steps = ["Your business", "Where work is getting difficult", "Contact"];

const ROLES = ["Founder / owner", "Director / partner", "Operations", "Sales", "Finance / admin", "HR", "Other"];
const SIZES = ["1–10", "11–50", "51–200", "201–500", "More than 500"];
const INDUSTRIES = ["Marketing / agency", "Accounting / CA", "Real estate", "Recruitment / HR", "Software / IT", "E-commerce", "Healthcare", "Education", "Manufacturing", "Professional services", "Other"];
const AREAS = ["Operations", "Sales / lead management", "Customer service", "Finance / administration", "Reporting / information", "HR / recruitment", "Marketing", "Other"];
const SYMPTOMS = ["Too much repetitive work", "Work gets stuck between people", "Systems do not communicate", "Information is difficult to find", "Customers wait too long", "Reporting is manual", "Errors / rework occur frequently", "We know AI could help but do not know where", "Other"];

type Values = {
  email: string; name: string; company: string; role: string; size: string; industry: string; industryOther: string;
  areas: string[]; symptoms: string[]; workflow: string; phone: string; contact: "Email" | "Phone"; consent: boolean; website: string;
};
const empty: Values = { email: "", name: "", company: "", role: "", size: "", industry: "", industryOther: "", areas: [], symptoms: [], workflow: "", phone: "", contact: "Email", consent: false, website: "" };
type Status = "form" | "sending" | "sent" | "fallback";

const stepMotion = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const } };

function Req() {
  return <span className="text-signal-ink" aria-hidden> *</span>;
}

function Chips({ legend, options, value, onChange, error }: { legend: string; options: string[]; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const id = legend.replace(/\W+/g, "-").toLowerCase();
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="text-sm font-medium">{legend}<Req /> <span className="font-normal text-ink-2">(choose any)</span></legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
              className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors", on ? "border-night bg-night text-white" : "border-line bg-white text-ink hover:border-ink/40")}>
              {on && <Check size={14} aria-hidden />}{o}
            </button>
          );
        })}
      </div>
      {error && <p id={`${id}-err`} className="mt-2 text-sm text-destructive">{error}</p>}
    </fieldset>
  );
}

export function RequestAudit() {
  const [step, setStep] = useState(0);
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("form");
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((cur) => ({ ...cur, [k]: val }));

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Enter a valid business email.";
      if (!v.name.trim()) e.name = "Enter your name.";
      if (!v.company.trim()) e.company = "Enter your company name.";
    }
    if (s === 1) {
      if (v.areas.length === 0) e.areas = "Choose at least one area.";
      if (v.symptoms.length === 0) e.symptoms = "Choose at least one.";
    }
    if (s === 2 && !v.consent) e.consent = "Please confirm you have read the privacy statement.";
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`f-${first}`)?.focus();
    return !first;
  }

  const payload = () => ({
    email: v.email, name: v.name, company: v.company, role: v.role, size: v.size,
    industry: v.industry === "Other" && v.industryOther ? `Other: ${v.industryOther}` : v.industry,
    areas: v.areas.join(", "), symptoms: v.symptoms.join(", "), workflow: v.workflow, phone: v.phone, contact: v.contact,
    website: v.website, page: "request-audit",
  });

  const mailto = () => {
    const p = payload();
    const body = Object.entries({ Name: p.name, Email: p.email, Company: p.company, Role: p.role, "Company size": p.size, Industry: p.industry,
      "Areas to improve": p.areas, "What we are seeing": p.symptoms, "Workflow to look at": p.workflow, Phone: p.phone, "Preferred contact": p.contact })
      .map(([k, val]) => `${k}: ${val || "-"}`).join("\n");
    return `mailto:${site.email}?subject=${encodeURIComponent(`Audit review request: ${p.company}`)}&body=${encodeURIComponent(body)}`;
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate(2)) return;
    if (v.website) { setStatus("sent"); return; } // honeypot: bots fill the hidden field
    if (!site.formEndpoint) { setStatus("fallback"); return; }
    setStatus("sending");
    try {
      // text/plain keeps this a "simple" request, so the Apps Script web app can answer without a CORS preflight
      const res = await fetch(site.formEndpoint, { method: "POST", body: JSON.stringify(payload()) });
      const data = await res.json();
      setStatus(data?.ok ? "sent" : "fallback");
    } catch {
      setStatus("fallback");
    }
  }

  return (
    <section className="relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
      <div aria-hidden className="grain absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="wrap relative grid gap-10 lg:grid-cols-[.78fr_1.22fr]">
        <div>
          <p className="eyebrow eyebrow-dot">Request an optimisation audit</p>
          <h1 className="display mt-4 text-[clamp(2.6rem,4.8vw,4.4rem)]">Tell us where work feels harder than it should.</h1>
          <p className="lede mt-5">You do not need to know what should be automated. We will review the context and let you know whether an audit is a sensible next step.</p>
          <ul className="mt-8 space-y-5">
            {[
              ["About three minutes", "Three short steps. Only the fields marked * are required."],
              ["No sensitive data", "Do not share customer records, credentials or confidential information here."],
              ["A considered reply", "We review every request before suggesting a next step."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper-2 text-ink"><Check size={15} aria-hidden /></span>
                <div><p className="text-[15px] font-semibold">{t}</p><p className="mt-1 text-[15px] leading-relaxed text-ink-2">{d}</p></div>
              </li>
            ))}
          </ul>
          <a href={`mailto:${site.email}`} className="mt-8 inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-2 underline underline-offset-4"><Mail size={16} aria-hidden />Prefer email? {site.email}</a>
        </div>

        <div className="rounded-[30px] border border-line bg-white p-5 shadow-[0_30px_80px_-55px_rgba(34,48,77,.5)] sm:p-8">
          {status === "sent" ? (
            <div className="flex min-h-[420px] flex-col items-start justify-center" role="status" aria-live="polite">
              <span className="grid size-12 place-items-center rounded-full bg-night text-white"><Check size={22} aria-hidden /></span>
              <h2 className="mt-5 font-heading text-3xl font-semibold">Thanks, we have received your request.</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-2">We will review the information and contact you about whether an audit is the right next step.</p>
              <Link href="/" className="mt-7 text-[15px] font-medium underline underline-offset-4">Back to the home page</Link>
            </div>
          ) : status === "fallback" ? (
            <div className="flex min-h-[420px] flex-col items-start justify-center" role="status" aria-live="polite">
              <span className="grid size-12 place-items-center rounded-full bg-signal-soft text-ink"><Mail size={21} aria-hidden /></span>
              <h2 className="mt-5 font-heading text-2xl font-semibold">Almost there: please send it by email.</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-2">We could not submit the form directly, so your details have <strong>not</strong> been sent yet. Open the prepared email and press send, or write to {site.email}.</p>
              <a href={mailto()} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-night px-5 text-[15px] font-medium text-white hover:bg-night-2">Open the prepared email <ArrowRight size={15} aria-hidden /></a>
              <button type="button" onClick={() => setStatus("form")} className="mt-4 min-h-11 text-[15px] text-ink-2 underline underline-offset-4">Edit details</button>
            </div>
          ) : (
            <>
              <ol className="mb-7 flex items-center gap-2" aria-label={`Step ${step + 1} of 3: ${steps[step]}`}>
                {steps.map((label, i) => (
                  <li key={label} className="flex flex-1 items-center gap-2">
                    <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors", i <= step ? "bg-night text-white" : "bg-paper text-ink-2")}>{i < step ? <Check size={14} aria-hidden /> : i + 1}</span>
                    <span className={cn("hidden text-sm sm:inline", i === step ? "font-medium text-ink" : "text-ink-2")}>{label}</span>
                    {i < 2 && <span className={cn("h-px flex-1", i < step ? "bg-signal" : "bg-line")} />}
                  </li>
                ))}
              </ol>

              <form onSubmit={submit} noValidate data-vibration-ignore>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={v.website} onChange={(e) => set("website", e.target.value)} />
                <AnimatePresence mode="wait" initial={false}>
                  {step === 0 && (
                    <motion.div key="s0" {...stepMotion} className="grid gap-5">
                      <h2 className="font-heading text-2xl font-semibold">Your business</h2>
                      {([["email", "Business email", "email", "email"], ["name", "Name", "text", "name"], ["company", "Company", "text", "organization"]] as const).map(([k, label, type, ac]) => (
                        <div key={k} className="grid gap-2">
                          <label htmlFor={`f-${k}`} className="text-sm font-medium">{label}<Req /></label>
                          <input id={`f-${k}`} type={type} autoComplete={ac} className={field} value={v[k]} onChange={(e) => set(k, e.target.value)}
                            aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-err` : undefined} />
                          {errors[k] && <p id={`f-${k}-err`} className="text-sm text-destructive">{errors[k]}</p>}
                        </div>
                      ))}
                      <div className="grid gap-5 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-medium">Role <span className="sr-only">(optional)</span>
                          <select className={field} value={v.role} onChange={(e) => set("role", e.target.value)}><option value="">Choose one (optional)</option>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
                        <label className="grid gap-2 text-sm font-medium">Company size <span className="sr-only">(optional)</span>
                          <select className={field} value={v.size} onChange={(e) => set("size", e.target.value)}><option value="">Choose one (optional)</option>{SIZES.map((s) => <option key={s}>{s} people</option>)}</select></label>
                      </div>
                      <label className="grid gap-2 text-sm font-medium">Industry <span className="sr-only">(optional)</span>
                        <select className={field} value={v.industry} onChange={(e) => set("industry", e.target.value)}><option value="">Choose one (optional)</option>{INDUSTRIES.map((s) => <option key={s}>{s}</option>)}</select></label>
                      {v.industry === "Other" && (
                        <label className="grid gap-2 text-sm font-medium">Your industry<input className={field} value={v.industryOther} onChange={(e) => set("industryOther", e.target.value)} /></label>
                      )}
                    </motion.div>
                  )}
                  {step === 1 && (
                    <motion.div key="s1" {...stepMotion} className="grid gap-6">
                      <h2 className="font-heading text-2xl font-semibold">Where work is getting difficult</h2>
                      <div id="f-areas" tabIndex={-1}><Chips legend="Which area would you most like to improve?" options={AREAS} value={v.areas} onChange={(x) => set("areas", x)} error={errors.areas} /></div>
                      <div id="f-symptoms" tabIndex={-1}><Chips legend="What are you seeing?" options={SYMPTOMS} value={v.symptoms} onChange={(x) => set("symptoms", x)} error={errors.symptoms} /></div>
                      <label className="grid gap-2 text-sm font-medium">Is there one workflow you already suspect needs attention? <span className="font-normal text-ink-2">Optional</span>
                        <textarea className={cn(field, "min-h-24")} value={v.workflow} onChange={(e) => set("workflow", e.target.value)} placeholder="For example: collecting client documents before every filing" /></label>
                    </motion.div>
                  )}
                  {step === 2 && (
                    <motion.div key="s2" {...stepMotion} className="grid gap-5">
                      <h2 className="font-heading text-2xl font-semibold">Contact</h2>
                      <label className="grid gap-2 text-sm font-medium">Phone <span className="font-normal text-ink-2">Optional, only if you would like a call</span>
                        <input type="tel" autoComplete="tel" className={field} value={v.phone} onChange={(e) => set("phone", e.target.value)} /></label>
                      <fieldset>
                        <legend className="text-sm font-medium">Preferred contact method</legend>
                        <div className="mt-2 flex gap-2">
                          {(["Email", "Phone"] as const).map((m) => (
                            <button key={m} type="button" aria-pressed={v.contact === m} onClick={() => set("contact", m)}
                              className={cn("min-h-11 rounded-full border px-5 text-sm", v.contact === m ? "border-night bg-night text-white" : "border-line bg-white")}>{m}</button>
                          ))}
                        </div>
                      </fieldset>
                      <div>
                        <label className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-2">
                          <input id="f-consent" type="checkbox" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 size-5 shrink-0 accent-navy"
                            aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "f-consent-err" : undefined} />
                          <span>I agree that <Name /> may use these details to reply to this request, as described in the <Link href="/privacy/" className="underline">privacy policy</Link>.<Req /></span>
                        </label>
                        {errors.consent && <p id="f-consent-err" className="mt-2 text-sm text-destructive">{errors.consent}</p>}
                      </div>
                      <p className="flex gap-2 text-sm leading-relaxed text-ink-2"><ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden />No sensitive customer data required at this stage.</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                  <button type="button" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-ink-2 hover:bg-paper disabled:invisible"><ArrowLeft size={15} aria-hidden />Back</button>
                  {step < 2 ? (
                    <button type="button" onClick={() => validate(step) && setStep((s) => s + 1)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-night px-6 text-[15px] font-medium text-white hover:bg-night-2">Continue<ArrowRight size={15} aria-hidden /></button>
                  ) : (
                    <button type="submit" disabled={status === "sending"} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-night px-6 text-[15px] font-medium text-white hover:bg-night-2 disabled:opacity-60">
                      {status === "sending" ? <><Loader2 size={15} className="animate-spin" aria-hidden />Sending</> : <>Request audit review<ArrowRight size={15} aria-hidden /></>}
                    </button>
                  )}
                </div>
                <p className="sr-only" aria-live="polite">{status === "sending" ? "Sending your request" : ""}</p>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
