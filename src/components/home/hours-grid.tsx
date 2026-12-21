import Link from "next/link";
import { ArrowUpRight, FileCheck2, Inbox, LineChart, MessageCircle, Repeat2, UserPlus } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

/* Where small teams usually lose hours: a bento grid, each tile with a small working picture of the problem. */

function Chats() {
  const msgs = ["Any update on the documents?", "Sending them today, sorry!", "Just checking in again on this"];
  return (
    <div className="space-y-2">
      {msgs.map((m, i) => (
        <div key={m} className={cn("w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] transition-transform duration-500 group-hover:translate-x-1",
          i % 2 ? "ml-auto bg-white ring-1 ring-line" : "bg-ink text-white")} style={{ transitionDelay: `${i * 60}ms` }}>
          {m}
        </div>
      ))}
    </div>
  );
}

function Bars() {
  const h = [38, 62, 48, 80, 56, 92];
  return (
    <div className="flex h-24 items-end gap-2">
      {h.map((v, i) => (
        <div key={i} className={cn("flex-1 origin-bottom rounded-t-md transition-transform duration-500 group-hover:scale-y-[1.08]", i === h.length - 1 ? "bg-signal" : "bg-ink/80")}
          style={{ height: `${v}%`, transitionDelay: `${i * 40}ms` }} />
      ))}
    </div>
  );
}

function Docs() {
  const items: [string, boolean][] = [["PAN card", true], ["Bank statements", true], ["Form 16", false], ["Rent receipts", false]];
  return (
    <ul className="space-y-1.5 text-[13px]">
      {items.map(([d, ok]) => (
        <li key={d} className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 ring-1 ring-line">
          {d}
          <span className={cn("rounded-full px-2 py-0.5 text-[11.5px] font-medium", ok ? "bg-paper-2 text-ink-2" : "bg-signal-soft text-signal")}>{ok ? "Received" : "Missing"}</span>
        </li>
      ))}
    </ul>
  );
}

const TILES = [
  { icon: MessageCircle, title: "Client follow-ups", text: "Reminders sent by hand, from memory, across WhatsApp, calls and email.", visual: <Chats />, span: "md:col-span-2" },
  { icon: LineChart, title: "Reporting", text: "The same report rebuilt from scratch every week or month.", visual: <Bars /> },
  { icon: FileCheck2, title: "Document collection", text: "Chasing clients for the same paperwork, then checking what is still missing.", visual: <Docs /> },
  { icon: UserPlus, title: "Onboarding", text: "New clients and new hires set up differently every time." },
  { icon: Inbox, title: "Enquiries and inboxes", text: "Leads that wait, get answered twice, or never get answered at all." },
  { icon: Repeat2, title: "Data entry", text: "Details typed from one sheet into another, and then into the accounting tool.", span: "md:col-span-2" },
];

export function HoursGrid() {
  return (
    <Stagger className="mt-14 grid gap-4 md:grid-cols-4">
      {TILES.map((t) => (
        <StaggerItem key={t.title} className={cn(t.span, t.visual ? "md:row-span-2" : "")}>
          <Link href="/services/" className="group relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[26px] border border-line bg-paper-2 p-6 transition-colors duration-500 hover:bg-white md:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line transition-colors duration-500 group-hover:bg-ink group-hover:text-white">
                  <t.icon className="size-[18px]" aria-hidden />
                </span>
                <ArrowUpRight className="size-5 text-ink-3 opacity-0 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden />
              </div>
              <h3 className="mt-6 font-heading text-[1.35rem] font-semibold tracking-[-0.025em]">{t.title}</h3>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink-2">{t.text}</p>
            </div>
            {t.visual && <div>{t.visual}</div>}
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
