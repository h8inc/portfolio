// The last stretch by car, from the main road to the gate: a lane to follow with real corner radii, other cars that keep their distance,
// overtaking with a change of lane. The way from Plovdiv is flown (flight.js).
import * as THREE from 'three';
import { RY, rnd } from './world.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(Math.max(v, a), b), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const STEP = 2;

export class Path {                                                    // a lane line sampled every two metres
  constructor(flat, world) {
    const n = this.n = flat.length / 2, W = this.w = world; this.x = new Float32Array(n); this.z = new Float32Array(n); for (let i = 0; i < n; i++) { this.x[i] = flat[i * 2]; this.z[i] = flat[i * 2 + 1]; }
    this.len = (n - 1) * STEP; this.cls = new Uint8Array(n); this.one = new Uint8Array(n); this.up = new Float32Array(n); this.k = new Float32Array(n); let c = 5, o = 0;
    for (let i = 0; i < n; i++) { const q = W.roadAt(this.x[i], this.z[i]); if (q) { c = q[4]; o = q[5]; } this.cls[i] = c; this.one[i] = o; this.up[i] = RY[c] - .01; }
    for (let i = 0; i < n; i++) { const a = this.dir(i, 2), b = Math.max(i - 2, 0), e = Math.min(i + 2, n - 1), p = this.dir(b, 1), q = this.dir(e, 1); this.k[i] = wrap(Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0])) / Math.max(1, (e - b) * STEP); }
    this.up = this.box(this.up, 5);
  }
  dir(i, r) { const a = Math.max(i - r, 0), b = Math.min(i + r, this.n - 1), x = this.x[b] - this.x[a], z = this.z[b] - this.z[a], d = Math.hypot(x, z) || 1; return [x / d, z / d]; }
  box(a, r) { const n = a.length, o = new Float32Array(n); let s = 0, c = 0; for (let i = 0; i < Math.min(r, n); i++) { s += a[i]; c++; } for (let i = 0; i < n; i++) { if (i + r < n) { s += a[i + r]; c++; } if (i - r - 1 >= 0) { s -= a[i - r - 1]; c--; } o[i] = s / c; } return o; }
  i(s) { return clamp(Math.round(s / STEP), 0, this.n - 1); }
  at(s, off = 0) {                                                     // off: metres to the right of the lane line
    const u = clamp(s / STEP, 0, this.n - 1.001), i = u | 0, f = u - i, a = this.dir(i, 1), b = this.dir(i + 1, 1), tx = mix(a[0], b[0], f), tz = mix(a[1], b[1], f), d = Math.hypot(tx, tz) || 1, over = s < 0 ? s : Math.max(0, s - this.len);
    return { x: mix(this.x[i], this.x[i + 1], f) - tz / d * off + tx / d * over, z: mix(this.z[i], this.z[i + 1], f) + tx / d * off + tz / d * over, tx: tx / d, tz: tz / d };
  }
  speeds(limit, lat, brake, stop) {                                    // how fast each metre can be taken: bends first, then braking in time for them
    const v = new Float32Array(this.n); for (let i = 0; i < this.n; i++) v[i] = Math.min(limit(this.cls[i], i), Math.sqrt(lat / Math.max(Math.abs(this.k[i]), 1e-4))); if (stop) v[this.n - 1] = 0; for (let i = this.n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * brake * STEP)); return v;
  }
  pose(s, off = 0, slip = 0) {                                         // both axles stand on the lane, so the car turns as a car does
    const r = this.at(s - 1.35, off - slip * 1.35), f = this.at(s + 1.35, off + slip * 1.35), W = this.w, h = p => W.H(p.x, p.z) + this.up[this.i(s)], a = h(r), b = h(f), dx = f.x - r.x, dz = f.z - r.z;
    return { x: (r.x + f.x) / 2, y: (a + b) / 2, z: (r.z + f.z) / 2, a: Math.atan2(dz, -dx), pitch: Math.atan2(a - b, 2.7), yaw: Math.atan2(dz, dx) };
  }
}

const follow = (v, v0, gap, dv) => { const want = 3 + v * 1.0 + v * dv / 4.6; return 2.6 * (1 - Math.pow(v / Math.max(v0, .3), 4) - Math.pow(Math.max(want, 1) / Math.max(gap, .5), 2)); };

