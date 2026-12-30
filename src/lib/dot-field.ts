// The landing screen's dots: a field of dots jumps into the words, one after another, and then into the big asnd. logo.
// Afterwards the pointer pushes the dots apart, a press sends a ring through them, and each small word can bring its big one back.
import { BOX, flowOrder, logoDots, Painter, Swarm, wordDots, type Dot, type Feel, type Pointer } from "@/lib/dots";

export type DotField = { hold(name: string): void; release(ms: number): void; setPaused(paused: boolean): void; destroy(): void };
type Options = {
  stage: HTMLElement; // everything on the landing screen; it may be scaled while the page scrolls
  canvas: HTMLCanvasElement; // fills the stage
  svg: SVGSVGElement; // the flat logo; the dots are drawn exactly over it
  words: string[];
  family: string;
  intro: boolean; // false: start with the logo
  onShow(name: string): void; // a word, or "logo"
};

export function createDotField({ stage, canvas, svg, words, family, intro, onShow }: Options): DotField {
  const painter = new Painter(canvas);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const feel: Feel = { stiff: 12.5, damp: 0.68, reach: 90, push: 22000, sway: 1.6 };
  const p: Pointer = { x: -9999, y: -9999, tx: 0, ty: 0, power: 0, on: false };
  let swarm = new Swarm(0), out = new Float32Array(0), radius = 1;
  let box = { x: 0, y: 0, w: 1, h: 1 };
  let shapes: Record<string, Dot[]> = {};
  let now = intro ? "field" : "logo";
  let plan: [number, string][] = intro ? [...words.map((w, i): [number, string] => [0.85 + i * 1.35, w]), [0.85 + words.length * 1.35, "logo"]] : [];
  let t = 0, last = 0, raf = 0, timer = 0, back = 0, ready = false, paused = false, gone = false;
  if (!intro) queueMicrotask(() => { if (!gone) onShow("logo"); });

  function build(w: number, h: number) {
    const a = stage.getBoundingClientRect(), b = svg.getBoundingClientRect(), scale = a.width / stage.offsetWidth;
    box = { x: (b.left - a.left) / scale, y: (b.top - a.top) / scale, w: b.width / scale, h: b.height / scale };
    const k = box.w / BOX.w, { dots, pitch: unit } = logoDots(svg, box.w > 900 ? 13 : box.w > 560 ? 11 : 9), pitch = unit * k, n = dots.length;
    radius = pitch * 0.5;
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const cols = Math.max(2, Math.round(Math.sqrt((n * w) / h))), rows = Math.floor(n / cols);
    shapes = {
      field: Array.from({ length: cols * rows }, (_, i): Dot => [(((i % cols) + 0.5) * w) / cols, ((Math.floor(i / cols) + 0.5) * h) / rows, Math.min(1, 1.35 / radius), 0]),
      logo: dots.map(([x, y, s, o]): Dot => [box.x + (x - BOX.x) * k, box.y + (y - BOX.y) * k, s, o]),
    };
    // Clearly smaller than asnd., so the name is the big moment.
    const big = wordDots(words, (px) => `700 ${px}px ${family}`, Math.min(w * 0.57, box.w * 0.73), n, Math.max(pitch * 0.5, 3.4 / window.devicePixelRatio));
    words.forEach((word, i) => { shapes[word] = big.dots[i].map(([x, y, s, o]): Dot => [cx + x, cy + y, (s * big.pitch) / pitch, o]); });
    for (const name in shapes) {
      const v = shapes[name], m = v.length;
      for (let i = m; i < n; i++) v.push(v[Math.floor(((i - m + 0.5) * m) / (n - m))]); // spare dots sit exactly under another one
      shapes[name] = flowOrder(v);
    }
    swarm = new Swarm(n);
    out = new Float32Array(n * 4);
    feel.reach = Math.max(52, box.w * 0.085);
    feel.push = feel.reach * 250;
    place(now);
    for (let i = 0; i < n; i++) swarm.grow[i] = ready ? 1 : (-Math.hypot(swarm.x[i] - w / 2, swarm.y[i] - h / 2) / Math.hypot(w, h)) * 0.7;
  }
  /** Puts every dot straight into a shape, without moving. */
  function place(name: string) {
    shapes[name].forEach(([x, y, s, o], i) => {
      swarm.x[i] = swarm.hx[i] = swarm.nx[i] = x;
      swarm.y[i] = swarm.hy[i] = swarm.ny[i] = y;
      swarm.size[i] = swarm.nsize[i] = s;
      swarm.hot[i] = swarm.nhot[i] = o;
    });
  }
  /** Sends every dot to its place in another shape: the left side leaves first, and the orange dot lands last, like a full stop. */
  function go(name: string) {
    if (name === now) return;
    now = name;
    onShow(name);
    if (!ready) return;
    if (calm.matches) { place(name); draw(); return; }
    shapes[name].forEach(([x, y, s, o], i) => {
      swarm.nx[i] = x; swarm.ny[i] = y; swarm.nsize[i] = s; swarm.nhot[i] = o;
      swarm.wait[i] = 0.001 + (swarm.x[i] / (box.x * 2 + box.w)) * 0.16 + Math.random() * 0.07 + o * 0.32;
    });
  }
  function draw() {
    for (let i = 0; i < swarm.n; i++) {
      const g = 1 - Math.min(1, Math.max(0, swarm.grow[i]));
      out[i * 4] = swarm.x[i];
      out[i * 4 + 1] = swarm.y[i];
      out[i * 4 + 2] = radius * swarm.size[i] * 0.9 * (1 - g * g * g);
      out[i * 4 + 3] = swarm.hot[i];
    }
    painter.draw(out, swarm.n);
  }
  function loop(time: number) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.25, (time - last) / 1000 || 0);
    last = time;
    t += dt;
    const follow = 1 - Math.exp(-dt * 22);
    p.x += (p.tx - p.x) * follow;
    p.y += (p.ty - p.y) * follow;
    p.power += ((p.on ? 1 : 0) - p.power) * (1 - Math.exp(-dt * 7));
    while (plan.length && t > plan[0][0]) go(plan.shift()![1]);
    const { grow, n } = swarm;
    for (let i = 0; i < n; i++) if (grow[i] < 1) grow[i] = Math.min(1, grow[i] + dt * (grow[i] < 0 ? 1 : 2.6));
    swarm.move(dt, t, feel, p);
    draw();
  }
  function start() {
    cancelAnimationFrame(raf);
    if (!ready || gone) return;
    if (calm.matches) { plan = []; go(now === "field" ? "logo" : now); swarm.grow.fill(1); draw(); return; }
    if (!paused) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  const point = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect(), scale = r.width / stage.offsetWidth;
    p.tx = (e.clientX - r.left) / scale;
    p.ty = (e.clientY - r.top) / scale;
    if (!p.on && p.power < 0.05) { p.x = p.tx; p.y = p.ty; }
    p.on = true;
  };
  const press = (e: PointerEvent) => {
    point(e);
    if (!(e.target as Element).closest("a, button")) swarm.rings.push({ x: p.tx, y: p.ty, at: 0, speed: box.w * 0.75, far: box.w, wide: box.w * 0.05, force: box.w * 4 });
  };
  const off = () => { p.on = false; };
  const lift = (e: PointerEvent) => { if (e.pointerType !== "mouse") off(); };
  stage.addEventListener("pointermove", point, { passive: true });
  stage.addEventListener("pointerdown", press, { passive: true });
  stage.addEventListener("pointerleave", off);
  stage.addEventListener("pointercancel", off);
  stage.addEventListener("pointerup", lift);
  calm.addEventListener("change", start);

  const sizes = new ResizeObserver(([e]) => {
    const { width: w, height: h } = e.contentRect, real = e.devicePixelContentBoxSize?.[0];
    if (!w || !h) return;
    const exact = (n: number | undefined, css: number) => { const v = css * window.devicePixelRatio; return n && Math.abs(n - v) < 2 ? n : Math.round(v); };
    const fit = () => {
      if (gone) return;
      painter.size(w, h, exact(real?.inlineSize, w), exact(real?.blockSize, h));
      build(w, h);
      ready = true;
      if (paused) draw();
      start();
    };
    window.clearTimeout(timer);
    if (ready) timer = window.setTimeout(fit, 120);
    else fit();
  });
  // Waits for the site's own font, so the words are never made of dots from another one.
  const late = new Promise((r) => window.setTimeout(r, 1500));
  Promise.race([document.fonts.load(`700 100px ${family}`, words.join("")), late]).catch(() => {}).then(() => {
    if (gone) return;
    try { sizes.observe(canvas, { box: "device-pixel-content-box" }); } catch { sizes.observe(canvas); }
  });

  return {
    hold(name) { plan = []; window.clearTimeout(back); go(name); },
    release(ms) { if (plan.length) return; window.clearTimeout(back); back = window.setTimeout(() => go("logo"), ms); },
    setPaused(v) { if (v === paused) return; paused = v; if (v) cancelAnimationFrame(raf); else start(); },
    destroy() {
      gone = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.clearTimeout(back);
      sizes.disconnect();
      calm.removeEventListener("change", start);
      stage.removeEventListener("pointermove", point);
      stage.removeEventListener("pointerdown", press);
      stage.removeEventListener("pointerleave", off);
      stage.removeEventListener("pointercancel", off);
      stage.removeEventListener("pointerup", lift);
    },
  };
}
