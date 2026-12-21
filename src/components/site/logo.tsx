import { cn } from "@/lib/utils";
import { BrandSymbol } from "@/components/site/brand-symbol";

export function Mark({ className }: { className?: string }) {
  return <BrandSymbol className={cn("size-6", className)} />;
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-heading text-[1.15rem] font-semibold tracking-[-0.03em]", className)}>
      <Mark className="size-[22px]" />
      Asendai
    </span>
  );
}
