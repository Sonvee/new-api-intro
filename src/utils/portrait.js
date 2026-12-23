// WebGL portrait renderer: draws the wireframe build-up, the dissolve into the
// final render, the eye opening and the glitch transition in one shader pass.

const VERT = `
attribute vec2 aPos;
varying vec2 vPos;
void main() {
  vPos = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5); // origin top-left
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vPos;
uniform sampler2D uRender, uClosed, uWire, uWireLo, uRenderLo;
uniform vec2 uRes;
uniform vec4 uRect;        // image rect in canvas pixels (x, y, w, h), y from top
uniform vec4 uClosedRect;  // closed-eye crop inside the image (uv)
uniform float uTime, uDraw, uMat, uEye, uLinger, uFade, uGlitch, uHolo, uEdgeB;
uniform vec3 uWireCol;
uniform vec2 uEyeC, uEyeR, uFaceC;
uniform vec4 uLidA;        // eyelid: outer corner xy, inner corner xy
uniform vec4 uLidB;        // eyelid: closed arc, open arc, crease y, lash length
uniform float uLift;       // head lift 0..1 (+ breathing)

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

// Slight head lift: content in the head region rotates clockwise around a pivot below the
// frame and moves up. Returns where to sample for a given on-screen image uv.
vec2 headWarp(vec2 uv, float aspect) {
  float w = smoothstep(0.30, 0.80, uv.x) * smoothstep(1.02, 0.80, uv.y);
  vec2 piv = vec2(0.95, 1.35);
  float ang = 0.0165 * uLift;               // ~0.95 degrees
  float c = cos(ang), s = sin(ang);
  vec2 d = (uv - piv) * vec2(aspect, 1.0);
  vec2 r = vec2(c * d.x + s * d.y, -s * d.x + c * d.y) / vec2(aspect, 1.0) + piv;
  return mix(uv, r + vec2(0.0, 0.0135 * uLift), w);
}

float lidY(float x, float h) {
  float t = clamp((x - uLidA.x) / (uLidA.z - uLidA.x), 0.0, 1.0);
  return mix(uLidA.y, uLidA.w, t) - h * 4.0 * t * (1.0 - t);
}
vec3 closedAt(vec2 q) {
  return texture2D(uClosed, clamp((q - uClosedRect.xy) / uClosedRect.zw, 0.002, 0.998)).rgb;
}

void main() {
  vec2 px = vPos * uRes;

  // glitch: displaced horizontal slices
  float row = floor(px.y / (uRes.y / 46.0));
  float tick = floor(uTime * 22.0);
  float gsel = step(1.0 - 0.5 * uGlitch, hash(vec2(row, tick)));
  px.x += gsel * (hash(vec2(row * 3.1, tick + 7.0)) - 0.5) * uRes.x * 0.09 * uGlitch;

  vec2 uv = (px - uRect.xy) / uRect.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0); return; }
  float aspect = uRect.z / uRect.w;
  vec2 suv = headWarp(uv, aspect);          // sampling position (follows the head)
  vec2 nuv = suv * vec2(aspect, 1.0);

  vec3 col = texture2D(uRender, suv).rgb;
  if (uGlitch > 0.001) {
    float o = (0.003 + gsel * 0.012) * uGlitch;
    col.r = texture2D(uRender, suv + vec2(o, 0.0)).r;
    col.b = texture2D(uRender, suv - vec2(o, 0.0)).b;
  }

  // slow eye opening: the upper lid (with its lashes) slides up along an arc
  vec2 cuv = (suv - uClosedRect.xy) / uClosedRect.zw;
  if (uEye < 0.999 && cuv.x > 0.0 && cuv.x < 1.0 && cuv.y > 0.0 && cuv.y < 1.0) {
    float pe = uEye;
    vec3 cl = closedAt(suv);
    float yc = lidY(suv.x, uLidB.x);
    float yb = lidY(suv.x, mix(uLidB.x, uLidB.y, pe));
    float shift = yc - yb;
    // above the lid edge: lid skin, stretched from the crease down to the edge
    float sk = smoothstep(uLidB.z, yb, suv.y);
    vec3 lid = closedAt(vec2(suv.x, suv.y + shift * sk));
    // below the edge: the opening eye, a soft lid shadow, and the lashes travelling with the lid
    float dy = suv.y - yb;
    vec3 o = col * (1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.011, dy)) * smoothstep(0.0, 0.08, pe));
    vec3 lash = closedAt(vec2(suv.x, suv.y + shift));
    float ll = dot(lash, vec3(0.299, 0.587, 0.114));
    float la = (1.0 - smoothstep(0.0, uLidB.w, dy)) * (1.0 - smoothstep(0.16, 0.42, ll));
    o = mix(o, lash, la);
    vec3 below = mix(cl, o, smoothstep(0.0, 0.12, pe));
    vec3 eyeC = mix(lid, below, smoothstep(yb - 0.0016, yb + 0.0016, suv.y));
    float inX = smoothstep(uLidA.x - 0.025, uLidA.x + 0.01, suv.x) * smoothstep(uLidA.z + 0.025, uLidA.z - 0.01, suv.x);
    eyeC = mix(mix(cl, col, pe), eyeC, inX);
    eyeC = mix(eyeC, col, smoothstep(0.82, 1.0, pe));
    float em = 1.0 - smoothstep(0.62, 1.0, length((suv - uEyeC) / uEyeR));
    col = mix(col, eyeC, em);
  }

  float wire = texture2D(uWire, suv).r;
  float wlo = texture2D(uWireLo, suv).r;
  vec3 lo = texture2D(uRenderLo, suv).rgb;
  float body = smoothstep(0.035, 0.17, max(max(lo.r, lo.g), lo.b));

  // 1) wireframe draws itself in: starts at the face / crown, spreads to the lower left
  float n = fbm(nuv * 2.6 + 3.7);
  float field = n * 0.55 + (1.0 - suv.x) * 0.36 + suv.y * 0.16;
  float p = uDraw * 1.22 + 0.07;
  float drawn = smoothstep(field, field + 0.05, p);
  float front = exp(-pow((p - field) * 34.0, 2.0)) * step(0.0005, uDraw) * (1.0 - uMat);
  float flick = 0.85 + 0.15 * hash(floor(nuv * 90.0) + tick);
  float wl = pow(wire, 1.35);
  vec3 hot = mix(uWireCol, vec3(1.0), 0.7);
  vec3 core = mix(uWireCol, vec3(1.0), smoothstep(0.7, 1.0, wire) * 0.55);
  vec3 wireRGB = core * wl * drawn * 0.9 * flick
               + uWireCol * wlo * wlo * drawn * 0.5
               + hot * front * (wl * 1.6 + wlo * 0.25);

  // 2) the render dissolves in under the lines
  float mn = fbm(nuv * 3.4 + 11.0);
  float mfield = mn * 0.5 + (1.0 - suv.x) * 0.28 + suv.y * 0.22;
  float mp = uMat * 1.35 - 0.12;
  float m = smoothstep(mfield - 0.2, mfield + 0.02, mp);
  float mEdge = exp(-pow((mp - mfield) * 13.0, 2.0)) * step(0.0005, uMat) * step(uMat, 0.999);

  // lines fade once the render is in, lingering on the face for a moment
  float faceD = length((suv - uFaceC) * vec2(aspect, 1.0));
  float linger = (1.0 - smoothstep(0.12, 0.5, faceD)) * uLinger;
  float wireVis = (1.0 - m) + m * linger * 0.6;

  // 3) idle hologram sweep across the lines
  float sweepY = fract(uTime * 0.09) * 1.6 - 0.3;
  float sweep = exp(-pow((suv.y - sweepY) * 28.0, 2.0)) * uHolo;

  float edge = smoothstep(0.0, 0.2, uv.x);
  vec3 rgb = col * m
           + wireRGB * wireVis
           + uWireCol * (wl * 1.2 + 0.12) * mEdge * body
           + hot * wl * sweep * 0.3 * body;
  float a = clamp(m * edge, 0.0, 1.0);

  float grain = (hash(px + fract(uTime * 7.0) * 91.0) - 0.5) * 0.04;
  rgb += grain * a;
  float k = uFade * mix(1.0, smoothstep(1.0, 0.72, uv.y), uEdgeB);
  gl_FragColor = vec4(max(rgb, 0.0) * k, a * k);
}`;