export class Drive {
  constructor(eng, world, paint) {
    this.eng = eng; this.w = world; this.paint = paint; const d = world.d; this.p = new Path(d.drive, world); this.go = new Path(d.go, world); this.back = new Path(d.back, world); this.turn = d.turn; this.len = this.p.len;
    this.B = this.turn - 235;                                          // where the trip by car begins: on road 8606, before the petrol station
    const nice = (c, i) => i * STEP > this.turn ? (c > 6 ? 18 : 17) : i * STEP > this.B - 400 ? 19 : 16.5;
    this.vme = this.p.speeds(nice, 2.7, 2.7, true); this.vgo = this.go.speeds(() => 9.2, 1.7, 1.6); this.vback = this.back.speeds(() => 12.5, 1.8, 1.8); for (let i = 0; i < this.go.n; i++) if (i * STEP > this.B - 300) this.vgo[i] = Math.min(12.5, this.vgo[i] * 1.36);
    const r = rnd(31), fill = (P, gap) => { const o = []; for (let s = 20; s < P.len - 30; s += gap * (.55 + r() * .9)) o.push({ s, v: 9, k: (r() * 9) | 0, col: paint[(r() * paint.length) | 0] }); return o; }; this.G = fill(this.go, 120); this.K = fill(this.back, 95);
    this.on = true; this.cam = 0; this.look = V(0, 0, 0); this.start();
  }
  start() {
    this.s = this.B; this.v = 17; this.off = this.ov = 0; this.pass = null; this.fresh = true; this.on = true; this.done = 0; this.clear(this.B - 60, this.B + 420, [150, 330, 395]);
  }
  clear(a, b, put) {                                                   // set the cars out so the scene reads: none too near, one to overtake
    const L = this.G.filter(c => c.s < a || c.s > b); put.forEach((d, i) => L.push({ s: (a + 60) + d, v: this.vgo[this.go.i(a + 60 + d)], k: [1, 0, 1][i], col: this.paint[[2, 7, 3][i]] })); L.sort((p, q) => p.s - q.s); this.G = L;
  }
  near(P) { return P.i(this.s); }
  lead(list, s, len) { let g = 1e9, c = null; for (const q of list) { const d = q.s - s; if (d > 0 && d < g) { g = d; c = q; } } return [g, c]; }
  oncoming() {                                                         // how far off the nearest car on our left-hand lane is
    const q = this.p.at(this.s); let m = 1e9; for (const c of this.K) { const p = this.back.at(c.s), dx = p.x - q.x, dz = p.z - q.z, f = dx * q.tx + dz * q.tz; if (f > -4 && f < 420 && Math.abs(-dx * q.tz + dz * q.tx) < 7) m = Math.min(m, f); } return m;
  }
  traffic(dt) {
    const run = (L, P, prof, me) => { for (let i = 0; i < L.length; i++) { const c = L[i], n = L[i + 1]; let gap = n ? n.s - c.s - 4.7 : 1e3, dv = n ? c.v - n.v : 0; if (me && this.s < this.turn + 3 && Math.abs(this.off) < 1.9) { const g = this.s - c.s - 4.7; if (g > -2 && g < gap) { gap = Math.max(g, .5); dv = c.v - this.v; } } c.v = Math.max(0, c.v + clamp(follow(c.v, prof[P.i(c.s)], gap, dv), -7, 2.2) * dt); c.s += c.v * dt; } const e = L[L.length - 1]; if (e && e.s > P.len - 14) { L.pop(); e.s = 14; if (!L[0] || L[0].s > 30) { e.v = 6; L.unshift(e); } else (this.wait ||= []).push([L, e]); } };
    run(this.G, this.go, this.vgo, true); run(this.K, this.back, this.vback, false); if (this.wait) this.wait = this.wait.filter(([L, e]) => { if (L !== this.G && L !== this.K) return false; if (L[0].s > 34) { L.unshift(e); return false; } return true; });
  }
  step(dt, shift) {
    const sub = Math.max(1, Math.ceil(dt / .034)); for (let q = 0; q < sub; q++) this.sim(dt / sub, shift); this.view(dt);
  }
  sim(dt, shift) {
    if (!this.on) return; this.traffic(dt);
    const P = this.p, i = P.i(this.s);
    let v0 = this.vme[i] * (shift ? 1.5 : 1), [g, c] = this.s < this.turn - 6 ? this.lead(this.G, this.s) : [1e9, null]; const two = !(P.one[i] && P.cls[i] <= 3);
    // overtaking: out when the car ahead is slower and the way is clear, back in once it is well behind
    if (!this.pass && c && g < 34 && c.v < v0 - 2.5) { let bend = 0; for (let k = 0; k < 75; k++) bend = Math.max(bend, Math.abs(P.k[Math.min(i + k, P.n - 1)])); const need = (g + 14) / Math.max(v0 + 1.5 - c.v, 2), far = this.oncoming(); if (P.cls[i] <= 4 && bend < .012 && this.s + need * v0 < this.turn - 130 && (!two || far > need * (v0 + 13) + 45)) this.pass = c; }
    let want = 0; if (this.pass) { v0 += 2.5; const past = this.s - this.pass.s; if (past > 11.5 && g > 24) this.pass = null; else if (past > 11.5 && c && g <= 24 && (!two || this.oncoming() > 220)) this.pass = c; else if (past > 11.5) this.pass = null; if (this.pass) want = two ? -3.5 : -2.75; }
    const w = 1.75; this.ov += (w * w * (want - this.off) - 2 * w * this.ov) * dt; this.off += this.ov * dt;
    const block = c && Math.abs(this.off) < 1.95; let a = follow(this.v, v0, block ? g - 4.7 : 1e3, block ? this.v - c.v : 0); if (this.v > v0) a = Math.min(a, (v0 - this.v) * 4); this.v = Math.max(this.s < this.len - 1.5 ? .5 : 0, this.v + clamp(a, -7, 3.6) * dt); if (this.v > this.vme[i] * 1.55 + 3) this.v -= 6 * dt; this.s = Math.min(this.len - 1.2, this.s + this.v * dt); if (this.s >= this.len - 1.3) { this.v = 0; this.done = (this.done || 0) + dt; }
  }
  view(dt) {
    const P = this.p, W = this.w, cam = this.eng.camera, sl = clamp(this.ov / Math.max(this.v, 4), -.2, .2), car = P.pose(this.s, this.off, sl), k = P.k[P.i(this.s)];
    this.roll = mix(this.roll || 0, clamp(-k * this.v * this.v * .008 - this.ov * .006, -.045, .045), 1 - Math.exp(-dt * 5)); Object.assign(car, { roll: this.roll, k: 0, col: this.paint[0] }); this.car = car;
    if (this.fresh) { this.yaw = car.yaw; this.fresh = false; } this.yaw += wrap(car.yaw - this.yaw) * (1 - Math.exp(-dt * 2.7));
    const inside = this.cam, x = car.x, z = car.z, fx = Math.cos(this.yaw), fz = Math.sin(this.yaw), y = car.y;
    if (inside) { const n = P.at(this.s + 9 + this.v * .3, this.off), a = Math.atan2(n.z - z, n.x - x), l = car.yaw + wrap(a - car.yaw) * .8; cam.position.set(x + Math.cos(car.yaw) * .2 + Math.sin(car.yaw) * .34, y + 1.24, z + Math.sin(car.yaw) * .2 - Math.cos(car.yaw) * .34); this.look.set(cam.position.x + Math.cos(l) * 12, cam.position.y - .35 - Math.sin(car.pitch || 0) * -12, cam.position.z + Math.sin(l) * 12); }
    else { const px = x - fx * 7.1, pz = z - fz * 7.1; cam.position.set(px, Math.max(y + 2.45, W.H(px, pz) + 1.7), pz); this.look.set(x + fx * 8, y + 1.25, z + fz * 8); }
    cam.up.set(0, 1, 0); cam.lookAt(this.look); cam.fov = innerWidth < innerHeight ? 74 : 57; cam.near = inside ? .25 : .5; cam.far = 14000; this.eng.shadow(V(cam.position.x + fx * 46, y, cam.position.z + fz * 46), 84, true);
  }
  cars(cam) {                                                          // what is near enough to be drawn
    const L = [], R = 380, put = (P, c) => { const i = P.i(c.s); if (Math.abs(P.x[i] - cam.x) > R || Math.abs(P.z[i] - cam.z) > R || c.s < 6) return; const q = P.pose(c.s); q.k = c.k; q.col = c.col; L.push(q); };
    if (!this.cam) L.push(this.car); for (const c of this.G) put(this.go, c); for (const c of this.K) put(this.back, c); return L;
  }
}
