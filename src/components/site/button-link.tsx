import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "dark" | "light" | "ghost" | "signal";

const styles: Record<Variant, string> = {
  dark: "bg-night text-white hover:bg-night-2",
  light: "bg-white text-ink hover:bg-white/90",
  ghost: "text-ink ring-1 ring-inset ring-line hover:ring-ink/30 bg-white/60",
  signal: "bg-signal text-white hover:brightness-105",
};

export function ButtonLink({
  href,
  children,
  variant = "dark",
  arrow = true,
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition-[background,box-shadow,filter,transform] duration-300 active:scale-[0.98]",
        styles[variant],
        className,
      )}
    >
      {children}
      {arrow && (
        <ArrowRight className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden />
      )}
    </Link>
  );
}
