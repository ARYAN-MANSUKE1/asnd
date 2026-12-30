/** The edge between the navy and the creme parts of the page: rows of dots that grow until they close. `into` is the colour below. */
const PITCH = 16, ROWS = 12; // 16 stays a whole number of real pixels at 100, 125, 150 and 200% screen scaling

export function Halftone({ into }: { into: "creme" | "navy" }) {
  return (
    <svg className="block w-full" height={PITCH * ROWS} aria-hidden style={{ background: `var(--${into === "creme" ? "navy" : "creme"})`, color: `var(--${into})`, marginBottom: -1 }}>
      <defs>
        {Array.from({ length: ROWS }, (_, i) => (
          <pattern key={i} id={`half-${into}-${i}`} width={PITCH} height={PITCH} patternUnits="userSpaceOnUse">
            <circle cx={PITCH / 2} cy={PITCH / 2} r={(PITCH * (0.05 + 0.7 * ((i + 0.6) / (ROWS - 0.4)) ** 1.15)).toFixed(2)} fill="currentColor" />
          </pattern>
        ))}
      </defs>
      {Array.from({ length: ROWS }, (_, i) => <rect key={i} y={i * PITCH} width="100%" height={PITCH} fill={`url(#half-${into}-${i})`} />)}
    </svg>
  );
}
