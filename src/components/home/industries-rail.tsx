"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { industries } from "@/lib/industries";

/* Scroll down, the row moves sideways. Scroll back up and it returns. */
export function IndustriesRail() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);

  useEffect(() => {
    const measure = () => {
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section ref={ref} className="relative h-[320vh] bg-paper-2" aria-label="Industries we work with">
      <div className="sticky top-0 flex h-dvh items-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex gap-5 pl-[max(20px,4vw)] pr-[max(20px,4vw)]">
          <div className="flex w-[78vw] shrink-0 flex-col justify-center sm:w-[440px]">
            <p className="eyebrow eyebrow-dot">Industries</p>
            <h2 className="h2 mt-4">Built around how small Indian firms actually work.</h2>
            <p className="lede mt-5">
              We started by calling CA firms, agencies, software companies and recruiters to learn where their time goes.
              These are the patterns that kept coming up.
            </p>
          </div>
          {industries.map((ind, i) => (
            <Link key={ind.slug} href={`/industries/#${ind.slug}`}
              className="group flex h-[64vh] max-h-[560px] min-h-[420px] w-[80vw] shrink-0 flex-col justify-between rounded-[30px] border border-line bg-white p-7 transition-shadow duration-500 hover:shadow-[0_30px_80px_-40px_rgba(17,17,19,0.35)] sm:w-[400px] md:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-ink-3">{String(i + 1).padStart(2, "0")} / {String(industries.length).padStart(2, "0")}</span>
                  <span className="grid size-10 place-items-center rounded-full bg-paper-2 transition-colors duration-500 group-hover:bg-signal group-hover:text-white">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-10 font-heading text-[2rem] font-semibold tracking-[-0.035em]">{ind.name}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{ind.line}</p>
              </div>
              <div>
                <p className="text-[13px] font-medium text-ink-3">Where the hours usually go</p>
                <ul className="mt-3 space-y-2">
                  {ind.hours.slice(0, 3).map((h) => (
                    <li key={h} className="flex gap-2.5 text-[14.5px]">
                      <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
