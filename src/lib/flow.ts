// The scrolling "how it works" scene: one cable runs through every step of a business and the work travels through it as soft glints of light.
// Map: the thread is drawn, tangled. Pinpoint: the work jams in front of the costly steps. Streamline: the thread is pulled straight.
// The place in the story comes only from the scroll position, so scrolling back up plays it backwards.
import { Cable } from "@/lib/cable";

export type Flow = { destroy(): void; goTo(step: number): void };
type Options = {
  section: HTMLElement; // the tall section; the stage inside it stays pinned
  stage: HTMLElement;
  area: HTMLElement; // the part of the stage the tangle fills
  cable: HTMLCanvasElement; // the cable itself
  canvas: HTMLCanvasElement; // the warm light and the orange dot, over the cable
  nodes: HTMLElement[]; // one per step, in the order of the business
  bar: HTMLElement; // thin progress line
  onStep(step: number): void;
};
type Knot = [x: number, y: number, node?: number];

// Tangled positions, in thousandths of the area. A third number means a step (a pearl) sits there.
const WIDE: Knot[] = [
  [60, 190, 0], [215, 40], [420, 120, 1], [548, 335], [470, 585], [300, 580], [268, 360], [480, 240], [715, 52], [880, 170, 2], [905, 420],
  [700, 480], [440, 400], [180, 420, 3], [45, 640], [150, 880], [400, 850], [585, 690], [640, 450], [738, 285], [850, 545, 4], [770, 800],
  [560, 960, 5], [360, 760], [420, 560], [640, 650], [930, 820, 6], [1130, 700],
];
const TALL: Knot[] = [
  [130, 30, 0], [420, -20], [700, 55, 1], [880, 180], [640, 262], [340, 192], [110, 222], [190, 335, 2], [520, 382], [830, 330], [945, 420],
  [720, 508, 3], [400, 452], [95, 485], [70, 595], [280, 680, 4], [560, 712], [870, 690], [960, 765], [790, 848, 5], [400, 805], [120, 850],
  [190, 985, 6],
];
// Where each name sits next to its pearl while the thread is tangled, so no thread runs through it:
// [share of its own width to the left, x, y, how far it moves up to make room for its note].
const WIDE_NAMES = [[0.5, 0, 24, 0], [0, 25, -32, 0], [0, 26, -11, 0], [0.5, -26, -46, 30], [0, 27, -11, 0], [0.5, 0, 24, 0], [0.5, 0, 24, 0]];
const TALL_NAMES = [[0.5, 0, 17, 0], [1, 6, 18, 0], [0, 16, -32, 0], [0.5, 0, 18, 0], [0.5, 0, 17, 0], [0.5, 0, 17, 0], [0, 20, -11, 14]];
const SLOT = [0, 0.5, 1, 2, 3, 4, 5]; // places on the straight thread; the second step is no longer needed there
const LAST = 5, COSTLY = [1, 3, 6], PER = 28; // PER: points drawn between two knots
const STEP_AT = [0, 1.02, 2.55], LENGTH = 3; // in screens of scrolling

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const glide = (v: number) => { const t = clamp(v); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const NAVY = "#131936", CREME = "#fffce9", FLAME = "#ff5a36";
/** Writes a style only when it changed, so parts that stand still cost nothing. */
const put = (el: HTMLElement, name: "transform" | "opacity", value: string) => { if (el.dataset[name] !== value) { el.dataset[name] = value; el.style[name] = value; } };

export function createFlow({ section, stage, area, cable, canvas, nodes, bar, onStep }: Options): Flow {
  const ctx = canvas.getContext("2d")!;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const parts = nodes.map((el) => ({ el, pearl: el.querySelector<HTMLElement>(".flow__pearl")!, hot: el.querySelector<HTMLElement>(".flow__hot")!, text: el.querySelector<HTMLElement>(".flow__label")!, note: el.querySelector<HTMLElement>(".flow__note") }));
  let from: Knot[] = [], to: [number, number][] = [], at: number[] = [];
  let xs = new Float32Array(0), ys = new Float32Array(0), len = new Float32Array(0), hot = new Float32Array(0), clock = new Float32Array(0);
  let names = WIDE_NAMES, straight = [0.5, 0, 28, 0];
  let box = { x: 0, y: 0, w: 0, h: 0 }, tall = false, room = 0, spare = 0;
  let w = 0, h = 0, dpr = 1, q = NaN, shift = 0, runner = 0, last = 0, raf = 0, step = -1, seen = false;

  const glow = document.createElement("canvas");
  glow.width = glow.height = 256;
  const g = glow.getContext("2d")!, light = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 10; i++) light.addColorStop(i / 10, `rgb(255 90 54 / ${(0.42 * (1 - i / 10) ** 2.4).toFixed(3)})`);
  g.fillStyle = light;
  g.fillRect(0, 0, 256, 256);
  let ribbon: Cable | null = null;
  try { ribbon = new Cable(cable); } catch { /* no WebGL2: the plain lines in paint() */ }

  function measure() {
    const view = window.innerHeight;
    if (stage.clientWidth !== w) stage.style.height = "";
    if (view > stage.clientHeight + 1) stage.style.height = `${view}px`; // the thread never stops short of the edge of the screen
    w = stage.clientWidth;
    h = stage.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ribbon?.size(w, h, dpr);
    const a = area.getBoundingClientRect(), s = stage.getBoundingClientRect();
    tall = window.matchMedia("(max-width: 820px)").matches; // the same width as in home.css
    box = { x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height };
    spare = tall ? Math.max(0, Math.min(view, h) - area.parentElement!.clientHeight) : 0; // what the browser bars leave free once they are hidden
    if (Number.isNaN(q)) room = spare;
    names = tall ? TALL_NAMES : WIDE_NAMES;
    stage.style.setProperty("--slot", `${((box.w * 0.88) / LAST).toFixed(1)}px`); // room for the text under each step on the straight thread
    straight = tall ? [0, 22, -11, 0] : [0.5, 0, 28, 0];
    parts.forEach(({ note }, k) => { if (note) { note.style.left = `${names[k][0] * 100}%`; note.style.transform = `translateX(${-names[k][0] * 100}%)`; } });
    lay();
  }

  /** Places the thread in its box, which grows by `room` while the browser bars of a phone slide away. */
  function lay() {
    const knots = tall ? TALL : WIDE, high = box.h + room;
    from = knots.map(([x, y, n]) => [box.x + (x / 1000) * box.w, box.y + (y / 1000) * high, n]);
    at = [];
    knots.forEach((k, i) => { if (k[2] !== undefined) at[k[2]] = i; });
    const line = (slot: number): [number, number] => tall ? [box.x + box.w * 0.13, box.y + high * mix(0.03, 0.93, slot / LAST)] : [box.x + box.w * mix(0.05, 0.93, slot / LAST), box.y + box.h * 0.57];
    to = knots.map((_, i) => {
      const b = at.findIndex((k) => k >= i);
      if (b === 0) return line(0);
      if (b > 0) return line(mix(SLOT[b - 1], SLOT[b], (i - at[b - 1]) / (at[b] - at[b - 1])));
      const [x, y] = line(LAST), t = (i - at[at.length - 1]) / (knots.length - 1 - at[at.length - 1]);
      return tall ? [x, mix(y, h + 30, t)] : [mix(x, w + 30, t), y];
    });
    const n = (knots.length - 1) * PER + 1;
    if (xs.length === n) return;
    xs = new Float32Array(n);
    ys = new Float32Array(n);
    len = new Float32Array(n);
    hot = new Float32Array(n);
    clock = new Float32Array(n);
  }

  /** The smooth thread through all knots, `pull` of the way from tangled (0) to straight (1). It tightens from its start to its end. */
  function weave(pull: number) {
    const m = from.length, px: number[] = [], py: number[] = [];
    for (let i = 0; i < m; i++) {
      const t = glide(pull * 1.4 - 0.4 * (i / (m - 1)));
      px.push(mix(from[i][0], to[i][0], t));
      py.push(mix(from[i][1], to[i][1], t));
    }
    let o = 0;
    for (let i = 0; i < m - 1; i++) {
      const a = Math.max(0, i - 1), b = i + 1, c = Math.min(m - 1, i + 2);
      for (let k = 0; k < PER; k++, o++) {
        const t = k / PER, t2 = t * t, t3 = t2 * t;
        const A = -0.5 * t3 + t2 - 0.5 * t, B = 1.5 * t3 - 2.5 * t2 + 1, C = -1.5 * t3 + 2 * t2 + 0.5 * t, D = 0.5 * t3 - 0.5 * t2;
        xs[o] = px[a] * A + px[i] * B + px[b] * C + px[c] * D;
        ys[o] = py[a] * A + py[i] * B + py[b] * C + py[c] * D;
      }
    }
    xs[o] = px[m - 1];
    ys[o] = py[m - 1];
    for (let i = 1; i <= o; i++) len[i] = len[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
    return len[o];
  }

  function paint(dt: number) {
    if (Math.abs(spare - room) > 0.1) { room = calm.matches ? spare : room + (spare - room) * (1 - Math.exp(-dt * 6)); lay(); }
    const drawn = smooth((q + 0.5) / 1.1), heat = smooth((q - 0.72) / 0.3) * (1 - smooth((q - 1.5) / 0.25)), pull = clamp((q - 1.5) / 0.75), tidy = glide(pull);
    const total = weave(pull), end = drawn * total, n = xs.length;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // How jammed the work is at a place on the thread: it piles up in front of the costly steps and clears behind them.
    const stops = COSTLY.map((c) => len[at[c] * PER]);
    const jam = (v: number) => { let j = 0; for (const s of stops) j += Math.exp(-(((s - v - 34) / (v > s ? 30 : 46)) ** 2)); return Math.min(1, j); };

    // The work: soft light inside the cable, evenly spaced in time, so where it slows down it bunches up.
    const space = 112, crowd = mix(0.8, 4.2, heat) * (1 - tidy), thick = w < 821 ? 3.6 : 4.6, rim = 4.5 * (1 - tidy);
    shift = (shift + dt * mix(46, 150, tidy)) % space;
    for (let i = 0, j = 0; i < n; i++) {
      const before = j;
      j = jam(len[i]);
      hot[i] = heat * j;
      clock[i] = i ? clock[i - 1] + (len[i] - len[i - 1]) * (1 + crowd * (before + j) / 2) : 0;
    }
    if (ribbon) ribbon.draw(xs, ys, len, hot, clock, { thick, rim, end, shift, space });
    else for (let i = 0; i < n - 1 && len[i] < end; i += 7) {
      ctx.beginPath();
      for (let k = Math.max(0, i - 1); k <= i + 7 && k < n && len[k] <= end; k++) ctx.lineTo(xs[k], ys[k]);
      for (const [width, ink] of [[thick + rim * 2, CREME], [thick, hot[i] > 0.4 ? FLAME : NAVY]] as const) {
        ctx.lineWidth = width;
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    }

    // The warm light lies over the thread, so the gaps at the crossings do not show in it.
    if (heat > 0.01) {
      ctx.globalAlpha = heat;
      for (const c of COSTLY) {
        const i = at[c] * PER, r = Math.min(190, w * 0.24) * (0.8 + 0.2 * heat);
        ctx.drawImage(glow, xs[i] - r, ys[i] - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
    }

    // The orange dot of the name: it draws the map, and later runs along the straight thread.
    runner = (runner + dt / 4.2) % 1;
    const lead = drawn < 1 ? end : tidy > 0.9 ? runner * total : -1;
    if (lead >= 0) {
      let i = 0;
      while (i < n - 2 && len[i + 1] < lead) i++;
      const t = clamp((lead - len[i]) / (len[i + 1] - len[i] || 1)), x = mix(xs[i], xs[i + 1], t), y = mix(ys[i], ys[i + 1], t);
      const size = drawn < 1 ? smooth(drawn * 14) * smooth((1 - drawn) * 14) : smooth((tidy - 0.9) * 10) * smooth(runner * 16) * smooth((1 - runner) * 16);
      ctx.drawImage(glow, x - 46 * size, y - 46 * size, 92 * size, 92 * size);
      ctx.fillStyle = FLAME;
      ctx.beginPath();
      ctx.arc(x, y, 6.5 * size, 0, 6.2832);
      ctx.fill();
    }

    parts.forEach((p, k) => {
      const i = at[k] * PER, near = drawn >= 1 ? 1 : at[k] === from.length - 1 ? smooth((drawn - 0.92) / 0.08) : clamp((end - len[i]) / 90 + (k === 0 ? 0.25 : 0)), pop = 1 - (1 - near) ** 3, gone = k === 1 ? smooth(pull * 2.2) : 0, warm = COSTLY.includes(k) ? heat * near : 0;
      put(p.el, "transform", `translate3d(${xs[i].toFixed(2)}px, ${ys[i].toFixed(2)}px, 0)`);
      put(p.pearl, "transform", `scale(${(pop * (1 - gone) * (1 + 0.22 * warm + 0.16 * tidy)).toFixed(3)})`);
      put(p.hot, "opacity", warm.toFixed(3));
      const side = glide(pull * 1.4 - 0.4 * (at[k] / (from.length - 1))), [ax, dx, dy, lift] = names[k].map((v, j) => mix(v, straight[j], side));
      put(p.text, "transform", `translate(calc(${(-ax * 100).toFixed(2)}% + ${dx.toFixed(2)}px), ${(dy - (h < 520 ? 0 : lift * warm)).toFixed(2)}px)`);
      put(p.text, "opacity", (smooth(near * 1.6 - 0.6) * (1 - smooth(gone * 2))).toFixed(3));
      if (p.note) put(p.note, "opacity", warm.toFixed(3));
    });
    stage.toggleAttribute("data-tidy", q > 2.17); // the thread is straight: home.css shows what changed
    bar.style.setProperty("--done", clamp(q / LENGTH).toFixed(4));
    const now = q < 0.8 ? 0 : q < 1.58 ? 1 : 2;
    if (now !== step) onStep((step = now));
  }

  const target = () => -section.getBoundingClientRect().top / (h || 1);
  function tick(time: number) {
    const dt = Math.min(0.05, Math.max(0, time - last) / 1000), goal = target();
    last = time;
    // The picture follows the scrollbar on a soft spring, so a mouse wheel's steps never show.
    q = Number.isNaN(q) || calm.matches || Math.abs(goal - q) > 3.2 ? goal : q + (goal - q) * (1 - Math.exp(-dt * 8.5));
    paint(calm.matches ? 0 : dt);
    raf = seen ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
  const size = new ResizeObserver(() => { measure(); wake(); });
  measure();
  ribbon?.draw(xs, ys, len, hot, clock, { thick: 1, rim: 0, end: 0, shift: 0, space: 1 }); // draws nothing, but gets the graphics chip ready before the visitor arrives
  watch.observe(section);
  size.observe(stage);
  size.observe(area);
  const resized = () => { measure(); wake(); };
  window.addEventListener("resize", resized); // also when the browser bars of a phone come and go
  return {
    destroy() { cancelAnimationFrame(raf); watch.disconnect(); size.disconnect(); window.removeEventListener("resize", resized); },
    goTo(s) { window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + STEP_AT[s] * h, behavior: calm.matches ? "auto" : "smooth" }); },
  };
}
