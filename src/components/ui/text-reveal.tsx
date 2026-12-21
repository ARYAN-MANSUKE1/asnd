"use client"

// Based on Magic UI's Text Reveal (MIT), restyled for Asendai: words brighten one by one as you scroll, and dim again
// when you scroll back up.
import {
  useRef,
  type ComponentPropsWithoutRef,
  type FC,
  type ReactNode,
} from "react"
import { motion, MotionValue, useScroll, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface TextRevealProps extends ComponentPropsWithoutRef<"div"> {
  children: string
}

export const TextReveal: FC<TextRevealProps> = ({ children, className }) => {
  const sectionRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.7", "end end"],
  })

  if (typeof children !== "string") {
    throw new Error("TextReveal: children must be a string")
  }

  const words = children.split(" ")

  return (
    <div ref={sectionRef} className={cn("relative z-0 h-[220vh]", className)}>
      <div className="sticky top-0 mx-auto flex h-dvh max-w-[1240px] items-center px-[max(20px,4vw)]">
        <p className="flex flex-wrap font-heading text-[clamp(1.9rem,4.6vw,4rem)] font-semibold leading-[1.12] tracking-[-0.035em]">
          {words.map((word, i) => {
            const start = i / words.length
            const end = start + 1 / words.length
            return (
              <Word key={i} progress={scrollYProgress} range={[start, end]}>
                {word}
              </Word>
            )
          })}
        </p>
      </div>
    </div>
  )
}

interface WordProps {
  children: ReactNode
  progress: MotionValue<number>
  range: [number, number]
}

const Word: FC<WordProps> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1])
  return (
    <span className="relative mr-[0.25em]">
      <span className="absolute text-ink/15">{children}</span>
      <motion.span style={{ opacity }} className="text-ink">
        {children}
      </motion.span>
    </span>
  )
}
