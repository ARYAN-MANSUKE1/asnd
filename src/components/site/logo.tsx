import { cn } from "@/lib/utils";

/** Three rising steps (the name comes from "ascend"); the last step carries the accent. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6", className)}>
      <rect x="2" y="14" width="5.5" height="8" rx="1.6" fill="currentColor" />
      <rect x="9.25" y="9" width="5.5" height="13" rx="1.6" fill="currentColor" />
      <rect x="16.5" y="3" width="5.5" height="19" rx="1.6" fill="var(--signal)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-heading text-[1.15rem] font-semibold tracking-[-0.03em]", className)}>
      <Mark className="size-[22px]" />
      Asendai
    </span>
  );
}
