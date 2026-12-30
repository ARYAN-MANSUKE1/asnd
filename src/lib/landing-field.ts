// The 28 soft circles and the one orange dot behind the logo on the landing screen. They act out the three words:
//   0 discover  scattered, in different sizes, drifting; the orange dot wanders about
//   1 optimise  the same circles line up in a perfect grid, and each of the three words sits exactly inside one of them
//   2 ascend    they become a staircase of 1 + 2 + 3 + 4 + 5 + 6 + 7 = 28, and the orange dot hops up it, step by step
// Everything follows its target through a damped spring, so a step can be interrupted at any moment without a jump,
// and gives way a little to the mouse.

export type Field = { setStep(step: number): void; setPaused(paused: boolean): void; destroy(): void };

type Point = { x: number; y: number };
type Spot = Point & { r: number; a: number }; // position, radius, strength of the tint
type Circle = Spot & { vx: number; vy: number; px: number; py: number; i: number; seed: number; step: number; since: number; spots: Spot[] };

const COUNT = 28;
const TINT = "78 99 205"; // the brand navy, lifted
const FLAME = "#ff5a36"; // --flame
const HOP = 0.74, FIRST_HOP = 1.3; // seconds
// Where the circles float in "discover": offset from the grid place (in grid steps) and size. Fixed, so it is composed, not random.
const SCATTER: [number, number, number][] = [
  [-0.35, 0.3, 0.7], [0.3, -0.42, 1.5], [-0.1, 0.38, 0.45], [0.42, 0.1, 1.05], [0.38, 0.45, 1.25], [-0.45, -0.1, 0.4], [0.15, -0.4, 0.85],
  [-0.3, 0.2, 1.4], [0.45, -0.2, 0.5], [0.05, 0.48, 1.0], [-0.42, -0.35, 0.65], [0.35, 0.28, 0.4], [-0.2, 0.45, 1.6], [0.4, -0.38, 0.75],
  [0.1, 0.2, 0.5], [-0.48, 0.05, 1.15], [0.25, 0.4, 0.6], [0.48, -0.3, 1.35], [-0.25, -0.45, 0.45], [0.2, 0.35, 0.95], [-0.4, 0.3, 1.5],
  [0.4, 0.05, 0.55], [-0.15, -0.4, 1.1], [0.3, 0.42, 0.7], [-0.35, 0.15, 1.45], [0.12, -0.3, 0.5], [-0.45, 0.4, 0.9], [-0.2, -0.1, 1.2],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pulse = (v: number, width: number) => Math.exp(-((v / width) ** 2));
const settle = (dt: number, seconds: number) => 1 - Math.exp(-dt / seconds);

export function createField(canvas: HTMLCanvasElement): Field {
  const ctx = canvas.getContext("2d")!;
  const root = canvas.parentElement!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const blank = () => ({ x: 0, y: 0, r: 0, a: 0, vx: 0, vy: 0, px: 0, py: 0, step: 0, since: -10, spots: [] as Spot[] });
  const circles: Circle[] = SCATTER.map(([sx, , size], i) => ({ ...blank(), i, seed: (Math.abs(sx) * 7.3 + size * 3.1 + i * 0.618) % 1 }));
  const orange: Circle = { ...blank(), i: COUNT, seed: 0.5 };
  const mouse = { x: -1e4, y: -1e4 };
  let stairs: Point[] = []; // where the orange dot lands on each step
  let from: Point = { x: 0, y: 0 }; // where it was when the climb began
  let quiet: number[][] = []; // boxes of the text that circles should not disturb
  let aligned = true; // do the words sit exactly inside (or between) the circles of the grid?
  let W = 0, H = 0, rise = 0, step = 0, changed = 0, time = 0, last = 0, frame = 0, paused = false;

  /** Position of an element inside the landing screen, whatever its current scroll or entrance animation. */
  function box(el: HTMLElement) {
    let x = 0, y = 0;
    for (let e: HTMLElement | null = el; e && e !== root; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
  }

  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const words = [...root.querySelectorAll<HTMLElement>(".landing__words button")].map(box);
    const logo = root.querySelector<HTMLElement>(".landing__logo");
    if (!w || !h || words.length !== 3 || !logo) return;
    const first = !W, dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    quiet = [...root.querySelectorAll<HTMLElement>(".landing__words button, .landing__more, .landing__corners a")].map(box).map((b) => [b.x, b.y, b.x + b.w, b.y + b.h]);

    const line = words[0].cy, tall = h > w, dot = Math.max(9, logo.offsetWidth * 0.0258); // as big as the logo's own dot
    // Grid. Wide screens: 7 x 4, columns 2, 4 and 6 run through the three words. Phones: 4 x 7, the words sit between two rows.
    const cols = tall ? 4 : 7, rows = COUNT / cols;
    const through = (words[2].cx - words[0].cx) / 4, room = (w * 0.86) / 6; // squarer screens (tablets) have no room for that
    const gx = tall ? w * 0.24 : Math.min(through, room), gx0 = w / 2 - (gx * (cols - 1)) / 2;
    const gy = tall ? Math.min((h * 0.93 - line) / 2.5, (line - h * 0.1) / 3.5) : h * 0.87 - line, gy0 = tall ? line + gy * 2.5 : line + gy;
    const gr = Math.min(gx, gy) * 0.26;
    aligned = tall || through <= room;
    // Staircase. One of its rows runs through the words as well.
    const tx = tall ? (w * 0.82) / 6 : gx;
    rise = Math.min((h * 0.97 - line) / 3.46, (line - h * 0.1 - dot * 2) / 3.46);
    const sr = Math.min(rise * 0.45, tx * 0.42), sx = (c: number) => w / 2 + (c - 3) * tx, sy = (r: number) => line + (3 - r) * rise;
    stairs = Array.from({ length: 7 }, (_, c) => ({ x: sx(c), y: sy(c) - sr - dot }));

    const loose = circles.map(({ i, seed }) => ({
      x: gx0 + Math.floor(i / rows) * gx + SCATTER[i][0] * gx, y: gy0 - (i % rows) * gy + SCATTER[i][1] * gy, r: gr * SCATTER[i][2], a: 0.1 + 0.14 * seed,
    }));
    for (let n = 0; n < 60; n++) for (const p of loose) for (const q of loose) { // push apart the ones that overlap
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy), gap = p.r + q.r + gr * 0.45 - d;
      if (p !== q && gap > 0 && d > 0) { p.x += (dx / d) * gap * 0.25; p.y += (dy / d) * gap * 0.25; q.x -= (dx / d) * gap * 0.25; q.y -= (dy / d) * gap * 0.25; }
    }
    let col = 0, row = 0;
    for (const c of circles) {
      // Grid and staircase are both filled column by column, bottom to top, so the circles hardly cross.
      const grid = { x: gx0 + Math.floor(c.i / rows) * gx, y: gy0 - (c.i % rows) * gy, r: gr, a: 0.19 };
      c.spots = [loose[c.i], grid, { x: sx(col), y: sy(row), r: sr, a: 0.13 + col * 0.03 }];
      if (++row > col) { col++; row = 0; }
      if (first) Object.assign(c, c.spots[step]);
    }
    const o = { r: dot, a: 1 };
    orange.spots = [{ ...o, x: w * 0.24, y: h * 0.83 }, { ...o, x: gx0 + gx / 2, y: gy0 - gy / 2 }, { ...o, ...stairs[6] }];
    if (first) Object.assign(orange, orange.spots[step]);
  }

  /** Critically damped spring: arrives without overshoot, whatever the frame rate. */
  function follow(p: Circle, tx: number, ty: number, seconds: number, dt: number) {
    const w = 2 / seconds, k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
    const dx = p.x - tx, dy = p.y - ty, ax = (p.vx + w * dx) * dt, ay = (p.vy + w * dy) * dt;
    p.vx = (p.vx - w * ax) * e; p.vy = (p.vy - w * ay) * e;
    p.x = tx + (dx + ax) * e; p.y = ty + (dy + ay) * e;
  }

  /** Give way to the mouse. Returns how strongly, 0 to 1. */
  function yieldTo(c: Circle, dt: number) {
    const reach = clamp(Math.min(W, H) * 0.3, 130, 300);
    const mx = c.x - mouse.x, my = c.y - mouse.y, d = Math.hypot(mx, my) || 1, k = clamp(1 - d / reach) ** 2, soft = settle(dt, 0.18);
    c.px += ((mx / d) * k * reach * 0.42 - c.px) * soft; c.py += ((my / d) * k * reach * 0.42 - c.py) * soft;
    return k;
  }

  const overText = (x: number, y: number, r: number) => quiet.some(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d)) < r + 4);

  function advance(dt: number) {
    time += dt;
    const held = time - changed, unit = Math.min(W, H), climb = time - orange.since - FIRST_HOP;
    for (const c of circles) {
      // The change of step runs through the circles from left to right.
      if (c.step !== step && held > (c.x / W) * 0.8 + c.seed * 0.25) { c.step = step; c.since = time; }
      const s = c.spots[c.step], age = time - c.since;
      let { x, y, r, a } = s;
      if (c.step === 0) { // drifting
        const p = c.seed * 40, far = unit * (0.02 + 0.018 * c.seed);
        x += Math.sin(time * (0.34 + 0.2 * c.seed) + p) * far; y += Math.cos(time * (0.3 + 0.18 * c.seed) + p * 1.7) * far;
        r *= 1 + 0.05 * Math.sin(time * 0.5 + p);
      } else if (c.step === 1) { // in place: a slow swell passes through from left to right
        r *= 1 + 0.12 * pulse((((age - 1.7) * 0.34) % 1.4) - s.x / W, 0.13) * clamp((age - 1.7) / 0.4);
      } else if (orange.step === 2) { // each stair dips and lights up as the orange dot lands on it
        const c0 = Math.round((s.x - stairs[0].x) / (stairs[1].x - stairs[0].x)), landed = climb - (c0 + 1) * HOP;
        if (landed > 0) { const top = Math.abs(s.y - stairs[c0].y) < rise * 0.9; a += 0.1 * Math.exp(-landed / 0.9); if (top) y += rise * 0.1 * Math.exp(-landed / 0.16) * Math.sin(landed * 14); }
      }
      if ((c.step !== 1 || !aligned) && overText(s.x, s.y, s.r)) a *= 0.5;
      const near = yieldTo(c, dt);
      follow(c, x, y, 1.05, dt);
      c.r += (r - c.r) * settle(dt, 0.42);
      c.a += (a + 0.1 * near - c.a) * settle(dt, c.step === 2 ? 0.16 : 0.42);
    }

    if (orange.step !== step && held > (step === 2 ? 0 : 0.35)) { orange.step = step; orange.since = time; from = { x: orange.x, y: orange.y }; }
    let { x, y } = orange.spots[orange.step];
    if (orange.step === 0) { x += Math.sin(time * 0.42) * W * 0.13; y += Math.sin(time * 0.61 + 1) * H * 0.045; }
    if (orange.step === 2) {
      const n = clamp(Math.floor(climb / HOP), 0, 6), k = clamp((climb - n * HOP) / (HOP * 0.86)); // a short rest on every step
      const p = n ? stairs[n - 1] : from, q = stairs[n];
      x = p.x + (q.x - p.x) * k; y = p.y + (q.y - p.y) * k - Math.min(rise, H * 0.1) * 2.2 * k * (1 - k);
    }
    yieldTo(orange, dt);
    if (orange.step === 2 && climb > 0) { orange.x = x; orange.y = y; orange.vx = orange.vy = 0; }
    else if (orange.step !== 2) follow(orange, x, y, 1.25, dt);
    else from = { x: orange.x, y: orange.y };
    orange.r = orange.spots[0].r;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const c of [...circles, orange]) {
      ctx.fillStyle = c === orange ? FLAME : `rgb(${TINT} / ${c.a.toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(c.x + c.px, c.y + c.py, Math.max(0, c.r), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    advance(Math.min((now - last) / 1000, 0.05));
    last = now;
    draw();
  }
  function run() {
    cancelAnimationFrame(frame); frame = 0;
    if (!W) return;
    if (still.matches) { // no motion: show the finished picture of the current step
      for (const c of [...circles, orange]) { c.step = step; Object.assign(c, c.spots[step], { vx: 0, vy: 0, px: 0, py: 0 }); }
      draw();
    } else if (!paused) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const b = canvas.getBoundingClientRect();
    mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
  };
  const leave = () => { mouse.x = mouse.y = -1e4; };
  let alive = true;
  const refresh = () => { if (alive) { layout(); run(); } };
  const sizes = new ResizeObserver(refresh);
  sizes.observe(canvas);
  document.fonts.ready.then(refresh); // the words get their final width with the real font
  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", leave);
  still.addEventListener("change", run);

  return {
    setStep(s) { if (s === step) return; step = s; changed = time; if (still.matches) run(); },
    setPaused(p) { if (p === paused) return; paused = p; run(); },
    destroy() {
      alive = false; cancelAnimationFrame(frame); sizes.disconnect();
      root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave); still.removeEventListener("change", run);
    },
  };
}
