// The flight: a helicopter from over the hotel Trimontium straight to the plot, facing it and the Rhodope all the way. It keeps its height and comes down only at the plot;
// the view closes in on the homes after it has landed, and ends exactly where the view from the air begins.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(Math.max(v, a), b), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const FLY = 15; const ZOOM = 3, HIGH = 380;                               // seconds in the air, seconds closing in, metres over the ground (owner, 2026-12-22: faster, in a good direction)

export class Flight {
  constructor(eng, world, path, home) {                                // path: the road, drawn on the ground; home(k, up): the view of the plot from k times its distance
    this.eng = eng; this.w = world; this.p = path; this.home = home; this.t = 0; this.on = true; this.look = V(0, 0, 0); this.dy = this.dp = 0; this.ribbon();
  }
  start() {
    const [hx, hz] = this.w.d.hotel, L = this.home(2.7, .06).p, D = Math.hypot(L.x - hx, L.z - hz); this.t = 0; this.on = true; this.done = false; this.dy = this.dp = 0; this.i = 0;
    this.c = new THREE.CatmullRomCurve3([-440, 0, 1500, 3500, 5500, 7500].map(m => V(hx + (L.x - hx) * m / D, 0, hz + (L.z - hz) * m / D)).concat(V(L.x, 0, L.z)), false, 'centripetal'); this.c.arcLengthDivisions = 6000; this.len = this.c.getLength(); this.yl = L.y;
    const n = this.n = 240, g = []; for (let i = 0; i <= n; i++) { const p = this.c.getPointAt(i / n); g.push(this.w.H(p.x, p.z)); } this.g = g.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 12); j <= Math.min(n, i + 12); j++) { s += g[j]; k++; } return s / k; });
  }
  ground(u) { const v = clamp(u, 0, 1) * this.n, i = Math.min(v | 0, this.n - 1); return mix(this.g[i], this.g[i + 1], v - i); }
  land() { this.t = Math.max(this.t, FLY); }
  step(dt, fast, held) {
    if (this.on) this.t += dt * (fast ? 2 : 1); if (!held) { const k = Math.exp(-dt * 1.4); this.dy *= k; this.dp *= k; }
    const cam = this.eng.camera, a = clamp(this.t / FLY, 0, 1), e = .4 * (a * a * a - 2 * a * a + a) + a * a * (3 - 2 * a), left = this.left = (1 - e) * this.len, z = ss(FLY + .3, FLY + ZOOM, this.t), H = this.home(1, 0), p = cam.position, T = this.look;
    if (a < 1) {
      const q = this.c.getPointAt(e), down = ss(1500, 40, left); this.h = mix(mix(165, HIGH, ss(0, .16, a)), 0, down); p.set(q.x, mix(this.ground(e) + this.h, this.yl, down) + Math.sin(this.t * .9) * 1.2 * (1 - down), q.z);
      const f = this.c.getPointAt(Math.min(1, e + mix(420, 900, ss(0, .2, a)) / this.len)), w = ss(3400, 1000, left); T.set(f.x, this.w.H(f.x, f.z) + 20, f.z).lerp(H.t, w);
    } else { const q = this.home(mix(2.7, 1, z), mix(.06, 0, z)); p.copy(q.p); T.copy(q.t); this.h = 0; }
    const d = T.clone().sub(p), r = Math.hypot(d.x, d.z), yaw = Math.atan2(d.z, d.x) + this.dy, pit = clamp(Math.atan2(d.y, r) + this.dp, -1.4, .6); d.set(Math.cos(yaw) * Math.cos(pit), Math.sin(pit), Math.sin(yaw) * Math.cos(pit)); this.f = d;
    const wide = innerWidth < innerHeight ? 68 : 54; cam.up.set(0, 1, 0); cam.lookAt(p.x + d.x, p.y + d.y, p.z + d.z); cam.fov = mix(wide, 45, a < 1 ? ss(900, 0, left) * .4 : .4 + .6 * z); cam.near = Math.max(1, this.h * .012); cam.far = 14000;
    this.mat.uniforms.o.value = ss(.0, .08, a) * ss(300, 900, left) * .95; this.mat.uniforms.w.value = 2 + this.h * .013;
    if (left > 260) this.eng.shadow(V(p.x + d.x * this.h * 1.1, this.ground(e), p.z + d.z * this.h * 1.1), 160 + Math.ceil(this.h / 80) * 120, false); else this.eng.shadow(H.t, 130);
    const P = this.p; let b = 1e9, k = this.i; for (let i = this.i; i < Math.min(P.n, this.i + 700); i += 4) { const m = (P.x[i] - p.x) ** 2 + (P.z[i] - p.z) ** 2; if (m < b) { b = m; k = i; } } this.i = k; this.s = k * 2;      // where along the road that is
    if (this.t >= FLY + ZOOM) this.done = true;
  }
  ribbon() {                                                           // the way by car, drawn on the ground while we fly over it
    const P = this.p, p = [], q = [], idx = []; for (let i = 0, k = 0; i < P.n; i += 5, k++) { const d = P.dir(i, 2), y = this.w.H(P.x[i], P.z[i]) + 1.1; for (const e of [-1, 1]) { p.push(P.x[i], y, P.z[i]); q.push(-d[1] * e, d[0] * e); } if (k) { const v = k * 2; idx.push(v - 2, v, v - 1, v - 1, v, v + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { o: { value: 0 }, w: { value: 4 } }, vertexShader: 'attribute vec2 sd; uniform float w; void main(){ vec3 p = position; p.xz += sd * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform float o; void main(){ if (o < .01) discard; gl_FragColor = vec4(1.25, .42, .13, o); }' });
    const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.renderOrder = 6; this.eng.scene.add(this.road = m);
  }
}