function lowRes(img, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // two-step downscale for a softer result
  const mid = document.createElement('canvas');
  mid.width = w * 2; mid.height = h * 2;
  const m = mid.getContext('2d');
  m.imageSmoothingQuality = 'high';
  m.drawImage(img, 0, 0, mid.width, mid.height);
  ctx.drawImage(mid, 0, 0, w, h);
  return c;
}

export class PortraitRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    const opts = { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' };
    const gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts);
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.sets = new Map();
    this._build();
  }

  _shader(type, src) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  _build() {
    const gl = this.gl;
    const prog = gl.createProgram();
    gl.attachShader(prog, this._shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, this._shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    ['uRender', 'uClosed', 'uWire', 'uWireLo', 'uRenderLo', 'uRes', 'uRect', 'uClosedRect', 'uTime', 'uDraw', 'uMat',
      'uEye', 'uLinger', 'uFade', 'uGlitch', 'uHolo', 'uEdgeB', 'uWireCol', 'uEyeC', 'uEyeR', 'uFaceC', 'uLidA', 'uLidB', 'uLift']
      .forEach((n) => { this.u[n] = gl.getUniformLocation(prog, n); });
    ['uRender', 'uClosed', 'uWire', 'uWireLo', 'uRenderLo'].forEach((n, i) => gl.uniform1i(this.u[n], i));
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
  }

  _tex(source) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  addCharacter(id, imgs) {
    this.sets.set(id, {
      render: this._tex(imgs.render),
      closed: this._tex(imgs.closed),
      wire: this._tex(imgs.wire),
      wireLo: this._tex(lowRes(imgs.wire, 320, 180)),
      renderLo: this._tex(lowRes(imgs.render, 160, 90)),
    });
  }

  resize(w, h, dpr) {
    const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw; this.canvas.height = ch;
    }
    this.dpr = dpr;
  }

  render(char, rect, s) {
    const gl = this.gl, u = this.u, set = this.sets.get(char.id);
    if (!set) return;
    const d = this.dpr;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    [set.render, set.closed, set.wire, set.wireLo, set.renderLo].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform4f(u.uRect, rect.x * d, rect.y * d, rect.w * d, rect.h * d);
    gl.uniform4f(u.uClosedRect, ...char.closedRect);
    gl.uniform1f(u.uTime, s.time);
    gl.uniform1f(u.uDraw, s.draw);
    gl.uniform1f(u.uMat, s.mat);
    gl.uniform1f(u.uEye, s.eye);
    gl.uniform1f(u.uLinger, s.linger);
    gl.uniform1f(u.uFade, s.fade);
    gl.uniform1f(u.uGlitch, s.glitch);
    gl.uniform1f(u.uHolo, s.holo);
    gl.uniform1f(u.uEdgeB, s.edgeB || 0);
    gl.uniform3f(u.uWireCol, ...char.colors.wire);
    gl.uniform2f(u.uEyeC, char.eye.cx, char.eye.cy);
    gl.uniform2f(u.uEyeR, char.eye.rx, char.eye.ry);
    gl.uniform2f(u.uFaceC, char.face.cx, char.face.cy);
    const l = char.lid;
    gl.uniform4f(u.uLidA, l.xo, l.yo, l.xi, l.yi);
    gl.uniform4f(u.uLidB, l.hc, l.ho, l.crease, l.lash);
    gl.uniform1f(u.uLift, s.lift || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
