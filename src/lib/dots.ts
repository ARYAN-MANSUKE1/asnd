// Dots: turns shapes into dots, moves the dots on springs and draws them with WebGL2 at the screen's exact pixels.
// Used by the landing screen (src/lib/dot-field.ts). The same code, without types, runs the test pages in AI-BASE/asnd-landing.

/** x, y, size (0 to 1), orange (0 or 1) */
export type Dot = [number, number, number, number];
type Cover = (x0: number, y0: number, x1: number, y1: number) => number;

/** The logo's own drawing area (the viewBox in components/site/logo.tsx) and the width of its upright strokes. */
export const BOX = { x: 25.6, y: 28.4, w: 1612.8, h: 471.5 };
const STROKE = 122.25;
// Each letter gets its own rows and columns that start and end on its straight edges, so every stroke is a whole number of dots wide.
const LETTERS = [
  { xs: [25.6, 278.8, 401.1], ys: [142.7, 495.6] },
  { xs: [411.3, 782.3], ys: [133.9, 493.8] },
  { xs: [792.9, 915.1, 1031.6, 1153.6], ys: [142.7, 495.6] },
  { xs: [1165.6, 1418.6, 1540.8], ys: [28.4, 142.7, 495.6] },
];

/** Draws something out of sight and returns a function that says how much of any rectangle it covers. */
function mask(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): Cover {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  draw(g);
  const a = g.getImageData(0, 0, w, h).data;
  const sum = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    for (let x = 0, row = 0; x < w; x++) {
      row += a[(y * w + x) * 4 + 3] / 255;
      sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row;
    }
  }
  const whole = (v: number, most: number) => Math.max(0, Math.min(most, Math.round(v)));
  const at = (y: number, x: number) => sum[y * (w + 1) + x];
  return (x0, y0, x1, y1) => {
    const l = whole(x0, w), r = whole(x1, w), t = whole(y0, h), b = whole(y1, h);
    return (at(b, r) - at(t, r) - at(b, l) + at(t, l)) / Math.max(1, (x1 - x0) * (y1 - y0));
  };
}

const sizeOf = (cover: number) => Math.min(1, Math.sqrt(cover * 1.03)); // a dot on the edge is smaller, so curves stay smooth
const steps = (edges: number[], pitch: number) =>
  edges.slice(1).flatMap((b, i) => {
    const a = edges[i], n = Math.max(1, Math.round((b - a) / pitch));
    return Array.from({ length: n }, (_, j) => [a + ((b - a) * j) / n, a + ((b - a) * (j + 1)) / n]);
  });

/** The logo as dots, in the logo's own units. `across` = dots across one upright stroke. */
export function logoDots(svg: SVGSVGElement, across: number) {
  const pitch = STROKE / across;
  const dots: Dot[] = [];
  const put = (cover: Cover, xs: number[], ys: number[], hot: number) => {
    for (const [t, b] of steps(ys, pitch)) {
      for (const [l, r] of steps(xs, pitch)) {
        const c = cover(l, t, r, b);
        if (c > 0.14) dots.push([(l + r) / 2, (t + b) / 2, sizeOf(c), hot]);
      }
    }
  };
  svg.querySelectorAll("path").forEach((p, i) => {
    put(mask(1660, 520, (g) => g.fill(new Path2D(p.getAttribute("d")!), "evenodd")), LETTERS[i].xs, LETTERS[i].ys, 0);
  });
  const e = svg.querySelector("ellipse")!;
  const [cx, cy, rx, ry] = ["cx", "cy", "rx", "ry"].map((k) => Number(e.getAttribute(k)));
  put(mask(1660, 520, (g) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); }), [cx - rx, cx + rx], [cy - ry, cy + ry], 1);
  return { dots, pitch };
}

/**
 * Words as dots, all in one letter size, so the longest is `wide` pixels wide. Centred on 0,0: across by the word itself, up and down by
 * its capital letter, so the words share one baseline. As fine as `max` dots per word allow, but never closer than `least` pixels.
 */
export function wordDots(words: string[], font: (px: number) => string, wide: number, max: number, least: number) {
  const g = document.createElement("canvas").getContext("2d")!;
  const size = (word: string) => {
    const m = g.measureText(word);
    return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent };
  };
  g.font = font(100);
  const px = (wide / Math.max(...words.map((w) => size(w).w))) * 100;
  g.font = font(px);
  const cap = size("D").up;
  const grid = (word: string, pitch: number) => {
    const m = size(word), fine = 6 / pitch; // 6 x 6 samples per dot
    const nx = Math.ceil(m.w / pitch), above = Math.ceil((m.up - cap) / pitch), ny = above + Math.ceil((cap + m.down) / pitch);
    const inset = (nx * pitch - m.w) / 2, base = above * pitch + cap;
    const cover = mask(nx * 6, ny * 6, (c) => { c.scale(fine, fine); c.font = font(px); c.fillText(word, m.l + inset, base); });
    const dots: Dot[] = [];
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const c = cover(x * 6, y * 6, x * 6 + 6, y * 6 + 6);
        if (c > 0.16) dots.push([(x + 0.5 - nx / 2) * pitch, (y + 0.5) * pitch - base + cap / 2, sizeOf(c), 0]);
      }
    }
    return dots;
  };
  for (let pitch = least; ; pitch *= 1.025) {
    const dots = words.map((w) => grid(w, pitch));
    if (dots.every((d) => d.length <= max)) return { pitch, dots };
  }
}

