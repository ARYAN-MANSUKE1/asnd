"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Mail, ShieldCheck } from "lucide-react";
import { industries } from "@/lib/industry-experiences";
import { site } from "@/lib/site";

const field = "min-h-12 w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-night focus:ring-2 focus:ring-signal/30";
const labels = ["Business", "Process", "Contact"];

type Values = {
  industry: string;
  company: string;
  size: string;
  workflow: string;
  challenge: string;
  tools: string;
  name: string;
  email: string;
  extra: string;
};

const empty: Values = {
  industry: "",
  company: "",
  size: "",
  workflow: "",
  challenge: "",
  tools: "",
  name: "",
  email: "",
  extra: "",
};

const subscribeIndustry = (callback: () => void) => {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
};
const getIndustrySnapshot = () => new URLSearchParams(window.location.search).get("industry") ?? "";
const getServerIndustrySnapshot = () => "";

const stepMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const },
};

export function RequestAudit() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(empty);
  const [mail, setMail] = useState("");
  const queryIndustry = useSyncExternalStore(subscribeIndustry, getIndustrySnapshot, getServerIndustrySnapshot);
  const preselected = industries.some((industry) => industry.id === queryIndustry) ? queryIndustry : "";

  function update(key: keyof Values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function next() {
    const form = document.getElementById("audit-request");
    if (!form) return;
    const fields = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      `[data-step="${step}"] input, [data-step="${step}"] select, [data-step="${step}"] textarea`,
    )];
    if (fields.length === 0) return;
    const invalid = fields.find((control) => !control.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      return;
    }
    setStep((current) => Math.min(2, current + 1));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.name || !values.email || !values.company || !values.workflow) return;
    const industry = industries.find((item) => item.id === (values.industry || preselected))?.label ?? "Other";
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Company: ${values.company}`,
      `Industry: ${industry}`,
      `Team size: ${values.size || "Not specified"}`,
      `Process: ${values.workflow}`,
      `Challenge: ${values.challenge}`,
      `Tools: ${values.tools}`,
      `Additional context: ${values.extra}`,
    ].join("\n");
    setMail(`mailto:${site.email}?subject=${encodeURIComponent(`Audit enquiry: ${values.company}`)}&body=${encodeURIComponent(body)}`);
  }

  return (
    <section className="relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
      <div aria-hidden className="grain absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="wrap relative grid gap-10 lg:grid-cols-[.78fr_1.22fr]">
        <div>
          <p className="eyebrow eyebrow-dot">Request an audit</p>
          <h1 className="display mt-4 text-[clamp(2.8rem,5vw,4.7rem)]">Start with one process.</h1>
          <p className="lede mt-5">Tell us what happens today and where it gets difficult. We’ll review the details and discuss whether an audit is a useful next step.</p>
          <div className="mt-8 space-y-5">
            {[
              ["A real workflow", "Choose one recurring process your team knows well."],
              ["No system access needed", "Do not share customer records, credentials or sensitive information here."],
              ["A clear follow-up", "Your email draft is only sent when you choose to send it."],
            ].map(([title, description]) => (
              <div key={title} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper-2 text-ink"><Check size={15} /></span>
                <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm leading-relaxed text-ink-2">{description}</p></div>
              </div>
            ))}
          </div>
          <a href={`mailto:${site.email}`} className="mt-8 inline-flex items-center gap-2 text-sm text-ink-2 underline underline-offset-4"><Mail size={15} />Email us directly</a>
        </div>

        <div className="rounded-[30px] border border-line bg-white p-5 shadow-[0_30px_80px_-55px_rgba(34,48,77,.5)] sm:p-8">
          <div className="mb-7 flex items-center gap-2" aria-label={`Step ${step + 1} of 3`}>
            {labels.map((label, index) => (
              <div key={label} className="flex flex-1 items-center gap-2">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors duration-200 ${index <= step ? "bg-night text-white" : "bg-paper text-ink-3"}`}>
                  {index < step ? <Check size={13} /> : index + 1}
                </span>
                <span className={`hidden text-xs font-medium sm:inline ${index === step ? "text-ink" : "text-ink-3"}`}>{label}</span>
                {index < 2 && <span className={`h-px flex-1 transition-colors duration-200 ${index < step ? "bg-signal" : "bg-line"}`} />}
              </div>
            ))}
          </div>

          {mail ? (
            <div className="flex min-h-[360px] flex-col items-start justify-center">
              <span className="grid size-12 place-items-center rounded-full bg-signal-soft text-ink"><Mail size={21} /></span>
              <h2 className="mt-5 font-heading text-2xl font-semibold">Your email draft is ready.</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-2">Nothing has been submitted yet. Open the draft in your email app, review it and press send. If the link does not work, email us at {site.email}.</p>
              <a href={mail} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-night px-5 text-sm font-medium text-white transition-colors duration-200 hover:bg-night-2">Open email draft <ArrowRight size={15} /></a>
              <button type="button" onClick={() => setMail("")} className="mt-4 text-sm text-ink-2 underline underline-offset-4">Edit details</button>
            </div>
          ) : (
            <form id="audit-request" onSubmit={submit}>
              <AnimatePresence mode="wait" initial={false}>
                {step === 0 && (
                  <motion.div key="business" data-step="0" {...stepMotion} className="grid gap-5">
                    <div><h2 className="font-heading text-2xl font-semibold">About your business</h2><p className="mt-1 text-sm text-ink-2">A few basics help us understand the context.</p></div>
                    <label className="grid gap-2 text-sm font-medium">Business type<select className={field} value={values.industry || preselected} onChange={(event) => update("industry", event.target.value)} required><option value="">Choose your industry</option>{industries.map((industry) => <option key={industry.id} value={industry.id}>{industry.label}</option>)}</select></label>
                    <label className="grid gap-2 text-sm font-medium">Company name<input className={field} autoComplete="organization" value={values.company} onChange={(event) => update("company", event.target.value)} required /></label>
                    <label className="grid gap-2 text-sm font-medium">Team size<select className={field} value={values.size} onChange={(event) => update("size", event.target.value)}><option value="">Choose one (optional)</option>{["1–5", "6–20", "21–50", "51–100", "More than 100", "Not sure"].map((size) => <option key={size}>{size}</option>)}</select></label>
                  </motion.div>
                )}
                {step === 1 && (
                  <motion.div key="process" data-step="1" {...stepMotion} className="grid gap-5">
                    <div><h2 className="font-heading text-2xl font-semibold">The process</h2><p className="mt-1 text-sm text-ink-2">Describe the work, not private customer data.</p></div>
                    <label className="grid gap-2 text-sm font-medium">Which workflow should we look at?<input className={field} placeholder="e.g. collecting records for month-end" value={values.workflow} onChange={(event) => update("workflow", event.target.value)} required /></label>
                    <label className="grid gap-2 text-sm font-medium">Where does it get difficult?<textarea className={`${field} min-h-28`} value={values.challenge} onChange={(event) => update("challenge", event.target.value)} placeholder="What gets delayed, repeated or hard to track?" /></label>
                    <label className="grid gap-2 text-sm font-medium">Tools currently involved <span className="font-normal text-ink-3">Optional</span><input className={field} value={values.tools} onChange={(event) => update("tools", event.target.value)} placeholder="Email, spreadsheets, accounting software…" /></label>
                  </motion.div>
                )}
                {step === 2 && (
                  <motion.div key="contact" data-step="2" {...stepMotion} className="grid gap-5">
                    <div><h2 className="font-heading text-2xl font-semibold">How to reach you</h2><p className="mt-1 text-sm text-ink-2">We’ll prepare an email draft with these details.</p></div>
                    <label className="grid gap-2 text-sm font-medium">Your name<input className={field} autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} required /></label>
                    <label className="grid gap-2 text-sm font-medium">Work email<input type="email" className={field} autoComplete="email" value={values.email} onChange={(event) => update("email", event.target.value)} required /></label>
                    <label className="grid gap-2 text-sm font-medium">Anything else? <span className="font-normal text-ink-3">Optional</span><textarea className={`${field} min-h-24`} value={values.extra} onChange={(event) => update("extra", event.target.value)} /></label>
                    <p className="flex gap-2 text-xs leading-relaxed text-ink-3"><ShieldCheck size={15} className="mt-0.5 shrink-0" /><span>Please do not include sensitive or identifying customer/patient/candidate information. See the <Link href="/privacy/" className="whitespace-nowrap underline">privacy policy</Link>.</span></p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                <button type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink-2 transition-colors duration-200 hover:bg-paper disabled:invisible"><ArrowLeft size={15} />Back</button>
                {step < 2 ? <button type="button" onClick={next} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-night px-5 text-sm font-medium text-white transition-colors duration-200 hover:bg-night-2">Continue<ArrowRight size={15} /></button> : <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-night px-5 text-sm font-medium text-white transition-colors duration-200 hover:bg-night-2">Prepare email draft<ArrowRight size={15} /></button>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
