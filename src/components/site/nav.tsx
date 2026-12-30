"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { nav } from "@/lib/site";
import { usePastLanding } from "@/lib/use-past-landing";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

export function Nav() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const scrolledRef = useRef(false);
  // The landing screen has its own links; the bar arrives once that has scrolled away.
  const past = usePastLanding();
  const hidden = pathname === "/" && !past && !open;
  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 24;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }
  });

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previousOverflow;
    };
  }, [open]);

  const active = (href: string) => pathname === href || pathname.startsWith(href);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4"
        inert={hidden}
        initial={false}
        animate={hidden ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
        transition={{ duration: hidden ? 0.25 : 0.5, ease }}
      >
        <div
          className={cn(
            "mx-auto flex h-14 max-w-[1120px] items-center justify-between rounded-full border pl-5 pr-2 transition-[background,box-shadow,border-color] duration-300",
            scrolled || open
              ? "border-line bg-white shadow-[0_8px_30px_rgba(19,25,54,0.08)]"
              : "border-line/60 bg-white/80",
          )}
        >
          <Link href="/" aria-label="ASND home" className="rounded-full">
            <Logo className="h-[19px] w-auto text-navy" />
          </Link>

          <nav className="hidden items-center md:flex" onMouseLeave={() => setHover(null)} aria-label="Main">
            {nav.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onMouseEnter={() => setHover(l.href)}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[14px] transition-colors duration-300",
                  active(l.href) ? "text-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                {hover === l.href && (
                  <motion.span
                    layoutId="nav-hover"
                    className="absolute inset-0 -z-10 rounded-full bg-paper-2"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                {l.label}
                {active(l.href) && <span className="absolute inset-x-3.5 -bottom-[3px] h-[2px] rounded-full bg-signal" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <Link
              href="/request-audit/"
              className="group hidden h-10 items-center gap-1.5 rounded-full bg-night px-4 text-[14px] font-medium text-white transition-colors hover:bg-night-2 sm:inline-flex"
            >
              Request an audit
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="relative grid size-11 place-items-center rounded-full md:hidden"
            >
              <span className={cn("absolute h-[1.5px] w-5 bg-ink transition-transform duration-500", open ? "rotate-45" : "-translate-y-[4px]")} />
              <span className={cn("absolute h-[1.5px] w-5 bg-ink transition-transform duration-500", open ? "-rotate-45" : "translate-y-[4px]")} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-paper px-6 pt-28 md:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.38, ease }}
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {[{ href: "/", label: "Home" }, ...nav, { href: "/request-audit/", label: "Request an audit" }].map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease, delay: 0.04 + i * 0.035 }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between border-b border-line py-4 font-heading text-[2rem] font-semibold tracking-[-0.03em]",
                      l.href === "/request-audit/" && "text-signal-ink",
                    )}
                  >
                    {l.label}
                    <ArrowRight className="size-5 text-ink-3" aria-hidden />
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