/** Orders points so that point i of one shape and point i of another lie in the same part of the picture: the dots flow instead of crossing. */
export function flowOrder(points: Dot[]): Dot[] {
  const go = (a: Dot[], level: number): Dot[] => {
    if (a.length < 2) return a;
    const k = [0, 0, 1][level % 3];
    a.sort((p, q) => p[k] - q[k]);
    const m = a.length >> 1;
    return [...go(a.slice(0, m), level + 1), ...go(a.slice(m), level + 1)];
  };
  return go(points.slice(), 0);
}

export type Pointer = { x: number; y: number; tx: number; ty: number; power: number; on: boolean };
export type Feel = { stiff: number; damp: number; reach: number; push: number; sway: number };
type Ring = { x: number; y: number; at: number; speed: number; far: number; wide: number; force: number };

export class Swarm {
  x; y; vx; vy; hx; hy; nx; ny; size; nsize; hot; nhot; wait; grow;
  rings: Ring[] = [];
  private sx; private sy;
  constructor(readonly n: number) {
    const a = () => new Float32Array(n);
    this.x = a(); this.y = a(); this.vx = a(); this.vy = a();
    this.hx = a(); this.hy = a(); this.nx = a(); this.ny = a(); // home now, home next
    this.size = a(); this.nsize = a(); this.hot = a(); this.nhot = a(); this.wait = a(); this.grow = a();
    this.sx = a(); this.sy = a();
  }
  move(dt: number, t: number, feel: Feel, p: Pointer) {
    const { hx, hy, sx, sy, n } = this, d = Math.min(dt, 0.05);
    for (let i = 0; i < n; i++) {
      sx[i] = feel.sway * Math.sin(hy[i] * 0.009 + t * 0.8);
      sy[i] = feel.sway * Math.sin(hx[i] * 0.007 + t * 0.62);
    }
    const parts = Math.max(1, Math.ceil(d * 125));
    for (let i = 0; i < parts; i++) this.step(d / parts, feel, p);
  }
  private step(dt: number, { stiff, damp, reach, push }: Feel, p: Pointer) {
    const { n, x, y, vx, vy, hx, hy, nx, ny, size, nsize, hot, nhot, wait, sx, sy } = this;
    const k = stiff * stiff, c = 2 * damp * stiff, r2 = reach * reach, power = push * p.power, ease = 1 - Math.exp(-dt * 9);
    this.rings = this.rings.filter((r) => (r.at += dt * r.speed) < r.far);
    for (let i = 0; i < n; i++) {
      if (wait[i] > 0 && (wait[i] -= dt) <= 0) { hx[i] = nx[i]; hy[i] = ny[i]; }
      if (wait[i] <= 0) { size[i] += (nsize[i] - size[i]) * ease; hot[i] += (nhot[i] - hot[i]) * ease; }
      let ax = k * (hx[i] + sx[i] - x[i]) - c * vx[i], ay = k * (hy[i] + sy[i] - y[i]) - c * vy[i];
      if (power > 1) {
        const dx = x[i] - p.x, dy = y[i] - p.y, d2 = dx * dx + dy * dy;
        if (d2 < r2) { const d = Math.sqrt(d2) + 0.01, f = ((1 - d / reach) ** 2 * power) / d; ax += dx * f; ay += dy * f; }
      }
      for (const r of this.rings) {
        const dx = x[i] - r.x, dy = y[i] - r.y, d = Math.sqrt(dx * dx + dy * dy) + 0.01, b = 1 - Math.abs(d - r.at) / r.wide;
        if (b > 0) { const f = (b * r.force * (1 - r.at / r.far)) / d; ax += dx * f; ay += dy * f; }
      }
      vx[i] += ax * dt; vy[i] += ay * dt;
      x[i] += vx[i] * dt; y[i] += vy[i] * dt;
    }
  }
}

const VERT = `#version 300 es
layout(location=0) in vec4 a; uniform vec3 v; out float r; out float w;
void main(){ r = a.z * v.z; w = a.w; gl_Position = vec4(a.x / v.x * 2. - 1., 1. - a.y / v.y * 2., 0., 1.); gl_PointSize = r * 2. + 2.; }`;
// the given colour (creme on navy, navy on creme) and orange #ff5a36; the edge of every dot is smoothed over one real pixel
const FRAG = `#version 300 es
precision highp float; in float r; in float w; uniform vec3 c; out vec4 o;
void main(){ float d = length(gl_PointCoord - .5) * (r * 2. + 2.); float a = clamp(r - d + .5, 0., 1.); o = vec4(mix(c, vec3(1., .353, .212), w), 1.) * a; }`;

export class Painter {
  private gl: WebGL2RenderingContext;
  private view: WebGLUniformLocation | null;
  private w = 1; private h = 1; private dpr = 1;
  constructor(private canvas: HTMLCanvasElement, ink = [255, 252, 233]) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "shader");
    gl.useProgram(program);
    this.view = gl.getUniformLocation(program, "v");
    gl.uniform3f(gl.getUniformLocation(program, "c"), ink[0] / 255, ink[1] / 255, ink[2] / 255);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  size(w: number, h: number, pw: number, ph: number) {
    this.w = w; this.h = h; this.dpr = pw / w;
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
    this.gl.viewport(0, 0, pw, ph);
  }
  draw(data: Float32Array, n: number) {
    const { gl } = this;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(this.view, this.w, this.h, this.dpr);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW, 0, n * 4);
    gl.drawArrays(gl.POINTS, 0, n);
  }
}
