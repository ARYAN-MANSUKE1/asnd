import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Asendai handles the details you share with us.",
};

const SECTIONS: [string, string[]][] = [
  ["What we collect", [
    "When you request an audit, we collect what you type into the form: your name, work email, company, team size, industry and a description of the process you want us to look at.",
    "When you email us, we receive your email address and whatever you choose to include.",
    "This site does not use advertising trackers or analytics cookies.",
  ]],
  ["Why we collect it", [
    "Only to reply to you, arrange the audit you asked for, and keep a record of our conversation.",
    "We do not sell, rent or share your details with anyone for marketing.",
  ]],
  ["Where it is kept", [
    "Requests and emails are stored in our Google account (Gmail and Google Sheets), which only the three founders can access.",
  ]],
  ["During an audit", [
    "We map your process from what you show and tell us. We do not need access to your systems or your clients' data, and nothing involving client data happens without your written go-ahead.",
    "Anything we learn about your business stays confidential. A case study is only published if you approve the final text.",
  ]],
  ["How long we keep it", [
    "If we don't end up working together, we delete your request within 12 months. Audit material is deleted on request, or 24 months after the audit ends.",
  ]],
  ["Your choices", [
    `You can ask us at any time to show you, correct or delete what we hold about you. Write to ${site.email} and we will act on it within 30 days.`,
    "This policy is written with India's Digital Personal Data Protection Act, 2023 in mind.",
  ]],
];

export default function PrivacyPage() {
  return (
    <section className="pb-24 pt-36 md:pb-32 md:pt-44">
      <div className="wrap max-w-3xl">
        <p className="eyebrow eyebrow-dot">Legal</p>
        <h1 className="h2 mt-5">Privacy policy</h1>
        <p className="mt-4 text-[15px] text-ink-3">Last updated 18 December 2026</p>
        <div className="mt-12 space-y-12">
          {SECTIONS.map(([h, ps]) => (
            <div key={h}>
              <h2 className="font-heading text-[1.35rem] font-semibold tracking-[-0.025em]">{h}</h2>
              <div className="mt-3 space-y-3 text-[1.02rem] leading-relaxed text-ink-2">
                {ps.map((p) => <p key={p}>{p}</p>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
