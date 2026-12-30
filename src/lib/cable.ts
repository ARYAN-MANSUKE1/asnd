// Draws the cable of the "how it works" scene as one ribbon, in a single draw call: thousands of small strokes made the picture stutter.
// The ribbon carries a page-coloured rim, so where a later stretch crosses an earlier one it reads as passing over it.
const VERT = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec3 view; uniform float reach;
out float d; out float v; out float hot; out float at;
void main(){ d = b.x * reach; v = b.y; hot = b.z; at = b.w; vec2 p = a.xy + a.zw * d; gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in float d; in float v; in float hot; in float at;
uniform vec3 view; uniform float half_, rim, end, shift, space; out vec4 o;
const vec3 NAVY = vec3(.0745, .098, .2118), CREME = vec3(1., .9882, .9137), FLAME = vec3(1., .353, .212), COOL = vec3(.588, .639, .91), WARM = vec3(1., .886, .839);
void main(){
  float r = length(vec2(max(0., max(half_ - v, v - end + half_)), d));
  float body = clamp((half_ - r) * view.z + .5, 0., 1.), gap = rim > .1 ? clamp((half_ + rim - r) * view.z + .5, 0., 1.) : 0.;
  float g = abs(fract((at - shift) / space + .5) - .5) * space / 30.;
  float light = g < 1. ? pow(cos(g * 1.5708), 1.3) : 0., x = d / (half_ * .64);
  light *= .74 * max(0., 1. - x * x) * clamp((v - 20.) / 50., 0., 1.) * clamp((end - v) / 50., 0., 1.);
  vec3 c = mix(mix(NAVY, FLAME, hot), mix(COOL, WARM, hot), light);
  gap *= 1. - body;
  o = vec4(c * body + CREME * gap, body + gap);
}`;
const NAMES = ["view", "reach", "half_", "rim", "end", "shift", "space"] as const;
export type Look = { thick: number; rim: number; end: number; shift: number; space: number };

export class Cable {
  private gl: WebGL2RenderingContext;
  private at = {} as Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  private data = new Float32Array(0);
  private w = 1; private h = 1; private dpr = 1;
  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;
    this.setup();
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => this.setup());
  }
  private setup() {
    const { gl } = this, program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "shader");
    gl.useProgram(program);
    for (const name of NAMES) this.at[name] = gl.getUniformLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  size(w: number, h: number, dpr: number) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  /** One entry per point: place, length so far, how hot (0 to 1), and the "clock" that spaces the light. */
  draw(xs: Float32Array, ys: Float32Array, len: Float32Array, hot: Float32Array, clock: Float32Array, { thick, rim, end, shift, space }: Look) {
    const { gl, at } = this, n = xs.length;
    if (this.data.length !== n * 16) this.data = new Float32Array(n * 16);
    for (let i = 0, o = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = xs[b] - xs[a], dy = ys[b] - ys[a], l = Math.hypot(dx, dy) || 1;
      for (const side of [-1, 1]) {
        this.data.set([xs[i], ys[i], -dy / l, dx / l, side, len[i], hot[i], clock[i]], o);
        o += 8;
      }
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(at.view, this.w, this.h, this.dpr);
    gl.uniform1f(at.reach, thick / 2 + rim + 1);
    gl.uniform1f(at.half_, thick / 2);
    gl.uniform1f(at.rim, rim);
    gl.uniform1f(at.end, end);
    gl.uniform1f(at.shift, shift);
    gl.uniform1f(at.space, space);
    gl.bufferData(gl.ARRAY_BUFFER, this.data, gl.DYNAMIC_DRAW);
    let count = 2;
    while (count < n && len[count - 1] < end) count++;
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, count * 2);
  }
}
