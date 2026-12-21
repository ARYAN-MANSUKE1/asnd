import { cn } from "@/lib/utils";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const symbol = `${basePath}/asendai-mark.svg`;

/** One source SVG, with independently targetable brand parts for the intro animation. */
export function BrandSymbol({
  className,
  bodyClassName,
  arrowClassName,
}: {
  className?: string;
  bodyClassName?: string;
  arrowClassName?: string;
}) {
  return (
    <svg
      viewBox="0 0 530 455"
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className={bodyClassName}>
        <use href={`${symbol}#main-symbol`} />
        <use href={`${symbol}#lower-loop`} />
      </g>
      <use href={`${symbol}#arrow`} className={arrowClassName} />
    </svg>
  );
}
