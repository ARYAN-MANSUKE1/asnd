"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { industries } from "@/lib/industries";
import { cn } from "@/lib/utils";

/* Industry sections with a side index that follows you down the page. */
export function IndustryList() {
  const [active, setActive] = useState(industries[0].slug);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    industries.forEach((i) => {
      const el = document.getElementById(i.slug);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
      <nav aria-label="Industries" className="hidden lg:block">
        <ul className="sticky top-28 space-y-1">
          {industries.map((i) => (
            <li key={i.slug}>
              <a href={`#${i.slug}`} className={cn("relative block rounded-xl px-4 py-2.5 text-[15px] transition-colors", active === i.slug ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
                {active === i.slug && <motion.span layoutId="ind-active" className="absolute inset-0 -z-10 rounded-xl bg-paper-2" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
                {i.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-6">
        {industries.map((ind) => (
          <motion.section key={ind.slug} id={ind.slug} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="scroll-mt-28 rounded-[32px] border border-line bg-white p-7 md:p-10">
            <h2 className="font-heading text-[clamp(1.9rem,3.4vw,2.8rem)] font-semibold">{ind.name}</h2>
            <p className="mt-3 max-w-2xl text-[1.08rem] leading-relaxed text-ink-2">{ind.line}</p>
            <div className="mt-9 grid gap-8 md:grid-cols-2">
              <div>
                <p className="text-[13px] font-medium text-ink-3">Where the hours usually go</p>
                <ul className="mt-4 space-y-3">
                  {ind.hours.map((h) => (
                    <li key={h} className="flex gap-3 text-[15.5px]">
                      <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[22px] bg-paper-2 p-6">
                <p className="text-[13px] font-medium text-ink-3">Where we&rsquo;d look first</p>
                <p className="mt-3 text-[15.5px] leading-relaxed">{ind.first}</p>
                <Link href="/contact/" className="group mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium text-signal">
                  Request an audit
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
}
