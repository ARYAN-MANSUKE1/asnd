import { ButtonLink } from "@/components/site/button-link";
import { Reveal } from "@/components/site/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

/** Opening band for inner pages: big title on the left, optional visual on the right. */
export function PageHero({
  eyebrow,
  title,
  lede,
  children,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44", className)}>
      <div aria-hidden className="grain absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
      <div className={cn("wrap relative grid items-end gap-12", children && "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]")}>
        <div>
          <Reveal>
            <p className="eyebrow eyebrow-dot">{eyebrow}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="display mt-5">{title}</h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="lede mt-6">{lede}</p>
          </Reveal>
        </div>
        {children && <Reveal delay={0.18}>{children}</Reveal>}
      </div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lede,
  className,
  dark,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <Reveal>
        <p className={cn("eyebrow eyebrow-dot", dark && "text-white/70")}>{eyebrow}</p>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="h2 mt-4">{title}</h2>
      </Reveal>
      {lede && (
        <Reveal delay={0.1}>
          <p className={cn("lede mt-5", dark && "text-white/75")}>{lede}</p>
        </Reveal>
      )}
    </div>
  );
}

/** The closing offer, used at the foot of most pages. */
export function CtaBand() {
  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <Reveal>
          <div className="grain-night relative overflow-hidden rounded-[32px] bg-night px-7 py-14 text-white md:px-16 md:py-20">
            <div aria-hidden className="absolute -right-24 -top-24 size-[420px] rounded-full border border-white/10" />
            <div aria-hidden className="absolute -right-6 -top-6 size-[260px] rounded-full border border-white/10" />
            <div aria-hidden className="absolute right-[88px] top-[88px] size-3 rounded-full bg-signal" />
            <p className="eyebrow eyebrow-dot text-white/70">Now taking audit partners</p>
            <h2 className="h2 mt-5 max-w-3xl">We&rsquo;re working with our first five businesses.</h2>
            <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-white/80">
              The audit is complimentary and comes with no commitment. In return we ask for honest feedback and, only if the
              results are worth sharing and you approve it, a short case study.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/contact/" variant="signal">Request an audit</ButtonLink>
              <ButtonLink href="/audit/" variant="light" arrow={false} className="bg-white/10 text-white hover:bg-white/15">
                How the audit works
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Faq({ items, className }: { items: { q: string; a: string }[]; className?: string }) {
  return (
    <Accordion className={cn("border-t border-line", className)}>
      {items.map((it) => (
        <AccordionItem key={it.q} value={it.q} className="border-b border-line">
          <AccordionTrigger className="py-6 text-left font-heading text-[1.15rem] font-semibold tracking-[-0.02em] hover:no-underline md:text-[1.3rem]">
            {it.q}
          </AccordionTrigger>
          <AccordionContent className="max-w-2xl pb-6 text-[1rem] leading-relaxed text-ink-2">{it.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export const commonFaq = [
  {
    q: "What does the audit cost?",
    a: "Nothing, for our first five audit partners. There is no commitment either. We ask for honest feedback, and if the results are worth sharing and you approve it, a short case study.",
  },
  {
    q: "How much of our team's time does it take?",
    a: "About two hours in total: a 30-minute walkthrough call, a few short follow-up questions while we map the work, and a 45-minute session to go through the findings.",
  },
  {
    q: "Do you need access to our systems or client data?",
    a: "No. We map the process from how your team describes and shows it. If we later streamline a step together, we only touch what you choose to share, and nothing involving client data happens without your written go-ahead.",
  },
  {
    q: "Is this only about AI?",
    a: "No. Many of the biggest wins are simpler: removing a duplicate step, one shared checklist, a clear owner for each hand-off. We bring in AI only where it genuinely saves time.",
  },
  {
    q: "What happens after the audit?",
    a: "You keep the report and the redesigned workflow whatever you decide. If you want help putting the changes in place, we can do that together for the top one or two steps.",
  },
];
