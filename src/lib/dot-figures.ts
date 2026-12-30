// Small dot pictures that turn into one another (next to "What you walk away with"). Same dots and springs as the landing screen.
import { flowOrder, Painter, Swarm, type Dot, type Feel, type Pointer } from "@/lib/dots";

export type Figures = { show(index: number): void; setPaused(paused: boolean): void; destroy(): void };
type G = CanvasRenderingContext2D;
const INK = "255 255 255", FLAME = "255 90 54"; // only used to tell the two apart; the dots themselves are navy and orange

// Every picture is drawn in a 100 x 100 square. Thinner paint gives smaller dots, so the balls look lit from the top left.
function ball(g: G, x: number, y: number, r: number, colour = INK) {
  const s = g.createRadialGradient(x - r * 0.36, y - r * 0.4, 0, x, y, r);
  s.addColorStop(0, `rgb(${colour} / .14)`);
  s.addColorStop(0.5, `rgb(${colour} / .58)`);
  s.addColorStop(1, `rgb(${colour})`);
  g.fillStyle = s;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}
function block(g: G, x: number, y: number, w: number, h: number, to: [number, number], colour = INK, low = 0.2) {
  const s = g.createLinearGradient(x, y, x + to[0], y + to[1]);
  s.addColorStop(0, `rgb(${colour})`);
  s.addColorStop(1, `rgb(${colour} / ${low})`);
  g.fillStyle = s;
  g.beginPath();
  g.roundRect(x, y, w, h, 3);
  g.fill();
}
const PICTURES: ((g: G) => void)[] = [
  (g) => { // workflow map: a winding thread with steps on it
    g.strokeStyle = `rgb(${INK} / .4)`;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(16, 20);
    g.bezierCurveTo(40, -6, 70, 0, 82, 26);
    g.bezierCurveTo(94, 56, 40, 40, 20, 56);
    g.bezierCurveTo(-4, 78, 40, 104, 80, 82);
    g.stroke();
    ball(g, 16, 20, 12); ball(g, 82, 26, 14); ball(g, 20, 58, 13); ball(g, 82, 81, 15, FLAME);
  },
  (g) => { // bottleneck: a wide flow squeezed through one narrow place
    for (const [y, to, a, b] of [[4, 47, 1, 0.45], [96, 53, 0.3, 0.12]]) {
      const s = g.createLinearGradient(0, y, 0, to);
      s.addColorStop(0, `rgb(${INK} / ${a})`);
      s.addColorStop(1, `rgb(${INK} / ${b})`);
      g.fillStyle = s;
      g.beginPath();
      g.moveTo(8, y); g.lineTo(92, y); g.quadraticCurveTo(88, (y + to) / 2, 55, to); g.lineTo(45, to); g.quadraticCurveTo(12, (y + to) / 2, 8, y);
      g.fill();
    }
    ball(g, 50, 50, 11, FLAME);
  },
  (g) => [94, 68, 46, 28].forEach((w, i) => block(g, 3, 8 + i * 23, w, 15, [w, 0], i ? INK : FLAME, 0.25)), // priorities: a ranked list
  (g) => { // new workflow: the same steps on one straight line
    g.fillStyle = `rgb(${INK} / .4)`;
    g.fillRect(0, 48.7, 100, 2.6);
    ball(g, 16, 50, 14); ball(g, 50, 50, 14); ball(g, 84, 50, 14, FLAME);
  },
  (g) => { // roadmap: steps upwards
    [18, 36, 54, 72].forEach((h, i) => block(g, 3 + i * 24, 98 - h, 21, h, [0, h], INK, 0.12));
    ball(g, 85.5, 13, 10, FLAME);
  },
  (g) => { // build plan: the last block goes in
    block(g, 6, 54, 41, 41, [41, 41]); block(g, 52, 54, 41, 41, [41, 41]); block(g, 6, 8, 41, 41, [41, 41]);
    g.save();
    g.translate(76, 25);
    g.rotate(0.2);
    block(g, -20.5, -20.5, 41, 41, [41, 41], FLAME, 0.3);
    g.restore();
  },
];

