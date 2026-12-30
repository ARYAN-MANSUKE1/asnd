/**
 * Holds `stage` on the screen while the taller `section` scrolls by, and calls `draw` with how far that is (0 to 1).
 * The value follows the scrollbar softly, so the steps of a mouse wheel never show. A stage taller than the screen (small phones)
 * is held once its bottom edge is reached. Returns a function that stops it.
 */
export function followPin(section: HTMLElement, stage: HTMLElement, draw: (progress: number) => void) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let now = NaN, last = 0, raf = 0;
  const target = () => {
    const tall = stage.offsetHeight, hold = Math.min(0, document.documentElement.clientHeight - tall);
    return Math.min(1, Math.max(0, (hold - section.getBoundingClientRect().top) / Math.max(1, section.offsetHeight - tall)));
  };
  function tick(time: number) {
    const dt = Math.min(0.05, Math.max(0, time - last) / 1000), goal = target();
    last = time;
    now = Number.isNaN(now) || calm.matches || Math.abs(goal - now) < 0.0004 ? goal : now + (goal - now) * (1 - Math.exp(-dt * 9));
    draw(now);
    raf = now === goal ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const size = new ResizeObserver(() => { section.style.setProperty("--stage", `${stage.offsetHeight}px`); wake(); });
  size.observe(stage);
  window.addEventListener("scroll", wake, { passive: true });
  return () => { cancelAnimationFrame(raf); size.disconnect(); window.removeEventListener("scroll", wake); };
}
