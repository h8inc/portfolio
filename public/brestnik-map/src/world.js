// The real place: terrain from the elevation tiles, roads and buildings from OpenStreetMap, the Rhodopes behind.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, LIGHT, pack, List, rest, due } from './engine.js';

export const RY = [.17, .17, .16, .15, .14, .12, .10, .08, .06, .10];
const CLS = [11, 11, 11, 9, 7.5, 6, 4, 4.4, 2, 5.4];                      // the last one is the way in to the plot, asphalted as the municipality plans it
export const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// the rest of the city comes packed: a number, how many points, the first point, then the way to each next one, in half metres
export function unpack(a) { const o = []; for (let i = 0; i < a.length;) { const h = a[i++], n = a[i++], q = []; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += a[i++]; z += a[i++]; q.push(x / 2, z / 2); } o.push([h, q]); } return o; }

const cell = (a, b) => (a + 1e5) * 1e6 + b + 1e5;                      // the number of a square on the map
export class World {
  constructor(eng, data, tex) { this.eng = eng; this.d = data.world; this.tex = tex; this.h = Float32Array.from(new Int16Array(data.dem), v => v / 50); this.farH = Float32Array.from(new Int16Array(data.far), v => v / 10); }
  H(x, z) {                                                            // exactly the height of the drawn triangle
    const { x0, z0, step, nx, nz } = this.d; let u = (x - x0) / step, v = (z - z0) / step; u = Math.min(Math.max(u, 0), nx - 1.001); v = Math.min(Math.max(v, 0), nz - 1.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.h, k = j * nx + i;
    return a + b < 1 ? h[k] + (h[k + 1] - h[k]) * a + (h[k + nx] - h[k]) * b : h[k + nx + 1] + (h[k + nx] - h[k + nx + 1]) * (1 - a) + (h[k + 1] - h[k + nx + 1]) * (1 - b);
  }
  async build() { for (const k of ['terrain', 'mountains', 'buildings', 'homes', 'roads', 'street']) { await this[k](); await rest(); } if (LIGHT) this.lines = this.solids = null; }
  homes() { const hs = new Map(); for (const [x, z, R] of this.solids) { const k = cell(Math.floor(x / 40), Math.floor(z / 40)); if (!hs.has(k)) hs.set(k, []); hs.get(k).push([x, z, R]); }
    this.home = (x, z, d) => { const a = Math.floor(x / 40), b = Math.floor(z / 40); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const S = hs.get(cell(a + i, b + j)); if (S) for (let n = 0; n < S.length; n++) { const s = S[n]; if (Math.hypot(s[0] - x, s[1] - z) < s[2] + d) return true; } } return false; }; }
  async street() {                                                           // lamps in town, power poles and garden walls in the village
    const L = [], P = [], W = B(), wires = [], r = rnd(404), home = this.home;
    for (const [id, [c, l]] of this.lines.entries()) { if (due()) await rest(); if (c > 6 || c === 6) continue; const w = CLS[c] / 2, n = normals(l), city = l[0][1] < -5200; let last = null;
      for (let i = 2; i < l.length - 1; i++) { const N = n[i], p = l[i]; if (city) { if (c < 6 && i % 5 === 0) { const s = c < 4 ? (i % 10 ? 1 : -1) : 1, x = p[0] + N[0] * s * (w + .55), z = p[1] + N[1] * s * (w + .55); if (!this.nearRoad(x, z, .3) && !home(x, z, -2)) L.push([x, this.H(x, z), z, Math.atan2(-N[0] * s, -N[1] * s)]); } continue; }
        if (i % 6 === 0) { const x = p[0] + N[0] * (w + 1), z = p[1] + N[1] * (w + 1); if (this.nearRoad(x, z, .3) || Math.hypot(x, z) < 90) { last = null; continue; } const y = this.H(x, z), q = [x, y + 7.6, z, N]; P.push([x, y, z, Math.atan2(N[0], N[1])]); if (last && Math.hypot(last[0] - x, last[2] - z) < 60) for (const o of [-.7, -.25, .25, .7]) for (let k = 0; k < 8; k++) for (const t of [k / 8, (k + 1) / 8]) wires.push(last[0] + (x - last[0]) * t + N[0] * o, last[1] + (q[1] - last[1]) * t - 2.4 * t * (1 - t), last[2] + (z - last[2]) * t + N[1] * o); last = q; }
        if (c < 4) continue; for (const s of [-1, 1]) { const g = Math.floor(i / 3) * 7 + id * 13 + s, st = Math.abs(Math.sin(g * 12.9898) * 43758.5) % 1, o = (w + (c === 4 ? 2 : 1.7)) * s, a = [l[i - 1][0] + n[i - 1][0] * o, l[i - 1][1] + n[i - 1][1] * o], b = [p[0] + N[0] * o, p[1] + N[1] * o]; if (st > .86 || i % 9 === 4 || !home(b[0], b[1], 17) || home(b[0], b[1], -1) || this.nearRoad(b[0], b[1], .6) || this.nearRoad(a[0], a[1], .6)) continue;
          const h = 1 + st * .9, t = .11, d = [(b[0] - a[0]), (b[1] - a[1])], len = Math.hypot(...d), q = [N[0], N[1]], y0 = this.H(...a), y1 = this.H(...b), v = W.p.length / 3, pt = (e, y, side, u, nn) => { W.p.push(e[0] + q[0] * side * t, y, e[1] + q[1] * side * t); W.n.push(...nn); W.u.push(u, y); W.a.push(st, h, 0, 0); };
          for (const sd of [-1, 1]) { const nn = [q[0] * sd, 0, q[1] * sd], k = W.p.length / 3; pt(a, y0 - .4, sd, 0, nn); pt(b, y1 - .4, sd, len, nn); pt(a, y0 + h, sd, 0, nn); pt(b, y1 + h, sd, len, nn); W.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const k = W.p.length / 3; pt(a, y0 + h, -1, 0, [0, 1, 0]); pt(b, y1 + h, -1, len, [0, 1, 0]); pt(a, y0 + h, 1, 0, [0, 1, 0]); pt(b, y1 + h, 1, len, [0, 1, 0]); W.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
    await rest();
    const inst = (g, m, A) => { const im = new THREE.InstancedMesh(g, m, Math.max(1, A.length)), M = new THREE.Matrix4(); A.forEach((a, i) => im.setMatrixAt(i, M.makeRotationY(a[3]).setPosition(a[0], a[1], a[2]))); im.count = A.length; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.eng.scene.add(im); this.small.push(im); return im; }, cyl = (a, b, h, y) => new THREE.CylinderGeometry(a, b, h, 8).translate(0, y, 0);
    inst(mergeGeometries([cyl(.055, .09, 8.2, 4.1), new THREE.CylinderGeometry(.035, .035, 1.7, 6).rotateX(Math.PI / 2 - .12).translate(0, 8.22, .8)]), new THREE.MeshStandardMaterial({ color: 0x4d5152, roughness: .5, metalness: .6 }), L); this.head = new THREE.MeshStandardMaterial({ color: 0x9a9c9a, roughness: .4, emissive: new THREE.Color(1, .78, .5), emissiveIntensity: 0 }); inst(boxAt(.26, .09, .62, 0, 8.3, 1.75), this.head, L);
    inst(mergeGeometries([new THREE.CylinderGeometry(.09, .16, 8.4, 8).translate(0, 4, 0), boxAt(.09, .11, 1.7, 0, 7.55, 0)]), new THREE.MeshStandardMaterial({ map: this.tex.concrete, color: 0xc9c5ba, roughness: .95 }), P);
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); const wl = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x15150f })); this.small.push(wl); this.eng.scene.add(wl);
    const wm = new THREE.MeshStandardMaterial({ roughness: .95, side: THREE.DoubleSide }); wm.onBeforeCompile = s => { s.uniforms.tS = { value: this.tex.soil }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; varying vec4 vR; varying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR; vM = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vR; varying vec2 vM; uniform sampler2D tS;').replace('#include <map_fragment>', `float q = fract(vR.x * 7.); vec3 c = q < .3 ? vec3(.62, .57, .47) : q < .55 ? vec3(.50, .47, .42) : q < .75 ? vec3(.44, .24, .16) : vec3(.40, .41, .40); float st = texture2D(tS, vM / 3.).g / .5; if (q > .55 && q < .75) { vec2 b = vec2(vM.x / .26 + .5 * mod(floor(vM.y / .08), 2.), vM.y / .08); c *= .75 + .25 * step(.06, fract(b.x)) * step(.12, fract(b.y)); } diffuseColor.rgb = c * (.6 + .4 * st);`); };
    this.counts = [L.length, P.length, W.i.length / 3]; const wo = new THREE.Mesh(pack(geo(W)), wm); wo.castShadow = wo.receiveShadow = true; this.eng.scene.add(wo);
  }
  async terrain() {
    const { x0, z0, step, nx, nz } = this.d, p = new Float32Array(nx * nz * 3), n = new Float32Array(nx * nz * 3), h = this.h, idx = [];
    for (let j = 0; j < nz; j++) { if (due()) await rest(); for (let i = 0; i < nx; i++) {
      const k = j * nx + i, l = h[j * nx + Math.max(i - 1, 0)], r = h[j * nx + Math.min(i + 1, nx - 1)], t = h[Math.max(j - 1, 0) * nx + i], b = h[Math.min(j + 1, nz - 1) * nx + i], v = new THREE.Vector3(l - r, 2 * step, t - b).normalize();
      p.set([x0 + i * step, h[k], z0 + j * step], k * 3); n.set([v.x, v.y, v.z], k * 3);
      if (i < nx - 1 && j < nz - 1) idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
    } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setIndex(idx); pack(g);
    const m = new THREE.MeshStandardMaterial({ roughness: 1 }), T = this.tex, gr = this.d.ground;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tG: { value: T.ground }, tN: { value: T.near }, tF: { value: T.field }, tR: { value: T.rye }, tSo: { value: T.soil }, g0: { value: new THREE.Vector4(x0, z0, gr[0] * gr[2], gr[1] * gr[2]) }, nh: { value: this.d.near } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D tG, tN, tSo, tF, tR; uniform vec4 g0; uniform float nh;').replace('#include <map_fragment>', `
        vec2 w = vW.xz; vec3 mac = texture2D(tG, (w - g0.xy) / g0.zw).rgb; float e = max(abs(w.x), abs(w.y)) / nh;
        float dist = length(vViewPosition); mac = mix(texture2D(tN, w / (2. * nh) + .5, 2.4 * smoothstep(190., 60., dist)).rgb, mac, smoothstep(.86, .98, e)); float gre = smoothstep(.98, 1.22, mac.g / max(mac.r, .001));
        // the meadow, photographed from above (twin_plants.py field): ryegrass everywhere, poppies, St John's wort and camomile in drifts; two turned layers so that no repeat shows
        vec2 f1 = vec2(w.x, -w.y) / 6., f2 = vec2(w.y, w.x) / 6.7 + .37; float n1 = .5 + .5 * sin(w.x * .043 + 1.7 * sin(w.y * .031)) * sin(w.y * .052 + 2.1 * sin(w.x * .027)), n2 = smoothstep(.40, .60, .5 + .5 * sin(w.x * .19 + 2. * sin(w.y * .13)) * sin(w.y * .23 + 1.6 * sin(w.x * .11)));
        vec3 dg = mix(mix(texture2D(tR, f1).rgb, texture2D(tR, f2).rgb, n2), mix(texture2D(tF, f1).rgb, texture2D(tF, f2).rgb, n2), smoothstep(.36, .66, n1)) / vec3(.0584, .0787, .0249);
        vec3 ds = mix(texture2D(tSo, w / 3.1).rgb, texture2D(tSo, w.yx / 11.3).rgb, .4) / .5;
        mac = mix(mac * .92, mix(mac, dot(mac, vec3(.3, .6, .1)) * vec3(.80, 1.06, .40), .62) * .66, gre); diffuseColor.rgb = min(mac * mix(vec3(1.), mix(clamp(ds, .25, 2.2), max(dg, .2) * mix(vec3(.50, .60, .52), vec3(1.), smoothstep(6., 48., dist)), gre), .92 * smoothstep(520., 60., dist)), vec3(.82)) * (1. + .18 * (texture2D(tSo, w / 173.).g / .5 - 1.));`);
    };
    const o = this.ground = new THREE.Mesh(g, m); o.receiveShadow = true; this.eng.scene.add(o);
  }
  async mountains() {
    const [x0, z0, st, nx, nz] = this.d.far, p = [], idx = [], c = [], h = this.farH;
    for (let j = 0; j < nz; j++) { if (due()) await rest(); for (let i = 0; i < nx; i++) {
      const x = x0 + i * st, z = z0 + j * st, y = h[j * nx + i]; p.push(x, y - (x * x + z * z) / 12742000 * .87, z);
      const f = Math.min(1, Math.max(0, (y - 90) / 160)), q = Math.sin(x * .0013 + Math.cos(z * .0017) * 2) * .5 + .5; c.push(.20 - .135 * f + q * .02, .20 - .105 * f + q * .02, .115 - .07 * f);
      if (i < nx - 1 && j < nz - 1) { const k = j * nx + i; idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
    } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); pack(g);
    const hm = new THREE.MeshLambertMaterial({ vertexColors: true }), so = this.tex.soil; hm.onBeforeCompile = s => {               // woods and clearings on the slopes, instead of one smooth green
      s.uniforms.tSo = { value: so }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF; uniform sampler2D tSo;').replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q = vF.xz + vF.y * vec2(.7, -.5); float a = texture2D(tSo, q / 5200.).g, b = texture2D(tSo, q.yx / 1370.).g, c = texture2D(tSo, q / 310.).g, wd = smoothstep(.43, .55, a * .5 + b * .5); diffuseColor.rgb *= mix(vec3(1.34, 1.22, 1.05), vec3(.62, .70, .66), wd) * (.35 + .65 * c / .495);`); };
    const o = new THREE.Mesh(g, hm); o.frustumCulled = false; this.eng.far.add(o);
  }
  async roads() {
    const R = this.d.roads, near = new Map(), key = (x, z) => cell(Math.floor(x / 14), Math.floor(z / 14)), lines = R.map(([c, q, one]) => { const o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return [c, dense(o, 6), one]; });
    this.lines = lines; lines.forEach(([c, l, one], id) => { if (c !== 8) for (const p of l) { const k = key(...p); if (!near.has(k)) near.set(k, []); near.get(k).push([p[0], p[1], CLS[c] / 2, id, c === 9 ? 6 : c, one]); } });
    const other = (x, z, id, gap, upto = 7) => { const a = Math.floor(x / 14), b = Math.floor(z / 14); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const Q = near.get(cell(a + i, b + j)); if (Q) for (let n = 0; n < Q.length; n++) { const q = Q[n]; if (q[3] !== id && q[4] <= upto && Math.hypot(q[0] - x, q[1] - z) < q[2] + gap) return true; } } return false; };
    this.roadAt = (x, z) => { const a = Math.floor(x / 14), b = Math.floor(z / 14); let r = null, m = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of near.get(cell(a + i, b + j)) || []) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) { m = d; r = q; } } return r; };
    this.nearRoad = (x, z, gap) => other(x, z, -1, gap);
    const bufs = { asphalt: B(), gravel: B(), walk: B() };
    for (const [id, [c, l]] of lines.entries()) { if (due()) await rest();
      if (l.length < 2) continue; const w = CLS[c] / 2, b = c < 7 || c === 9 ? bufs.asphalt : bufs.gravel, y = RY[c] + (id % 7) * .002, n = normals(l); let s = 0; const col = w > 3.2 ? [-1, -.5, 0, .5, 1] : [-1, 0, 1];
      const base = b.p.length / 3;
      l.forEach((p, i) => { if (i) s += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); const j = other(p[0], p[1], id, 2.5, Math.max(c, 5)) ? 1 : 0;
        for (const k of col) { const x = p[0] + n[i][0] * k * w, z = p[1] + n[i][1] * k * w; b.p.push(x, this.H(x, z) + y - Math.abs(k) * w * .012, z); b.n.push(0, 1, 0); b.u.push(k * w, s); b.a.push(w, c, j, id % 13); } });
      const m = col.length; for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < m - 1; k++) { const v = base + i * m + k; b.i.push(v, v + 1, v + m, v + 1, v + m + 1, v + m); }
      const city = l[0][1] < -5200; if (LIGHT && city) continue; if (c > 5 || !(city || (c >= 4 && Math.hypot(...l[0]) < (LIGHT ? 1000 : 1900)))) continue;
      const W = city ? 2.6 : 1.4, q = bufs.walk;
      for (const sd of [-1, 1]) for (let i = 0; i < l.length - 1; i++) {
        const mid = [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2], nm = n[i], cx = mid[0] + nm[0] * sd * (w + W / 2), cz = mid[1] + nm[1] * sd * (w + W / 2); if (other(cx, cz, id, W / 2 - .2, 6) || (!city && !this.home(cx, cz, 16))) continue;
        const prof = [[w, 0], [w, .15], [w + .16, .15], [w + W, .15], [w + W + .55, -.25]];
        for (let k = 0; k < 4; k++) { const v = q.p.length / 3; for (const [e, f] of [[i, k], [i, k + 1], [i + 1, k], [i + 1, k + 1]]) { const P = l[e], N = n[e], o = prof[f][0] * sd, x = P[0] + N[0] * o, z = P[1] + N[1] * o; q.p.push(x, this.H(x, z) + y + prof[f][1], z); if (k === 0) q.n.push(-N[0] * sd, 0, -N[1] * sd); else if (k === 3) q.n.push(0, 1, 0); else q.n.push(0, 1, 0); q.u.push(prof[f][0] + prof[f][1], (i + (e - i)) * 6); q.a.push(k < 2 ? 1 : 0, k === 3 ? 1 : 0, 0, 0); }
          if (sd > 0) q.i.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); else q.i.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
      }
    }
    for (const [i, [c, q]] of unpack(this.d.streets).entries()) { if (due()) await rest();       // streets seen from the helicopter only: two edges, no kerbs
      const l = []; for (let k = 0; k < q.length; k += 2) l.push([q[k], q[k + 1]]); const w = CLS[c] / 2, n = normals(l), b = bufs.asphalt; let s = 0;
      l.forEach((p, k) => { if (k) s += Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]); for (const e of [-w, w]) { const x = p[0] + n[k][0] * e, z = p[1] + n[k][1] * e; b.p.push(x, this.H(x, z) + RY[c] + .22, z); b.n.push(0, 1, 0); b.u.push(e, s); b.a.push(w, c, 0, i % 13); } if (k) { const v = b.p.length / 3; b.i.push(v - 4, v - 3, v - 2, v - 3, v - 1, v - 2); } });
    }
    const T = this.tex, pars = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; varying vec4 vR; varying vec2 vM; varying vec2 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR; vM = uv; vWp = position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vR; varying vec2 vM; varying vec2 vWp; uniform sampler2D tS;
        float bx(float x, float a, float b){ float f = fwidth(x) + 1e-4; return smoothstep(a - f, a + f, x) * (1. - smoothstep(b - f, b + f, x)); }`); };
    const asph = new THREE.MeshStandardMaterial({ map: T.asphalt, normalMap: T.asphalt_n, normalScale: new THREE.Vector2(.5, .5), roughness: .88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    asph.onBeforeCompile = s => { pars(s); s.uniforms.tS = { value: T.soil }; s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vWp0 / 2.6; vNormalMapUv = vMapUv;'.replace('vWp0', 'position.xz'));
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float x = vM.x, y = vM.y, w = vR.x, c = vR.y; float big = texture2D(tS, vWp / 31.).g / .5, mid = texture2D(tS, vWp / 7.3 + vR.w).g / .5;
        diffuseColor.rgb *= 1.05 * mix(.82, 1.22, clamp(big * .6 + mid * .4 - .35, 0., 1.)) * (1. + .05 * vR.w / 13.);
        float lane = w * .5, tr = exp(-pow((abs(abs(x) - lane) - .78) * 2.4, 2.)); diffuseColor.rgb *= 1. + tr * .16; roughnessFactor0 = .92 - tr * .22;
        float patchy = step(.86, fract(sin(dot(floor(vec2(x / 2.4 + 9., y / 7.)), vec2(12.9, 78.2)) + vR.w) * 4375.5)); diffuseColor.rgb *= 1. - patchy * .22;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .145, .12), smoothstep(w - .55, w, abs(x)) * .55 * clamp(mid, 0., 1.));
        float keep = (1. - vR.z) * smoothstep(.35, .62, mid * .5 + .35), ln = 0.;
        if (c < 4.5) { ln = max(bx(abs(x), .0, .065) * step(.0, sin(y * .698)), bx(abs(x), w - .42, w - .30)); if (c < 2.5) ln = max(ln, bx(abs(x), 2.7, 2.8) * step(.2, sin(y * 1.05))); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62), ln * keep * .82);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughnessFactor0;').replace('void main() {', 'float roughnessFactor0 = .9;\nvoid main() {'); };
    const grav = new THREE.MeshStandardMaterial({ map: T.gravel, normalMap: T.gravel_n, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, depthWrite: false });
    grav.onBeforeCompile = s => { pars(s); s.uniforms.tS = { value: T.soil }; s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = position.xz / 2.2; vNormalMapUv = vMapUv;');
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float x = abs(vM.x), n = texture2D(tS, vWp / 5.).g / .5, rut = exp(-pow((x - .82) * 2.6, 2.)); diffuseColor.rgb *= mix(vec3(.52, .46, .36), vec3(.74, .66, .54), rut) * (.7 + .3 * n);
        diffuseColor.a = smoothstep(vR.x, vR.x - .7, x + (n - 1.) * .5) * mix(.55, 1., max(rut, smoothstep(.3, .6, x) * .7));`); };
    const walk = new THREE.MeshStandardMaterial({ map: T.paving, normalMap: T.paving_n, roughness: .95 });
    walk.onBeforeCompile = s => { pars(s); s.uniforms.tS = { value: T.soil }; s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = position.xz / 2.; vNormalMapUv = vMapUv;');
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb * .9, vec3(.42, .41, .39) * (.75 + .25 * texture2D(tS, vWp / 2.).g * 2.), step(.5, vR.x)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.21, .20, .13), step(.5, vR.y)) * (.8 + .2 * texture2D(tS, vWp / 13.).g * 2.);`); };
    for (const [k, m] of [['asphalt', asph], ['gravel', grav], ['walk', walk]]) { const o = new THREE.Mesh(pack(geo(bufs[k])), m); o.receiveShadow = true; o.renderOrder = k === 'gravel' ? 1 : 0; this.eng.scene.add(o); await rest(); }
  }
  async buildings() {
    const cells = new Map(), roofs = new Map(), flats = new Map(), get = (m, x, z) => { const k = Math.floor(x / 420) + ',' + Math.floor(z / 420); if (!m.has(k)) m.set(k, B()); return m.get(k); };
    const route = this.d.route, onRoute = (x, z) => { let m = 1e9; for (let i = 0; i < route.length; i += 12) m = Math.min(m, Math.hypot(route[i] - x, route[i + 1] - z)); return m; };
    this.solids = []; this.balcony = []; this.small = [];                // small: lamps, poles, wires and balconies, left out when seen from high up
    const seen = this.d.buildings.length, all = [...this.d.buildings, ...unpack(this.d.city).map(([h, q]) => [h / 10, q[1] < -5200 ? 1 : 0, 0, q])]; for (let id = 0; id < all.length; id++) { let [h, city, A, q] = all[id]; if (due()) await rest();
      const r = rnd(id * 977 + 13), P = []; for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]); let ar = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; ar += a[0] * b[1] - b[0] * a[1]; }); if (ar < 0) P.reverse(); A ||= Math.abs(ar) / 2;
      const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cz = P.reduce((s, p) => s + p[1], 0) / P.length, ys = P.map(p => this.H(p[0], p[1])), y0 = Math.min(...ys) - .6, yb = ys.reduce((a, b) => a + b) / P.length;
      const box = obb(P), rect = Math.abs(ar) / 2 / (box.w * box.l), big = A > 900 && h < 11 && cz > -6900, hip = !big && ((!city && A < 460) || (city && h < 11 && A < 330 && r() < .8)) && rect > .74, type = big ? 3 : h > 14.5 ? 2 : city ? 1 : 0, dist = id < seen ? onRoute(cx, cz) : 1e9;
      const fl = type === 3 ? 4.5 : 2.95, H = type === 3 ? h : Math.max(1, Math.round(h / fl)) * fl + .35, top = yb + H + (hip ? 0 : .5), seed = r(), W = get(cells, cx, cz); this.solids.push([cx, cz, Math.max(box.l, box.w) / 2]);
      P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .4) return; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, bay0 = 2.5 + seed * 1.2, n = Math.floor((L - .5) / bay0), bay = n > 0 ? L / n : 0, v = W.p.length / 3;
        for (let k = 0; k < 4; k++) { const p = k & 1 ? b : a, y = k > 1 ? top : y0; W.p.push(p[0], y, p[1]); W.n.push(nx, 0, nz); W.u.push(k & 1 ? L : 0, y - yb); W.a.push(seed, H, type, bay); }
        W.i.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
        if ((type === 1 || type === 2) && dist < 130 && n > 1 && h > 8.5) { const off = r() < .5 ? 0 : 1, every = seed < .4 ? 2 : 3; if (r() < .75) for (let k = off; k < n; k += every) for (let f = 1; f < Math.round(h / fl); f++) this.balcony.push([a[0] + (b[0] - a[0]) * (k + .5) / n + nx * .55, yb + f * fl + .02, a[1] + (b[1] - a[1]) * (k + .5) / n + nz * .55, Math.atan2(nx, nz), Math.min(bay * .92, 3.1), r(), seed]); }
      });
      if (hip) { const F = get(roofs, cx, cz), o = .55, l = box.l / 2 + o, w = box.w / 2 + o, rise = w * (.42 + seed * .1), rid = Math.max(l - w, 0), e = top - .02, u = box.u, C = (a, b, y) => [box.c[0] + u[0] * a - u[1] * b, y, box.c[1] + u[1] * a + u[0] * b];
        const E = [C(-l, -w, e), C(l, -w, e), C(l, w, e), C(-l, w, e)], R = [C(-rid, 0, e + rise), C(rid, 0, e + rise)], face = (pts, ax) => { const a = new THREE.Vector3(...pts[0]), n = new THREE.Vector3(...pts[2]).sub(a).cross(new THREE.Vector3(...pts[1]).sub(a)).normalize(); if (n.y < 0) n.negate(); const v = F.p.length / 3, s = Math.hypot(rise, w); pts.forEach((p, i) => { F.p.push(...p); F.n.push(n.x, n.y, n.z); const al = (p[0] - box.c[0]) * ax[0] + (p[2] - box.c[1]) * ax[1]; F.u.push(al, (p[1] - e) / rise * s); F.a.push(seed, 0, 0, 0); }); F.i.push(v, v + 2, v + 1); if (pts.length > 3) F.i.push(v, v + 3, v + 2); };
        face([E[0], E[1], R[1], R[0]], u); face([E[2], E[3], R[0], R[1]], u); face([E[1], E[2], R[1]], [-u[1], u[0]]); face([E[3], E[0], R[0]], [-u[1], u[0]]);
        const v = F.p.length / 3; for (const p of E) { F.p.push(p[0], e - .12, p[2]); F.n.push(0, -1, 0); F.u.push(0, 0); F.a.push(seed, 1, 0, 0); } F.i.push(v, v + 1, v + 2, v, v + 2, v + 3);
      } else { const F = get(flats, cx, cz), c = P.map(p => new THREE.Vector2(p[0], p[1])), v = F.p.length / 3; for (const p of P) { F.p.push(p[0], top - .45, p[1]); F.n.push(0, 1, 0); F.u.push(p[0], p[1]); F.a.push(seed, 0, 0, 0); } for (const t of THREE.ShapeUtils.triangulateShape(c, [])) F.i.push(v + t[0], v + t[2], v + t[1]); }
    }
    const T = this.tex, common = s => { s.uniforms.tS = { value: T.soil }; s.uniforms.night = this.night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; varying vec4 vR; varying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR; vM = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vR; varying vec2 vM; uniform sampler2D tS; uniform float night; float h1(float n){ return fract(sin(n * 91.345 + 47.853) * 43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float bx(float x, float a, float b){ float f = fwidth(x) * .7 + 1e-4; return smoothstep(a - f, a + f, x) * (1. - smoothstep(b - f, b + f, x)); } float rf, gl; vec3 em;`); };
    this.night = { value: 0 };
    const wall = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide });
    wall.onBeforeCompile = s => { common(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
      float sd = vR.x, H = vR.y, ty = vR.z, bay = vR.w, u = vM.x, v = vM.y, fl = 2.95; rf = .92; gl = 0.; em = vec3(0.);
      float pk = h1(sd * 17.); vec3 base = pk < .22 ? vec3(.62, .52, .36) : pk < .4 ? vec3(.68, .62, .52) : pk < .55 ? vec3(.55, .53, .50) : pk < .68 ? vec3(.66, .46, .33) : pk < .82 ? vec3(.72, .69, .62) : pk < .92 ? vec3(.50, .54, .46) : vec3(.48, .30, .22);
      vec2 cell = vec2(floor(u / max(bay, .1)), floor(v / fl)); float grime = texture2D(tS, vec2(u, v) / 9.).g / .5, streak = texture2D(tS, vec2(u / 1.3, v / 17.) + sd).g / .5;
      if (ty > 1.5 && ty < 2.5) { base = mix(vec3(.52, .50, .47), base, .35); float ins = h2(vec2(floor(cell.x / 2.), cell.y) + sd * 31.); if (ins > .6) base = ins > .9 ? vec3(.70, .58, .34) : ins > .8 ? vec3(.62, .66, .60) : ins > .7 ? vec3(.70, .52, .42) : vec3(.72, .70, .66); base *= 1. - .35 * max(bx(fract(v / fl), 0., .012), bx(fract(u / max(bay, .1)), 0., .012)); }
      if (ty > 2.5) { base = pk < .5 ? vec3(.60, .61, .62) : vec3(.42, .47, .52); base *= .9 + .1 * sin(u * 21.); }
      base *= mix(.72, 1.1, clamp(grime * .5 + streak * .3, 0., 1.)); base *= mix(.72, 1., smoothstep(0., .7, v)); 
      vec3 col = base; 
      if (v > H - .28) col = base * .8;
      if (bay > 1.2 && v > 0. && v < H - .4 && ty < 2.5) {
        float x = (fract(u / bay) - .5) * bay, y = mod(v, fl), r = h2(cell + sd * 57.), ww = mix(.55, .82, h1(sd * 5.)), y0 = .92, y1 = 2.38; bool shop = ty > .5 && cell.y < .5 && h1(sd * 7.7) > .35;
        if (r > .8 && !shop) { y0 = .12; ww = .8; } if (r < .07 && !shop) ww = 0.; if (shop) { ww = bay * .5 - .16; y0 = .32; y1 = 2.45; }
        float o = bx(x, -ww, ww) * bx(y, y0, y1), g = bx(abs(abs(x) - ww * .5), -1., ww * .5 - .055) * bx(y, y0 + .06, y1 - .06) * o; if (shop) g = bx(x, -ww + .06, ww - .06) * bx(y, y0 + .06, y1 - .06) * o;
        vec3 fr = h1(sd * 3.) > .3 ? vec3(.70) : vec3(.16, .10, .06), inn = mix(vec3(.012, .014, .016), vec3(.30, .28, .24), step(.55, r) * .55 * smoothstep(.0, .2, abs(x) / ww - .35 - r * .3)); if (shop) { float q = texture2D(tS, vec2(u / 5., v / 6.) + sd * 3.).g; inn = vec3(.030, .028, .026) + vec3(.14, .12, .10) * smoothstep(.45, .75, q) * smoothstep(2.3, .5, y) + .10 * smoothstep(1.9, 2.4, y) * h1(sd * 77.); g *= 1. - bx(fract(u / 1.55), .0, .04); }
        col = mix(col, base * .55, bx(x, -ww - .05, ww + .05) * bx(y, y0 - .1, y0) ); col = mix(col, fr, o); float dep = smoothstep(y1 - .25, y1, y) * .7; col = mix(col, inn * (1. - dep), g); gl = g; rf = mix(.9, .07, g);
        float lit = step(.45, h2(cell * 1.7 + sd * 91.)); em += g * lit * night * mix(vec3(1.5, .85, .38), vec3(1.2, 1.0, .75), h1(r)) * (.5 + .5 * r) * (shop ? 1.3 : 1.);
        if (shop && y > 2.5) { float si = h1(floor(u / (bay * 2.)) + sd * 13.); vec3 sg = si < .3 ? vec3(.55, .53, .48) : si < .5 ? vec3(.05, .055, .06) : si < .62 ? vec3(.36, .06, .04) : si < .74 ? vec3(.05, .13, .24) : si < .84 ? vec3(.07, .19, .11) : si < .92 ? vec3(.52, .36, .08) : base * .7; col = mix(col, sg, bx(y, 2.52, 2.90)); em += bx(y, 2.52, 2.90) * night * sg * .5; } }
      if (ty > 2.5 && v > H * .55 && v < H * .75) { float g = bx(fract(u / 1.6), .04, .96); col = mix(col, vec3(.03, .035, .04), g); rf = mix(.9, .1, g); gl = g; }
      diffuseColor.rgb = col;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rf;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += em;'); };
    const tile = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide });
    tile.onBeforeCompile = s => { common(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
      float r = fract(vM.y / .34), c = fract(vM.x / .23), far = smoothstep(90., 25., length(vViewPosition)); vec2 id = floor(vec2(vM.x / .23, vM.y / .34)); float n = h2(id + vR.x * 9.), st = texture2D(tS, vM / 4.).g / .5;
      vec3 a = vR.x < .75 ? mix(vec3(.36, .125, .062), vec3(.45, .19, .10), vR.x) : vec3(.20, .11, .085); diffuseColor.rgb = a * (.78 + .22 * st) * (1. + far * (.32 * (n - .5) + .30 * (sin(c * 6.283) * .5) - .55 * smoothstep(.16, 0., r))); if (vR.y > .5) diffuseColor.rgb = vec3(.30, .22, .15);`); };
    const flat = new THREE.MeshStandardMaterial({ roughness: .95, color: 0x8d8a84 });
    flat.onBeforeCompile = s => { common(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= .55 + .45 * texture2D(tS, vM / 11.).g * 2.;'); };
    for (const [m, mat] of [[cells, wall], [roofs, tile], [flats, flat]]) for (const b of m.values()) { const o = new THREE.Mesh(pack(geo(b), false, true), mat); o.castShadow = o.receiveShadow = true; this.eng.scene.add(o); if (due()) await rest(); }
    const bg = mergeGeometries([boxAt(1, .14, 1.1, 0, .07, 0), boxAt(1, .92, .07, 0, .6, .5), boxAt(.05, .92, 1.05, -.475, .6, 0), boxAt(.05, .92, 1.05, .475, .6, 0)]);
    const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ roughness: .85 }), this.balcony.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pal = [0xb9b2a4, 0x8f8a80, 0xa98a66, 0x5f6a66, 0xc4b79c, 0x7a5a46, 0xd0cabd];
    this.balcony.forEach((b, i) => { im.setMatrixAt(i, m4.compose(new THREE.Vector3(b[0], b[1], b[2]), q4.setFromAxisAngle(up, b[3]), new THREE.Vector3(b[4], 1, 1))); im.setColorAt(i, new THREE.Color(pal[Math.floor((b[5] < .25 ? b[5] * 4 : b[6]) * pal.length) % pal.length])); });
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.small.push(im); this.eng.scene.add(im);
  }
}
const boxAt = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const B = () => ({ p: new List(Float32Array), n: new List(Float32Array), u: new List(Float32Array), a: new List(Float32Array), i: new List(Uint32Array) });
const geo = b => { const g = new THREE.BufferGeometry(); g.setAttribute('position', b.p.take(3)); g.setAttribute('normal', b.n.take(3)); g.setAttribute('uv', b.u.take(2)); g.setAttribute('aR', b.a.take(4)); g.setIndex(b.i.index()); b.p = b.n = b.u = b.a = b.i = null; return g; };        // the lists it was made from can go
function dense(l, st) { const o = [l[0]]; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / st)); if (d < .05) continue; for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; }
function normals(l) { return l.map((p, i) => { const a = l[Math.max(i - 1, 0)], b = l[Math.min(i + 1, l.length - 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }); }
function obb(P) { let best = null; P.forEach((a, i) => { const b = P[(i + 1) % P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1) return; const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of P) { const s = p[0] * u[0] + p[1] * u[1], t = -p[0] * u[1] + p[1] * u[0]; a0 = Math.min(a0, s); a1 = Math.max(a1, s); b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
    const A = (a1 - a0) * (b1 - b0); if (!best || A < best.A) { const s = (a0 + a1) / 2, t = (b0 + b1) / 2; best = { A, l: a1 - a0, w: b1 - b0, u, c: [s * u[0] - t * u[1], s * u[1] + t * u[0]] }; if (best.w > best.l) { [best.l, best.w] = [best.w, best.l]; best.u = [-u[1], u[0]]; } } }); return best || { A: 1, l: 1, w: 1, u: [1, 0], c: P[0] }; }
