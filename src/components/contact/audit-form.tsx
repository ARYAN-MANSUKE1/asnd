"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { industries } from "@/lib/industries";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const SIZES = ["1 to 5", "6 to 20", "21 to 50", "51 to 100", "More than 100"];
const field = "h-12 rounded-xl border-line bg-white px-4 text-[16px] shadow-none focus-visible:border-ink focus-visible:ring-0";

type State = "idle" | "sending" | "sent" | "mail";

export function AuditForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (data.website) return; // honeypot: bots fill hidden fields
    if (!data.name || !data.email || !data.company || !data.process) {
      setError("Please fill in your name, email, company and the process you'd like us to look at.");
      return;
    }
    setError("");

    if (site.formEndpoint) {
      setState("sending");
      try {
        await fetch(site.formEndpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...data, page: "request-audit" }) });
        setState("sent");
        form.reset();
      } catch {
        setState("idle");
        setError(`Something went wrong. Please email us at ${site.email} instead.`);
      }
      return;
    }

    const body = [`Name: ${data.name}`, `Company: ${data.company}`, `Email: ${data.email}`, `Team size: ${data.size || "-"}`,
      `Industry: ${data.industry || "-"}`, "", "The process that takes the most time:", data.process].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Audit request: ${data.company}`)}&body=${encodeURIComponent(body)}`;
    setState("mail");
  }

  return (
    <div className="relative rounded-[32px] border border-line bg-white p-6 shadow-[0_40px_100px_-60px_rgba(17,17,19,0.45)] md:p-9">
      <AnimatePresence mode="wait">
        {state === "sent" || state === "mail" ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-[460px] flex-col items-start justify-center">
            <span className="grid size-14 place-items-center rounded-full bg-signal text-white">
              <Check className="size-6" strokeWidth={3} aria-hidden />
            </span>
            <h2 className="mt-8 font-heading text-[2rem] font-semibold tracking-[-0.035em]">
              {state === "sent" ? "Thank you. We have your request." : "Your email app should now be open."}
            </h2>
            <p className="mt-3 max-w-md text-[1.02rem] leading-relaxed text-ink-2">
              {state === "sent"
                ? "One of us will reply within one working day to set up the 30-minute walkthrough."
                : `Send the drafted email and we will reply within one working day. If nothing opened, write to us at ${site.email}.`}
            </p>
            <button onClick={() => setState("idle")} className="mt-8 text-[15px] font-medium text-ink underline underline-offset-4">Send another request</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Your name</Label>
                <Input id="name" name="name" autoComplete="name" className={field} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Work email</Label>
                <Input id="email" name="email" type="email" autoComplete="email" className={field} required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" autoComplete="organization" className={field} required />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="size">Team size</Label>
                <select id="size" name="size" defaultValue="" className={cn(field, "w-full appearance-none border bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238e8e93%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[position:right_16px_center] bg-no-repeat outline-none")}>
                  <option value="" disabled>Choose one</option>
                  {SIZES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="industry">Industry</Label>
                <select id="industry" name="industry" defaultValue="" className={cn(field, "w-full appearance-none border bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238e8e93%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[position:right_16px_center] bg-no-repeat outline-none")}>
                  <option value="" disabled>Choose one</option>
                  {industries.map((i) => <option key={i.slug}>{i.name}</option>)}
                  <option>Something else</option>
                </select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="process">Which process takes up the most time?</Label>
              <Textarea id="process" name="process" rows={5} placeholder="For example: collecting documents from clients before every GST filing."
                className="min-h-[140px] rounded-xl border-line bg-white px-4 py-3 text-[16px] shadow-none focus-visible:border-ink focus-visible:ring-0" required />
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            {error && <p role="alert" className="text-[14px] text-destructive">{error}</p>}
            <button type="submit" disabled={state === "sending"}
              className="group mt-1 inline-flex h-13 items-center justify-center gap-2 rounded-full bg-night px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-night-2 disabled:opacity-60">
              {state === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {state === "sending" ? "Sending" : "Request my audit"}
              {state !== "sending" && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}
            </button>
            <p className="text-[13px] leading-relaxed text-ink-3">
              We only use these details to reply to you. See our <Link href="/privacy/" className="underline underline-offset-2">privacy policy</Link>.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
