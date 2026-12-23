// Animated overlay drawn inside the iris once the eye opens.
// matrix = falling code (DeepSeek), rings = rotating HUD rings (ChatGPT), star = turning spark (Claude)

const GLYPHS = 'アカサタナハマヤラワ0123456789ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ'.split('');

export class IrisFx {
  constructor(el) {
    this.el = el;
    this.canvas = el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.size = 128;
    this.mode = 'matrix';
    this.color = '#45f59c';
    this.cols = [];
    this.acc = 0;
  }

  setStyle(mode, color) {
    this.mode = mode;
    this.color = color;
    this.cols = Array.from({ length: 14 }, (_, i) => ({ x: i, y: Math.random() * 16, v: 6 + Math.random() * 9, g: [] }));
  }

  place(x, y, r, dpr) {
    const s = Math.max(24, r * 2.3);
    this.el.style.transform = `translate(${x - s / 2}px, ${y - s / 2}px)`;
    this.el.style.width = this.el.style.height = `${s}px`;
    const px = Math.round(Math.min(256, s * Math.min(dpr, 2)));
    if (this.canvas.width !== px) { this.canvas.width = this.canvas.height = px; }
    this.size = px;
  }

  draw(dt, time) {
    const { ctx, size: S } = this;
    this.acc += dt;
    if (this.acc < 1 / 30) return; // 30 fps is plenty for this
    const step = this.acc; this.acc = 0;
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.translate(S / 2, S / 2);
    if (this.mode === 'matrix') this._matrix(S, step);
    else if (this.mode === 'rings') this._rings(S, time);
    else this._star(S, time);
    ctx.restore();
  }

  _matrix(S, step) {
    const ctx = this.ctx, cell = S / 14;
    ctx.font = `600 ${cell * 0.95}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    for (const c of this.cols) {
      c.y += c.v * step;
      if (c.y > 20) { c.y = -Math.random() * 6; c.v = 6 + Math.random() * 9; }
      for (let k = 0; k < 7; k++) {
        const yy = Math.floor(c.y) - k;
        if (yy < 0 || yy > 14) continue;
        const a = k === 0 ? 1 : (1 - k / 7) * 0.7;
        ctx.fillStyle = k === 0 ? '#eafff4' : this.color;
        ctx.globalAlpha = a;
        const g = GLYPHS[(yy * 7 + c.x * 13 + Math.floor(c.y * 3)) % GLYPHS.length];
        ctx.fillText(g, -S / 2 + (c.x + 0.5) * cell, -S / 2 + (yy + 0.8) * cell);
      }
    }
    ctx.globalAlpha = 1;
  }

  _rings(S, t) {
    const ctx = this.ctx, R = S / 2;
    ctx.strokeStyle = this.color;
    ctx.lineCap = 'round';
    const rings = [
      [0.82, 1.2, 0.5, [0.35, 0.12]],
      [0.66, -0.8, 0.9, [0.08, 0.06]],
      [0.5, 0.5, 0.7, [0.5, 0.2]],
      [0.34, -1.6, 0.8, [0.12, 0.1]],
    ];
    for (const [rr, sp, a, dash] of rings) {
      ctx.globalAlpha = a;
      ctx.lineWidth = Math.max(1, S * 0.012);
      ctx.setLineDash(dash.map((d) => d * R));
      ctx.beginPath();
      ctx.arc(0, 0, R * rr, t * sp, t * sp + Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 6; i++) {
      const ang = t * 0.6 + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * R * 0.72, Math.sin(ang) * R * 0.72);
      ctx.lineTo(Math.cos(ang) * R * 0.9, Math.sin(ang) * R * 0.9);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  _star(S, t) {
    const ctx = this.ctx, R = S / 2;
    ctx.rotate(t * 0.35);
    const pulse = 0.85 + 0.15 * Math.sin(t * 2.2);
    ctx.fillStyle = this.color;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.62 * pulse);
      ctx.lineTo(R * 0.06, 0);
      ctx.lineTo(-R * 0.06, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 0.8;
    ctx.font = `500 ${S * 0.085}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    for (let i = 0; i < 10; i++) {
      const ang = -t * 0.7 + (i * Math.PI * 2) / 10;
      ctx.fillText('01∴◇∵10※·∷'[i], Math.cos(ang) * R * 0.78, Math.sin(ang) * R * 0.78);
    }
    ctx.globalAlpha = 1;
  }
}
