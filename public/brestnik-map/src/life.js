// People, a cyclist and a dog, drawn over the light map's pictures (scripts/life.py makes the figures, scripts/twin_lite.mjs measures what hides them in every picture).
// Nothing else is needed here, so the website can put the same few lines into its first page. Where everybody is depends only on the time since the visitor arrived.
const RAD = Math.PI / 180, PX = 32, SLICE = 7.73, mix = (a, b, m) => a + (b - a) * m, mod = (a, n) => (a % n + n) % n;
export class Life {
  constructor(d, sheets) {                                              // d: { tracks, cast, figures, seen: { picture: bytes } }, sheets: [picture, { figure: [x, y, width and height of a cell, its sides] }]
    this.d = d; this.sheet = sheets[0]; this.where = sheets[1]; this.seen = {}; let n = 0; if (this.sheet) { const b = this.dark = document.createElement('canvas'), g = b.getContext('2d'); b.width = this.sheet.width; b.height = this.sheet.height; g.drawImage(this.sheet, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0b1210'; g.fillRect(0, 0, b.width, b.height); }                                             // the full model draws them itself and needs no shadows here
    for (const t of d.tracks) { const p = t.p, s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); t.s = s; t.len = s[s.length - 1]; t.at = n; t.n = Math.round(t.len / d.ds) + 1; n += t.n; } this.n = n;
  }
  row(f, side) { const r = this.where[f]; if (!r) return null; let i = 0, m = 99; r[4].forEach((s, j) => { const d = Math.abs(mod(s - side + 12, 24) - 12); if (d < m) { m = d; i = j; } }); return [r[0], r[1] + i * r[3], r[2], r[3], m]; }
  bytes(u) { return this.seen[u] ||= this.d.seen[u] && Uint8Array.from(atob(this.d.seen[u]), c => c.charCodeAt(0)); }
  on(t, s) { let i = 1; while (i < t.s.length - 1 && t.s[i] < s) i++; const a = t.p[i - 1], b = t.p[i] || a, l = t.s[i] - t.s[i - 1] || 1, m = Math.min(1, Math.max(0, (s - t.s[i - 1]) / l)); return [mix(a[0], b[0], m), mix(a[1], b[1], m), mix(a[2], b[2], m), (b[0] - a[0]) / l, (b[2] - a[2]) / l]; }
  // everybody who is out at this moment, seen from the point (ex, ez): where, facing which way, which side of the figure and which step of its movement
  who(T, ex, ez) {
    const out = []; for (const q of this.d.cast) {
      const t = this.d.tracks[q.t], F = this.d.figures[q.f]; let s = 0, on = 1, x, y, z, dx = 0, dz = 0, i, j = -1, r = 0;
      if (q.v) { s = q.s + q.v * T; if (t.loop) s = mod(s + (q.w ? q.w * Math.sin(T * .9) : 0), t.len); else { s = mod(s, q.every); on = Math.min(1, s / 2, (t.len - s) / 2); if (on <= 0) continue; } if (q.back) s = t.len - s; }
      [x, y, z, dx, dz] = this.on(t, s); if (q.back) { dx = -dx; dz = -dz; } if (q.o) { x -= dz * q.o; z += dx * q.o; } const turn = F.turns ? Math.atan2(dx, -dz) / RAD : 0, side = a => mod(Math.round((a - turn) / 15), 24);
      if (F.step) i = Math.floor(mod(s / F.step * (q.back ? -1 : 1) + (q.k || 0), 1) * F.n); else { const v = mod(T / F.lasts + (q.k || 0), 1) * 2, m = (v < 1 ? v : 2 - v) * (F.n - 1); i = Math.floor(m); j = Math.min(F.n - 1, i + 1); r = m - i; }
      out.push({ q, F, t, s, on, x, y, z, i, j, r, side: side(Math.atan2(ex - x, z - ez) / RAD), sun: side(113) });         // the morning sun stands at 113°, 48° high
    } return out;
  }
  // g: the canvas, w × h; c: { p, m, fov } the picture's camera; size: the picture's own size; u: the picture; T: seconds since arrival; a: how clearly
  draw(g, w, h, c, size, u, T, a = 1) {
    const bits = this.bytes(u); if (!bits || a <= 0) return 0; const m = c.m, k = Math.max(w / size[0], h / size[1]), f = size[1] * k / 2 / Math.tan(c.fov * RAD / 2), list = []; let shown = 0;
    const flat = (x, y, z) => { const Z = -(m[2] * x + m[6] * y + m[10] * z + m[14]); return [w / 2 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * f / Z, h / 2 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * f / Z, Z]; };
    for (const o of this.who(T, c.p[0], c.p[2])) {
      const p = o.p = flat(o.x, o.y, o.z), e = o.e = f / p[2]; if (p[2] < 1 || p[0] < -3 * e || p[0] > w + 3 * e || p[1] < 0 || p[1] - 3 * e > h) continue;
      const t = o.t, j = o.s / this.d.ds, i = Math.min(t.n - 1, Math.floor(j)); o.A = bits[t.at + i]; o.B = bits[t.at + (t.loop ? (i + 1) % t.n : Math.min(t.n - 1, i + 1))]; o.m = j - i; list.push(o);
    }
    list.sort((A, B) => B.p[2] - A.p[2]);
    for (const { q, F, x, y, z, p, e, on, A, i, sun } of list) {          // the shadow on the ground: the outline the sun sees, laid down away from it
      if (!(A & 1)) continue; const c = F.wide * e; g.globalAlpha = .3 * on * a; g.fillStyle = '#0b1210'; g.beginPath(); g.ellipse(p[0], p[1], c * .55, c * .22, 0, 0, 7); g.fill(); if (F.shade) continue;
      const r = this.row(q.f, sun); if (!r || r[4] > 2) continue; const X = flat(x + .391, y, z - .92), Y = flat(x - .833, y, z - .354), u = 1 / PX;
      g.save(); g.globalAlpha = .46 * on * a; g.transform((X[0] - p[0]) * u, (X[1] - p[1]) * u, (p[0] - Y[0]) * u, (p[1] - Y[1]) * u, p[0], p[1]); g.drawImage(this.dark, r[0] + i * r[2], r[1], r[2], r[3], -F.w / 2, F.foot - F.h, F.w, F.h); g.restore();
    }
    g.imageSmoothingQuality = 'high';
    for (const { q, F, p, e, side, on, A, B, m: M, i, j, r: R } of list) {
      const r = this.row(q.f, side); if (!r || r[4] > 2) continue; shown++; const z = e / PX, X = p[0] - F.w * z / 2, foot = p[1] + F.foot * z, t = r[3] / F.h;
      for (let c = 0; c < 8;) {                                         // from the feet up, a quarter of a metre at a time: what a hedge or a branch covers is left out
        const v = c => mix(A >> c & 1, B >> c & 1, M), al = v(c); let d = c + 1; while (d < 8 && v(d) === al) d++; const y0 = c ? F.foot + c * SLICE : 0, y1 = d < 8 ? Math.min(F.h, F.foot + d * SLICE) : F.h; c = d; if (al < .02 || y0 >= F.h) continue;
        for (const [n, o] of j < 0 ? [[i, 1]] : [[i, 1], [j, R]]) { if (o < .02) continue; g.globalAlpha = al * on * a * o; g.drawImage(this.sheet, r[0] + n * r[2], r[1] + (F.h - y1) * t, r[2], (y1 - y0) * t, X, foot - y1 * z, F.w * z, (y1 - y0) * z); }
      }
    }
    g.globalAlpha = 1; return shown;
  }
}