function sample(draw: (g: G) => void, cells: number): Dot[] {
  const c = document.createElement("canvas"), each = 6;
  c.width = c.height = cells * each;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.scale(c.width / 100, c.width / 100);
  draw(g);
  const data = g.getImageData(0, 0, c.width, c.width).data, dots: Dot[] = [];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      let a = 0, hot = 0;
      for (let v = 0; v < each; v++) for (let u = 0; u < each; u++) {
        const i = ((y * each + v) * c.width + x * each + u) * 4;
        a += data[i + 3];
        if (data[i + 2] < 150) hot += data[i + 3];
      }
      const cover = a / (255 * each * each);
      if (cover > 0.05) dots.push([(x + 0.5) / cells, (y + 0.5) / cells, Math.min(1, Math.sqrt(cover * 1.03)), hot > a / 2 ? 1 : 0]);
    }
  }
  return dots;
}

export function createFigures(canvas: HTMLCanvasElement): Figures {
  const painter = new Painter(canvas, [19, 25, 54]), calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const feel: Feel = { stiff: 9.5, damp: 0.74, reach: 70, push: 15000, sway: 1.2 };
  const p: Pointer = { x: -9999, y: -9999, tx: 0, ty: 0, power: 0, on: false };
  let swarm = new Swarm(0), out = new Float32Array(0), shapes: Dot[][] = [], side = 1, radius = 1, now = 0, t = 0, last = 0, raf = 0, paused = true, timer = 0;

  function build() {
    side = canvas.clientWidth;
    if (!side) return;
    const px = Math.round(side * window.devicePixelRatio), cells = Math.max(34, Math.min(62, Math.round(side / 7.2)));
    painter.size(side, side, px, px);
    radius = side / cells / 2;
    const raw = PICTURES.map((draw) => sample(draw, cells)), n = Math.max(...raw.map((d) => d.length));
    shapes = raw.map((d) => {
      const m = d.length;
      return flowOrder([...d, ...Array.from({ length: n - m }, (_, i) => d[Math.floor(((i + 0.5) * m) / (n - m))])]);
    });
    swarm = new Swarm(n);
    out = new Float32Array(n * 4);
    place();
    draw();
  }
  function place() {
    shapes[now]?.forEach(([x, y, s, o], i) => {
      swarm.x[i] = swarm.hx[i] = swarm.nx[i] = x * side;
      swarm.y[i] = swarm.hy[i] = swarm.ny[i] = y * side;
      swarm.size[i] = swarm.nsize[i] = s;
      swarm.hot[i] = swarm.nhot[i] = o;
    });
  }
  function draw() {
    for (let i = 0; i < swarm.n; i++) {
      out[i * 4] = swarm.x[i];
      out[i * 4 + 1] = swarm.y[i];
      out[i * 4 + 2] = radius * swarm.size[i] * 0.88;
      out[i * 4 + 3] = swarm.hot[i];
    }
    painter.draw(out, swarm.n);
  }
  function loop(time: number) {
    const dt = Math.min(0.05, Math.max(0, time - last) / 1000);
    last = time;
    t += dt;
    const follow = 1 - Math.exp(-dt * 22);
    p.x += (p.tx - p.x) * follow;
    p.y += (p.ty - p.y) * follow;
    p.power += ((p.on ? 1 : 0) - p.power) * (1 - Math.exp(-dt * 7));
    swarm.move(dt, t, feel, p);
    draw();
    raf = requestAnimationFrame(loop);
  }
  const point = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    p.tx = e.clientX - r.left;
    p.ty = e.clientY - r.top;
    if (!p.on && p.power < 0.05) { p.x = p.tx; p.y = p.ty; }
    p.on = e.pointerType === "mouse";
  };
  const off = () => { p.on = false; };
  canvas.addEventListener("pointermove", point, { passive: true });
  canvas.addEventListener("pointerleave", off);
  const sizes = new ResizeObserver(() => { window.clearTimeout(timer); timer = window.setTimeout(build, shapes.length ? 120 : 0); });
  sizes.observe(canvas);
  return {
    show(index) {
      if (index === now) return;
      now = index;
      if (calm.matches || !shapes.length) { place(); draw(); return; }
      shapes[now].forEach(([x, y, s, o], i) => {
        swarm.nx[i] = x * side; swarm.ny[i] = y * side; swarm.nsize[i] = s; swarm.nhot[i] = o;
        swarm.wait[i] = 0.001 + (swarm.x[i] / side) * 0.14 + Math.random() * 0.06;
      });
    },
    setPaused(v) {
      if (v === paused) return;
      paused = v;
      cancelAnimationFrame(raf);
      if (!v && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(loop); }
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      sizes.disconnect();
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerleave", off);
    },
  };
}
