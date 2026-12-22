// Trees, hedges and grass. Leaves are photographed sprays (ambientCG) on cards; far trees are pictures of the near ones.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U } from './engine.js';
import { rnd } from './world.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LEAF_LIGHT = THREE.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
  'float nl0 = dot( geometryNormal, directLight.direction ); float bk = pow( saturate( - dot( geometryViewDir, directLight.direction ) ), 3. ); vec3 dotNL = vec3( saturate( nl0 * .72 + .28 ) ) + vec3( .72, .86, .25 ) * ( .17 * saturate( - nl0 ) + bk * .34 );');

export function leafMaterial(map, size, wind = 1) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true, alphaToCoverage: true });
  m.onBeforeCompile = s => { s.uniforms.uT = U.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz; float wv = sin(uT * 1.4 + ip.x * .31 + ip.z * .17 + position.y * .6) + .5 * sin(uT * 3.7 + ip.x + position.x * 2. + position.y * 3.); transformed.xz += vec2(.7, .4) * wv * .012 * ${wind.toFixed(2)} * position.y; 
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', LEAF_LIGHT).replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n vec2 ts = vMapUv * vec2(${size[0].toFixed(1)}, ${size[1].toFixed(1)}); float lod = max(0., .5 * log2(max(dot(dFdx(ts), dFdx(ts)), dot(dFdy(ts), dFdy(ts))))); diffuseColor.a *= 1. + lod * .20;`); };
  return m;
}
class Cards {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  add(c, x, y, nrm, col, uv) { const v = this.p.length / 3; for (const [a, b, s, t] of [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [1, 1, 1, 1]]) { this.p.push(c.x + x.x * a + y.x * b, c.y + x.y * a + y.y * b, c.z + x.z * a + y.z * b); this.n.push(nrm.x, nrm.y, nrm.z); this.c.push(...col); this.u.push(uv[0] + (uv[2] - uv[0]) * s, uv[1] + (uv[3] - uv[1]) * t); } this.i.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
function limb(pts, r0, r1, sides) {
  const p = [], n = [], u = [], idx = []; let s = 0;
  pts.forEach((c, i) => { const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], d = b.clone().sub(a).normalize(), x = V(d.y, -d.x + .01, .3).cross(d).normalize(), y = d.clone().cross(x), r = r0 + (r1 - r0) * i / (pts.length - 1); if (i) s += c.distanceTo(pts[i - 1]);
    for (let k = 0; k <= sides; k++) { const t = k / sides * 6.2832, q = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)); p.push(c.x + q.x * r, c.y + q.y * r, c.z + q.z * r); n.push(q.x, q.y, q.z); u.push(k / sides * Math.max(1, Math.round(r0 * 6)), s / 1.2); } });
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); return g;
}
// every species at its own true height; o: h height, b where the crown starts, r crown radius, lumps, cards, s card half-size
const KINDS = [{ h: 8.5, b: .26, r: 3.1, lumps: 17, cards: 1500, s: .40 }, { h: 9, b: .2, r: 2.1, lumps: 17, cards: 1350, s: .38 }, { h: 3.4, b: .3, r: 1.5, lumps: 11, cards: 800, s: .25 }, { h: 8.5, conifer: 1, r: 1.8, cards: 1300 }, { h: 1.5, vine: 1, r: .75, cards: 70, s: .2 }];
function grow(o, seed, lod) {
  const r = rnd(seed), wood = [], L = new Cards(), k = lod ? .12 : 1, big = lod ? 2.05 : 1;
  if (o.conifer) { wood.push(limb([V(0, 0, 0), V(0, o.h * .5, 0), V(0, o.h * .98, 0)], .15, .02, lod ? 4 : 7)); const n = Math.floor(o.cards * k);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = o.h * (.07 + .92 * t), R = o.r * Math.pow(1 - t, .85) * (.55 + .55 * r()) + .16, a = i * 2.39996 + r() * .5, d = V(Math.cos(a), -.22 - r() * .2 + t * .5, Math.sin(a)).normalize(), side = V(-Math.sin(a), 0, Math.cos(a)), w = (R * .30 + .10) * big, row = i % 3, up = d.clone().cross(side);
      const c = V(0, y, 0).addScaledVector(d, R * .5), sd = side.clone().multiplyScalar(w * Math.cos(r() * 1.2 - .6)).addScaledVector(up, w * (r() - .5) * .9), sh = .55 + .5 * r(); L.add(c, d.clone().multiplyScalar(R * .52), sd, V(d.x, .55, d.z).normalize(), [sh * .8, sh * .95, sh * .72], [1, 1 - (row + 1) / 3, 0, 1 - row / 3]); }
    return { wood: mergeGeometries(wood), leaves: L.geo(), S: o.h * 1.04 }; }
  if (o.vine) { wood.push(limb([V(0, 0, 0), V(.03, .8, 0)], .04, .025, 4)); for (let i = 0; i < o.cards * (lod ? .3 : 1); i++) { const x = (r() - .5) * 2.4, y = .65 + r() * .9, z = (r() - .5) * .5, n = V(z * .5, .5, z * 3).normalize(), a = r() * 6.28, q = o.s * (.7 + .6 * r()) * (lod ? 1.7 : 1), sh = .6 + .6 * r() * y; L.add(V(z, y, x), V(Math.cos(a) * .3 * q, Math.sin(a) * q, Math.cos(a) * q), V(.2 * q, Math.cos(a) * q, -Math.sin(a) * q), V(n.z, n.y, n.x), [sh, sh, sh * .7], [i % 2 * .5, 0, i % 2 * .5 + .5, 1]); } return { wood: mergeGeometries(wood), leaves: L.geo(), S: 2.6 }; }
  const c0 = V((r() - .5) * .3, o.h * (o.b + 1) / 2, (r() - .5) * .3), ry = o.h * (1 - o.b) / 2, R0 = o.h * .02 + .02, top = V(c0.x * 1.5, o.h * .8, c0.z * 1.5), trunk = [V(0, -.1, 0), V(r() * .12, o.h * o.b * .6, r() * .12), V(c0.x * .6, o.h * o.b * 1.5, c0.z * .6), top], T = new THREE.CatmullRomCurve3(trunk);
  wood.push(limb(T.getPoints(lod ? 3 : 8), R0, R0 * .25, lod ? 4 : 8)); const lumps = [];
  for (let i = 0; i < o.lumps; i++) { const y = 1 - (i + .5) / o.lumps * 1.86, a = i * 2.39996 + r(), q = Math.sqrt(Math.max(0, 1 - y * y)), m = .60 + r() * .18, p = V(c0.x + Math.cos(a) * q * o.r * m, c0.y + y * ry * m, c0.z + Math.sin(a) * q * o.r * m); lumps.push([p, o.r * (.36 + r() * .17), .78 + r() * .4]);
    if (!lod || i % 2) { const s = T.getPoint(Math.min(.95, Math.max(.36, (p.y - ry * .55) / o.h))), md = s.clone().lerp(p, .5); md.y -= .15 * o.r * .3; wood.push(limb(new THREE.QuadraticBezierCurve3(s, md, p).getPoints(lod ? 1 : 4), R0 * .42, R0 * .08, lod ? 3 : 5)); if (!lod) for (let j = 0; j < 3; j++) { const e = p.clone().add(V(r() - .5, r() * .7 - .15, r() - .5).multiplyScalar(o.r * .7)); wood.push(limb([md.clone().lerp(p, .4 + r() * .5), e], R0 * .12, .006, 3)); } } }
  const n = o.cards * k; for (let i = 0; i < n; i++) { const [p, R, tint] = lumps[i % o.lumps], d = V(r() - .5, r() - .42, r() - .5).normalize(), c = p.clone().addScaledVector(d, R * (.55 + .5 * r())), out = c.clone().sub(c0).divide(V(o.r, ry, o.r)), len = Math.min(1, out.length()), nr = d.clone().multiplyScalar(.75).add(out.normalize().multiplyScalar(.6)).add(V(0, .28, 0)).normalize(), f = d.clone().add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(1.5)).normalize(), x = f.clone().cross(V(.2, 1, .1)).normalize(), y = x.clone().cross(f), a = r() * 6.28, q = o.s * (.7 + .6 * r()) * big;
    const X = x.clone().multiplyScalar(Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q), Y = x.clone().multiplyScalar(-Math.sin(a) * q).addScaledVector(y, Math.cos(a) * q), sh = tint * (.42 + .62 * len * len) * (.82 + .2 * (c.y / o.h)) * (.88 + .24 * r()); L.add(c, X, Y, nr, [sh, sh, sh * .85], [i % 2 * .5, 0, i % 2 * .5 + .5, 1]); }
  return { wood: mergeGeometries(wood), leaves: L.geo(), S: Math.max(o.h * 1.04, o.r * 2.25) };
}
export class Trees {
  constructor(eng, tex) {
    this.eng = eng; this.leaf = leafMaterial(tex.leaves, [2048, 1024]); this.con = leafMaterial(tex.conifer, [512, 512], .5); this.bark = new THREE.MeshLambertMaterial({ map: tex.bark });
    this.kinds = KINDS.map((o, i) => ({ o, near: grow(o, 11 + i * 7, 0), mid: grow(o, 11 + i * 7, 1), leaf: o.conifer ? this.con : this.leaf })); this.bake();
  }
  bake() {
    const N = this.kinds.length, C = 384, rt = this.atlas = new THREE.WebGLRenderTarget(C * N, C, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4 }), r = this.eng.renderer, s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, 0, .1, 60);
    r.setRenderTarget(rt); r.setClearColor(0x2c3a16, 0); r.autoClear = false; r.clear();
    this.kinds.forEach((k, i) => { s.clear(); s.add(new THREE.Mesh(k.near.leaves, new THREE.MeshBasicMaterial({ map: k.leaf.map, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true })), new THREE.Mesh(k.near.wood, new THREE.MeshBasicMaterial({ map: this.bark.map }))); const S = k.near.S; Object.assign(cam, { left: -S / 2, right: S / 2, top: S, bottom: 0 }); cam.position.set(0, 0, 30); cam.updateProjectionMatrix(); rt.viewport.set(i * C, 0, C, C); rt.scissor.set(i * C, 0, C, C); rt.scissorTest = true; r.setRenderTarget(rt); r.render(s, cam); });
    r.setRenderTarget(null); r.setClearColor(0, 1);
  }
  plant(list) {                                                        // [x, y, z, height, kind, tint]
    this.list = list; this.cells = new Map(); list.forEach((t, i) => { const k = Math.floor(t[0] / 40) + ',' + Math.floor(t[2] / 40); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(i); });
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 2);
    list.forEach((t, i) => { const k = this.kinds[t[4]]; a.set([t[0], t[1], t[2], t[3] / k.o.h * k.near.S], i * 4); b.set([t[4], t[5]], i * 2); }); g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = list.length;
    this.uC = { value: V(0, 0, 0) }; this.uR = { value: 0 };
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { tA: { value: this.atlas.texture }, uC: this.uC, uR: this.uR, sunDir: U.sunDir, sun: U.sun, amb: U.amb, fogC: U.fog, fogK: U.fogK }, vertexShader: `attribute vec4 aP; attribute vec2 aK; uniform vec3 uC; uniform float uR; varying vec2 vU; varying vec3 vN; varying float vD, vT, vY;
      void main(){ vec3 c = aP.xyz; if (distance(c.xz, uC.xz) < uR) { gl_Position = vec4(2., 2., 2., 1.); return; } vec3 f = normalize(cameraPosition - (c + vec3(0., aP.w * .5, 0.))), r = normalize(cross(vec3(0., 1., 0.), f)), up = normalize(mix(vec3(0., 1., 0.), cross(f, r), smoothstep(.25, .8, f.y)));
        float mir = fract(c.x * 7.31) > .5 ? 1. : -1.; vec3 p = c + (r * position.x * mir + up * position.y) * aP.w; vN = normalize(r * position.x * mir * 1.7 + vec3(0., 1., 0.) * (position.y - .42) * 1.5 + f * .55); vU = vec2((aK.x + clamp(uv.x, .01, .99)) / ${this.kinds.length}., uv.y); vT = aK.y; vY = position.y; vec4 mv = viewMatrix * vec4(p, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D tA; uniform vec3 sunDir, sun, amb, fogC; uniform float fogK; varying vec2 vU; varying vec3 vN; varying float vD, vT, vY;
      void main(){ vec4 t = texture2D(tA, vU); t.a *= 1. + smoothstep(80., 900., vD) * .8; t.a = smoothstep(.38, .38 + max(fwidth(t.a), .05), t.a); if (t.a < .03) discard; float nl = dot(normalize(vN), sunDir); vec3 a = t.rgb * vT; vec3 c = a * (sun * (clamp(nl * .75 + .22, 0., 1.) * .85 + .05) + amb * (.55 + .5 * vY)); c = mix(c, fogC, 1. - exp(-fogK * vD)); gl_FragColor = vec4(c, t.a); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; this.eng.scene.add(o);
    this.lods = this.kinds.map(k => ['near', 'mid'].map((n, j) => { const cap = j ? 1500 : 160, mk = (geo, mat) => { const im = new THREE.InstancedMesh(geo, mat, cap); im.count = 0; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.eng.scene.add(im); return im; }; const l = mk(k[n].leaves, k.leaf), w = mk(k[n].wood, this.bark); l.setColorAt(0, new THREE.Color(1, 1, 1)); return { l, w, cap }; }));
  }
  update(cam, high) {
    if (this.last && this.last.distanceTo(cam) < 3 && this.high === high) return; this.last = cam.clone(); this.high = high; const R1 = high ? 0 : 135, R0 = 34; this.uC.value.copy(cam); this.uR.value = R1; const n = this.kinds.map(() => [0, 0]), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color();
    if (!high) { const a = Math.floor((cam.x - R1) / 40), b = Math.floor((cam.x + R1) / 40), d = Math.floor((cam.z - R1) / 40), e = Math.floor((cam.z + R1) / 40);
      for (let i = a; i <= b; i++) for (let j = d; j <= e; j++) for (const t of this.cells.get(i + ',' + j) || []) { const T = this.list[t], r = Math.hypot(T[0] - cam.x, T[2] - cam.z); if (r >= R1) continue; const k = T[4], l = r < R0 && n[k][0] < 160 ? 0 : 1, o = this.lods[k][l]; if (n[k][l] >= o.cap) continue; const s = T[3] / this.kinds[k].o.h; m.compose(V(T[0], T[1], T[2]), q.setFromAxisAngle(up, k === 4 ? .35 : T[0] * 3.7), V(s, s, s)); const x = n[k][l]++; o.l.setMatrixAt(x, m); o.w.setMatrixAt(x, m); o.l.setColorAt(x, c.setRGB(T[5], T[5], T[5] * .95)); } }
    this.lods.forEach((k, i) => k.forEach((o, l) => { o.l.count = o.w.count = n[i][l]; o.l.instanceMatrix.needsUpdate = o.w.instanceMatrix.needsUpdate = o.l.instanceColor.needsUpdate = true; })); return true;
  }
}
// clipped hedges and round shrubs as shells of leaves over a dark core
export function foliage(group, tex, boxes, balls) {
  const mat = leafMaterial(tex.leaves, [2048, 1024], .12), core = new THREE.MeshLambertMaterial({ color: 0x2e3a1a, map: tex.grass }), L = new Cards(), r = rnd(5), geos = [];
  const put = (p, n, s, t) => { const f = n.clone().add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(1.3)).normalize(), x = f.clone().cross(V(.13, 1, .21)).normalize(), y = x.clone().cross(f), a = r() * 6.28, q = s * (.7 + .6 * r()); L.add(p, x.clone().multiplyScalar(Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q), x.clone().multiplyScalar(-Math.sin(a) * q).addScaledVector(y, Math.cos(a) * q), n.clone().add(V(0, .35, 0)).normalize(), t, [L.i.length % 4 ? .5 : 0, 0, L.i.length % 4 ? 1 : .5, 1]); };
  for (const [x0, z0, x1, z1, h, y0 = 0, vine] of boxes) { const w = x1 - x0, d = z1 - z0, dens = vine ? 110 : 150; if (!vine) geos.push(new THREE.BoxGeometry(Math.max(w - .16, .05), h - .1, Math.max(d - .16, .05)).translate((x0 + x1) / 2, y0 + (h - .1) / 2, (z0 + z1) / 2));
    const face = (n, a, f) => { for (let i = 0; i < a * dens; i++) { const [x, y, z] = f(r(), r()); if (vine && Math.min(x - x0, x1 - x, z - z0, z1 - z) < .75 * Math.abs(Math.sin(x * 2.9 + z * 1.7) * Math.cos(z * 2.1 - x * 1.3)) - .04) continue; const sh = (.50 + .5 * y / h) * (.75 + .4 * r()); put(V(x, y + y0, z), n, vine ? .11 : .092, [sh * .86, sh * .95, sh * .66]); } };
    face(V(0, 1, 0), w * d * 1.3, (a, b) => [x0 + a * w, h - .06 + r() * .07, z0 + b * d]); face(V(0, 0, 1), w * h, (a, b) => [x0 + a * w, b * h, z1 - .05 + r() * .05]); face(V(0, 0, -1), w * h, (a, b) => [x0 + a * w, b * h, z0 + .05 - r() * .05]); if (d > .2) { face(V(1, 0, 0), d * h, (a, b) => [x1 - .05, b * h, z0 + a * d]); face(V(-1, 0, 0), d * h, (a, b) => [x0 + .05, b * h, z0 + a * d]); } if (vine) { face(V(0, -.6, 0), w * d * .7, (a, b) => [x0 + a * w, -r() * .16, z0 + b * d]); for (let i = 0; i < (w + d) * 5; i++) { const a = r() < w / (w + d), s = r() < .5, x = a ? x0 + r() * w : s ? x0 : x1, z = a ? (s ? z0 : z1) : z0 + r() * d, L0 = .15 + r() * r() * .8; for (let q = 0; q < L0; q += .07) put(V(x + (r() - .5) * .07, y0 - q, z + (r() - .5) * .07), V(r() - .5, .2, r() - .5).normalize(), .07, [.62, .74, .44]); } } }
  for (const [x, z, R, t, y0 = 0] of balls) { geos.push(new THREE.SphereGeometry(R * .8, 8, 6).scale(1, .9, 1).translate(x, y0 + R * .62, z)); for (let i = 0; i < 900 * R * R + (y0 ? 26 : 90); i++) { const d = V(r() - .5, r() - .3, r() - .5).normalize(), sh = (.5 + .5 * d.y) * .5 + .5 * (.7 + .5 * r()); put(V(x, y0 + R * .66, z).addScaledVector(d, R * (.86 + .16 * r())), d, .078, [t[0] * sh, t[1] * sh, t[2] * sh]); } }
  const a = new THREE.Mesh(L.geo(), mat), b = new THREE.Mesh(mergeGeometries(geos), core); a.castShadow = b.castShadow = a.receiveShadow = true; group.add(a, b); return L.i.length / 3;
}
// blades that follow the walker; the mask says how tall the grass stands at every spot
export class Grass {
  constructor(eng, mask, world) { this.rings = [[52000, 12, .0042, 1], [46000, 48, .011, 1.15]].map(([n, S, w, k]) => {
    const g = new THREE.InstancedBufferGeometry(); const bp = [], bu = [], bi = [], br = rnd(8), N = 6; for (let b = 0; b < N; b++) { const v = b * 5; for (const [x, y] of [[-1, 0], [1, 0], [-.75, .5], [.75, .5], [0, 1]]) { bp.push(x, y, b / N); } const a = br() * 6.28, q = Math.sqrt(br()); for (let i = 0; i < 5; i++) bu.push(Math.cos(a) * q, Math.sin(a) * q, br() * 0 + b * 1.9, .72 + .5 * ((b * .37) % 1)); bi.push(v, v + 1, v + 2, v + 1, v + 3, v + 2, v + 2, v + 3, v + 4); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(bu, 4)); g.setIndex(bi); const a = new Float32Array(n * 4), r = rnd(n); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const dem = new THREE.DataTexture(world.h, world.d.nx, world.d.nz, THREE.RedFormat, THREE.FloatType); dem.minFilter = dem.magFilter = THREE.NearestFilter; dem.needsUpdate = true; const d = world.d;
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tM: { value: mask }, tH: { value: dem }, dm: { value: new THREE.Vector4(d.x0, d.z0, d.nx, d.nz) }, st: { value: d.step }, cam: { value: V(0, 0, 0) }, uT: U.time, sunDir: U.sunDir, sun: U.sun, amb: U.amb, fogC: U.fog, fogK: U.fogK, tS: { value: null } },
      vertexShader: `attribute vec4 aO, aB; uniform sampler2D tM, tH; uniform vec4 dm; uniform float st, uT; uniform vec3 cam; varying vec3 vC; varying float vY, vD; varying vec3 vN;
      float hh(ivec2 c){ return texelFetch(tH, clamp(c, ivec2(0), ivec2(dm.zw) - 1), 0).r; }
      float H(vec2 p){ vec2 u = (p - dm.xy) / st; ivec2 i = ivec2(floor(u)); vec2 f = fract(u); float a = hh(i), b = hh(i + ivec2(1, 0)), c = hh(i + ivec2(0, 1)), d = hh(i + 1); return f.x + f.y < 1. ? a + (b - a) * f.x + (c - a) * f.y : d + (c - d) * (1. - f.x) + (b - d) * (1. - f.y); }
      void main(){ vec2 p = aO.xy * ${S}.; p += floor((cam.xz - p) / ${S}. + .5) * ${S}.; vec4 M = texture2D(tM, p / 512. + .5); float site = step(.5, M.g), R = length(p - cam.xz) / ${(S / 2).toFixed(1)}, keep = smoothstep(1., .75, R); float h = M.r * (.55 + .75 * aO.z) * keep * ${k.toFixed(2)};
        if (M.r < .03 || (site < .5 && fract(aO.w * 17.3) > .35 + M.r)) { gl_Position = vec4(2., 2., 2., 1.); return; } h *= mix(1., .092, site) * aB.w; p += aB.xy * mix(${(w * 13).toFixed(3)}, ${(S / 420).toFixed(3)}, site); 
        float a = aO.w * 6.2832 + aB.z, y = position.y; vec2 d = vec2(cos(a), sin(a)), bend = d.yx * vec2(1., -1.) * (.35 * aO.z + .1) * h * y * y + vec2(.8, .5) * sin(uT * 1.8 + p.x * .8 + p.y * .5) * .10 * h * y * y; float w = ${w.toFixed(3)} * (site > .5 ? .75 : 1.) * (1. + R * 1.6);
        vec3 q = vec3(p.x + d.x * position.x * w + bend.x, H(p) + .035 * site + h * y, p.y + d.y * position.x * w + bend.y); vec3 dry = vec3(.30, .255, .115), gr = vec3(.105, .165, .035), lw = vec3(.082, .128, .032); vC = mix(mix(dry, gr, smoothstep(.2, .75, M.b + (aO.z - .5) * .35)), lw * (.8 + .5 * aO.z), site) * mix(.42 + .75 * y, .74 + .46 * y, site); vN = normalize(vec3(bend.x * 1.5, 1., bend.y * 1.5) + vec3(-d.y, 0., d.x) * .35); vY = y; vec4 mv = viewMatrix * vec4(q, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 sunDir, sun, amb, fogC; uniform float fogK; varying vec3 vC; varying float vY, vD; varying vec3 vN; void main(){ float nl = abs(dot(normalize(vN), sunDir)); vec3 c = vC * (sun * (.18 + .75 * nl) + amb); gl_FragColor = vec4(mix(c, fogC, 1. - exp(-fogK * vD)), 1.); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; eng.scene.add(o); return o; }); }
  update(cam, on) { for (const o of this.rings) { o.visible = on; o.material.uniforms.cam.value.copy(cam); } }
}
