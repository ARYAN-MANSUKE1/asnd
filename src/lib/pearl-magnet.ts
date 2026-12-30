// The magnet of the pearl buttons: the nearest one leans towards the mouse from a little way off, follows it on a spring and swings back.
const REACH = 56, PULL_X = 0.3, PULL_Y = 0.46, MOST_X = 15, MOST_Y = 12, STIFF = 190, DAMP = 13.5;
const soft = (v: number, most: number) => most * Math.tanh(v / most);

/** Makes every .pearl inside `root` magnetic. Returns a function that stops it. */
export function pearlMagnet(root: HTMLElement) {
  const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const all = [...root.querySelectorAll<HTMLElement>(".pearl")].map((el) => ({
    el, body: el.querySelector<HTMLElement>(".pearl__body")!, text: el.querySelector<HTMLElement>(".pearl__text")!, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,
  }));
  let raf = 0, last = 0;

  function aim(px: number, py: number) {
    const rects = all.map((b) => b.el.getBoundingClientRect());
    let best = -1, near = REACH;
    rects.forEach((r, i) => {
      const d = Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom));
      if (d < near) { near = d; best = i; }
    });
    all.forEach((b, i) => {
      const r = rects[i], s = i === best ? 1 - (near / REACH) ** 2 : 0;
      b.tx = soft((px - r.left - r.width / 2) * PULL_X, MOST_X) * s;
      b.ty = soft((py - r.top - r.height / 2) * PULL_Y, MOST_Y) * s;
      b.el.style.setProperty("--lit", s.toFixed(3));
      if (s) {
        b.el.style.setProperty("--mx", `${(px - r.left - b.x).toFixed(1)}px`);
        b.el.style.setProperty("--my", `${(py - r.top - b.y).toFixed(1)}px`);
      }
    });
    if (!raf && all.some((b) => b.tx || b.ty || b.x || b.y)) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now: number) {
    const dt = Math.min(0.04, Math.max(0, now - last) / 1000), n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    let busy = false;
    last = now;
    for (const b of all) {
      for (let i = 0; i < n; i++) {
        b.vx += (STIFF * (b.tx - b.x) - DAMP * b.vx) * h;
        b.vy += (STIFF * (b.ty - b.y) - DAMP * b.vy) * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
      }
      if (Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) + (Math.abs(b.vx) + Math.abs(b.vy)) * 0.05 > 0.05) busy = true;
      else { b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0; }
      const moved = b.x || b.y;
      b.body.style.translate = moved ? `${b.x.toFixed(2)}px ${b.y.toFixed(2)}px` : "";
      b.text.style.translate = moved ? `${(b.x * 0.22).toFixed(2)}px ${(b.y * 0.22).toFixed(2)}px` : ""; // the words move a touch more: depth
    }
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  const move = (e: PointerEvent) => { if (ok.matches && e.pointerType === "mouse") aim(e.clientX, e.clientY); };
  const leave = () => aim(-1e4, -1e4);
  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  return () => {
    cancelAnimationFrame(raf);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
  };
}
