"use client";

import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/site/button-link";

const ease = [0.22, 1, 0.36, 1] as const;
const LINES = ["Find where your team’s", "hours go. Then get", "them back."];

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-6 pt-36 md:pt-44">
      <div aria-hidden className="grain absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_72%)]" />
      <div className="wrap relative">
        <motion.p className="eyebrow eyebrow-dot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.1 }}>
          Process audits for small teams
        </motion.p>
        <h1 className="display mt-6 max-w-[15ch] md:max-w-none">
          {LINES.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.05, ease, delay: 0.15 + i * 0.09 }}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.55 }}>
          <p className="lede mt-7">
            Asendai maps how work actually moves through your business, pinpoints the steps that cost the most time, then
            streamlines them, using AI where it genuinely helps.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/contact/">Request an audit</ButtonLink>
            <ButtonLink href="/audit/" variant="ghost" arrow={false}>How the audit works</ButtonLink>
          </div>
        </motion.div>
        <motion.p className="mt-16 inline-flex items-center gap-2 text-[13px] text-ink-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }}>
          <motion.span animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} className="inline-flex">
            <ArrowDown className="size-4" aria-hidden />
          </motion.span>
          Scroll to watch an audit happen
        </motion.p>
      </div>
    </section>
  );
}
