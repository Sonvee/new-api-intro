// Soft out-of-focus particles drifting behind the portrait, plus fine dust.

function hexToRgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export class Bokeh {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.palette = [[80, 120, 255]];
    this.target = this.palette;
    this.mix = 1;
    this.parts = [];
    this.dust = [];
    this.w = 1; this.h = 1;
  }

  resize(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = Math.min(dpr, 1.5);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    const area = w * h;
    const n = Math.round(Math.min(46, Math.max(18, area / 38000)));
    this.parts = Array.from({ length: n }, () => this._spawn(true));
    this.dust = Array.from({ length: Math.round(n * 2.2) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.1 + 0.3, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 6 - 2,
      a: Math.random() * 0.5 + 0.15, ph: Math.random() * 6.28,
    }));
  }

  _spawn(initial) {
    const big = Math.random() < 0.28;
    return {
      x: Math.random() * this.w,
      y: initial ? Math.random() * this.h : this.h + 60,
      r: big ? 26 + Math.random() * 46 : 5 + Math.random() * 18,
      vx: (Math.random() - 0.5) * 5,
      vy: -(2 + Math.random() * 7),
      a: big ? 0.05 + Math.random() * 0.08 : 0.08 + Math.random() * 0.16,
      c: Math.floor(Math.random() * 4),
      ph: Math.random() * 6.28,
      sp: 0.4 + Math.random() * 0.9,
    };
  }

  setPalette(hexes) {
    this.from = this._current();
    this.target = hexes.map(hexToRgb);
    this.mix = 0;
  }

  _current() {
    if (this.mix >= 1 || !this.from) return this.target;
    return this.target.map((t, i) => {
      const f = this.from[i % this.from.length];
      return t.map((v, k) => f[k] + (v - f[k]) * this.mix);
    });
  }

  draw(dt, time, intensity) {
    const { ctx, w, h } = this;
    this.mix = Math.min(1, this.mix + dt * 1.2);
    const pal = this._current();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.parts) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y < -p.r * 2 || p.x < -120 || p.x > w + 120) Object.assign(p, this._spawn(false));
      const tw = 0.65 + 0.35 * Math.sin(time * p.sp + p.ph);
      const [r, g, b] = pal[p.c % pal.length];
      const a = p.a * tw * intensity;
      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grd.addColorStop(0, `rgba(${r | 0},${g | 0},${b | 0},${a})`);
      grd.addColorStop(0.62, `rgba(${r | 0},${g | 0},${b | 0},${a * 0.75})`);
      grd.addColorStop(1, `rgba(${r | 0},${g | 0},${b | 0},0)`);
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    const [dr, dg, db] = pal[1 % pal.length];
    for (const d of this.dust) {
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y < -4) { d.y = h + 4; d.x = Math.random() * w; }
      const a = d.a * (0.5 + 0.5 * Math.sin(time * 2 + d.ph)) * intensity;
      ctx.fillStyle = `rgba(${Math.min(255, dr + 90) | 0},${Math.min(255, dg + 90) | 0},${Math.min(255, db + 90) | 0},${a})`;
      ctx.fillRect(d.x, d.y, d.r, d.r);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
