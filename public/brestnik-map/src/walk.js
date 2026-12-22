// On foot: point at a place and you are taken there, around whatever stands in the way. All in plan metres.
const K = 4, R = .3;                                                    // cells to a metre, half a person

export class Ways {
  constructor([x0, z0, x1, z1], solids) {
    this.x0 = x0; this.z0 = z0; this.nx = Math.round((x1 - x0) * K); this.nz = Math.round((z1 - z0) * K); this.free = new Uint8Array(this.nx * this.nz).fill(1);
    for (const [a, b, c, d] of solids) for (let j = Math.max(0, Math.ceil((b - R - z0) * K - .5)); j < Math.min(this.nz, (d + R - z0) * K - .5); j++) for (let i = Math.max(0, Math.ceil((a - R - x0) * K - .5)); i < Math.min(this.nx, (c + R - x0) * K - .5); i++) this.free[j * this.nx + i] = 0;
  }
  at(c) { return [this.x0 + (c % this.nx + .5) / K, this.z0 + ((c / this.nx | 0) + .5) / K]; }
  nearest(x, z, ok) { let m = 1e9, k = -1; for (let c = 0; c < this.free.length; c++) if (ok(c)) { const p = this.at(c), d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) { m = d; k = c; } } return k; }
  clear(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 10); for (let i = 1; i < n; i++) { const x = (a[0] + (b[0] - a[0]) * i / n - this.x0) * K | 0, z = (a[1] + (b[1] - a[1]) * i / n - this.z0) * K | 0; if (!this.free[z * this.nx + x]) return false; } return true; }
  route(ax, az, bx, bz) {                                              // every place that can be reached from a, then back from the one nearest to b
    const { nx, nz, free } = this, from = this.nearest(ax, az, c => free[c]), cost = new Int32Array(nx * nz).fill(1e9), back = new Int32Array(nx * nz), Q = Array.from({ length: 8 }, () => []); cost[from] = 0; Q[0].push(from);
    for (let v = 0, idle = 0; idle < 8; v++) { const q = Q[v & 7]; idle = q.length ? 0 : idle + 1; while (q.length) { const c = q.pop(); if (cost[c] !== v) continue; const i = c % nx, j = c / nx | 0; for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const a = i + di, b = j + dj, n = b * nx + a, w = v + (di && dj ? 7 : 5); if (a < 0 || b < 0 || a >= nx || b >= nz || !free[n] || di && dj && !(free[j * nx + a] && free[b * nx + i]) || w >= cost[n]) continue; cost[n] = w; back[n] = c; Q[w & 7].push(n); } } }
    let c = this.nearest(bx, bz, n => cost[n] < 1e9); const all = []; for (; c !== from; c = back[c]) all.push(this.at(c)); all.push([ax, az]); all.reverse();
    const way = [all[0]]; for (let i = 0; i < all.length - 1;) { let j = i + 1; while (j < all.length - 1 && this.clear(all[i], all[j + 1])) j++; way.push(all[j]); i = j; } return new Way(way);
  }
}
class Way {
  constructor(p) { this.p = p; this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.len = this.s.at(-1); this.t = 0; this.T = Math.min(5, .5 + this.len / 4.5); }
  at(s) { const n = this.p.length - 1; if (!n) return this.p[0]; let i = 1; while (i < n && this.s[i] < s) i++; const k = Math.min(1, Math.max(0, (s - this.s[i - 1]) / (this.s[i] - this.s[i - 1] || 1))), a = this.p[i - 1], b = this.p[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
}
