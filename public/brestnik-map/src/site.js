// The plot itself, in the plan's own metres (x along the parcel from road 27.146, z across it), turned onto its real place.
import * as THREE from 'three';
import { foliage } from './plants.js';
import { rnd } from './world.js';
import { U } from './engine.js';

// name: [texture, metres per tile, colour if no texture, roughness, metalness, inside]
const MATS = { batten: ['batten', 1.6, 0, .75, 0], deck: ['deck', 1.6, 0, .8, 0], paver: ['concrete', 2.5, 0xffefd6, .85, 0], soffit: ['batten', 1.6, 0, .6, 0], parquet: ['parquet', 1.6, 0, .45, 0, 1], plaster: ['plaster', 2.2, 0, .92, 0], brick: ['brick', 4, 0, .92, 0], stone: ['stone', 3, 0, .9, 0], flags: ['flags', 3.2, 0, .9, 0], trim: ['stone', 3, 0, .85, 0], clay: [0, 1, 0x81543f, .8, 0], louvre: [0, 1, 0x322f2c, .5, .4], bark: ['bark', .8, 0, 1, 0], leaf_a: [0, 1, 0x4a6428, .6, 0], leaf_b: [0, 1, 0x6d8236, .6, 0], concrete: ['concrete', 2.5, 0, .85, 0], gravel: ['gravel', 1.5, 0, 1, 0], membrane: [0, 1, 0x55534f, .95, 0], metal: [0, 1, 0x1d1b19, .42, .6], steel: [0, 1, 0xa8a6a0, .3, 1], doorleaf: [0, 1, 0x1d2a26, .5, 0], planter: [0, 1, 0x35322d, .8, 0], cushion: [0, 1, 0xcdc3b0, .95, 0], sedum: ['grass', 1.3, 0xc9b98a, 1, 0],  pv: [0, 1, 0x070b14, .12, .3], sofa: [0, 1, 0x59615a, .95, 0, 1], linen: [0, 1, 0xb9ae9b, .95, 0, 1], curtain: [0, 1, 0xb8ae9e, .95, 0, 1], blind: [0, 1, 0x8d857a, .8, 0, 1], ceiling: [0, 1, 0xcfcac0, .95, 0, 1], wall_a: [0, 1, 0xc8bda8, .95, 0, 1], wall_b: [0, 1, 0xa9aa98, .95, 0, 1], wall_c: [0, 1, 0xb58f72, .95, 0, 1], tilefloor: [0, 1, 0x9a968d, .4, 0, 1] };
const near = (v, a, b) => v > Math.min(a, b) - 1e-3 && v < Math.max(a, b) + 1e-3;

export class Site {
  constructor(eng, data, tex, world) {
    this.eng = eng; this.tex = tex; this.s = data.site; this.g = new THREE.Group(); const b = world.d.bearing * Math.PI / 180; this.g.rotation.y = Math.PI / 2 - b; this.g.position.set(world.d.origin[0], .035, world.d.origin[1]); this.g.updateMatrixWorld(true); eng.scene.add(this.g);
    this.inv = this.g.matrixWorld.clone().invert(); this.solids = []; this.mats = {}; this.lamps = []; this.buf = {}; this.build(data.blocks);
  }
  toWorld(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.g.matrixWorld); }
  toPlan(v) { return v.clone().applyMatrix4(this.inv); }
  mat(n) {
    if (this.mats[n]) return this.mats[n]; let m; const T = this.tex;
    if (n === 'glass' || n === 'railglass') { m = new THREE.MeshStandardMaterial({ color: n === 'glass' ? 0x0a0d0e : 0x7d8f8c, roughness: .02, metalness: 0, transparent: true, opacity: n === 'glass' ? .30 : .10, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide });
      m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 4.); outgoingLight = totalDiffuse * diffuseColor.a + totalSpecular * (1. + fr * 5. + .9); diffuseColor.a = clamp(diffuseColor.a + .05 + fr * .75, 0., 1.);\n#include <opaque_fragment>'); }; this.glass = [...(this.glass || []), m]; }
    else if (n === 'frosted' || n === 'slit' || n === 'lamp') { m = new THREE.MeshStandardMaterial({ color: n === 'lamp' ? 0xfff1dc : 0xb9c4c0, roughness: .6, emissive: new THREE.Color(1, .72, .42), emissiveIntensity: 1 }); this.lamps.push([m, n === 'lamp' ? 2.2 : .25, n === 'lamp' ? 9 : 1.7]); }
    else { const [t, k, c, ro, me, ins] = MATS[n] || [0, 1, 0x888888, .9, 0]; const map = t ? T[t].clone() : null, nm = t && T[t + '_n'] ? T[t + '_n'].clone() : null; for (const x of [map, nm]) if (x) { x.repeat.set(1 / k, 1 / k); x.needsUpdate = true; }
      m = new THREE.MeshStandardMaterial({ map, normalMap: nm, color: c || 0xffffff, roughness: ro, metalness: me }); if (nm) m.normalScale.set(.7, .7); if (n === 'curtain' || n === 'linen' || n === 'louvre' || n.startsWith('leaf')) m.side = THREE.DoubleSide; if (ins) { this.inside = [...(this.inside || []), m]; m.emissive.copy(m.color); if (map) m.emissiveMap = map; } }
    return this.mats[n] = m;
  }
  box(m, x0, z0, x1, z1, y0, y1) {                                     // uv in metres on every face
    const b = this.buf[m] ||= { p: [], n: [], u: [], i: [] }, q = (P, n, U) => { const v = b.p.length / 3; P.forEach((a, i) => { b.p.push(...a); b.n.push(...n); b.u.push(...U[i]); }); b.i.push(v, v + 1, v + 2, v, v + 2, v + 3); };
    q([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0], [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]);
    if (y1 - y0 < .004) return; q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); q([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], [[x1, y0], [x0, y0], [x0, y1], [x1, y1]]);
    q([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], [[z1, y0], [z0, y0], [z0, y1], [z1, y1]]); q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
  }
  build(gltf) {
    const S = this.s.strip, W = this.s.W, L = this.s.L + S, T = this.tex; const model = gltf.scene; model.traverse(o => { if (!o.isMesh) return; const n = (o.material.name || '').replace(/^f_/, '').replace(/\.\d+$/, ''); o.material = this.mat(n); o.castShadow = !['glass', 'railglass', 'lamp', 'ceiling'].includes(n); o.receiveShadow = true; if (n === 'glass' || n === 'railglass') o.renderOrder = 5; }); this.g.add(model); this.model = model;
    const cvs = (w, f) => { const c = document.createElement('canvas'); c.width = c.height = w; f(c.getContext('2d'), w); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const pav = cvs(512, (g, w) => { const r = rnd(3); g.fillStyle = '#4d5a2c'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = `hsl(${75 + r() * 25},${35 + r() * 20}%,${16 + r() * 18}%)`; g.fillRect(r() * w, r() * w, 3, 7); } const n = 5, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 128 + r() * 26; g.strokeStyle = `rgb(${v},${v - 3},${v - 10})`; g.lineWidth = s * .26; g.strokeRect(i * s + s * .13, j * s + s * .13, s * .74, s * .74); } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,240'},.07)`; g.fillRect(r() * w, r() * w, 2, 2); } }); pav.repeat.set(2, 2);
    const tm = (t, k, o = {}) => { const m = t.clone(); m.repeat.set(1 / k, 1 / k); m.needsUpdate = true; return m; };
    this.mats.lawn = new THREE.MeshStandardMaterial({ map: tm(T.grass, 1.9), normalMap: tm(T.grass_n, 1.9), roughness: 1, color: 0xd6dcc0 }); this.mats.pavers = new THREE.MeshStandardMaterial({ map: pav, roughness: .95 }); this.mats.slab = new THREE.MeshStandardMaterial({ map: tm(T.flags, 3.2), normalMap: tm(T.flags_n, 3.2), roughness: .9 }); this.mats.asphalt = new THREE.MeshStandardMaterial({ map: tm(T.asphalt, 2.4), normalMap: tm(T.asphalt_n, 2.4), roughness: .9, normalScale: new THREE.Vector2(.5, .5) }); this.mats.mulch = new THREE.MeshStandardMaterial({ map: tm(T.mulch, 1.1), normalMap: tm(T.mulch_n, 1.1), roughness: 1 });
    this.box('lawn', 0, 0, L, W, -.6, 0); this.mats.verge = new THREE.MeshStandardMaterial({ map: tm(T.gravel, 1.6), normalMap: tm(T.gravel_n, 1.6), roughness: 1, color: 0xb9ad98 }); this.box('verge', -2.6, -.6, 0, 3, -.3, -.012); this.box('verge', -2.6, 6.5, 0, W + .4, -.3, -.012); this.box('concrete', -.1, 6.6, 0, W, -.3, .03); this.box('concrete', -.1, 0, 0, 3, -.3, .03); const hed = [], balls = [], trees = this.trees = []; const r = rnd(77), H = (x0, z0, x1, z1) => this.solids.push([x0, z0, x1, z1]);
    for (const [n, a, k] of this.s.calls) {
      if (n === 'asphalt') { this.box('asphalt', S + a[0] - S - 2.6, a[1], S + a[2], a[3], -.1, .022); for (const z of [a[3]]) this.box('concrete', S, z, S + a[2], z + .1, -.1, .05); }
      else if (n === 'grass_pavers') this.box('pavers', S + a[0], a[1], S + a[2], a[3], -.05, .026);
      else if (n === 'paving') this.box('slab', S + a[0], a[1], S + a[2], a[3], -.05, .03); else if (n === 'terrace') this.box('slab', S + a[0], a[1], S + a[2], a[3], -.05, .042);
      else if (n === 'rect') this.box('concrete', S + a[0], a[1], S + a[2], a[3], -.05, .036);
      else if (n === 'hedge') { const e = a[1] <= .01 || a[3] >= W - .01 || a[2] >= this.s.L - .01, h = e ? 1.8 : 1.1; if (a[2] - a[0] > .1 && a[3] - a[1] > .1) { hed.push([S + a[0], a[1], S + a[2], a[3], h]); H(S + a[0], a[1], S + a[2], a[3]); } }
      else if (n === 'shrubs') { this.box('mulch', S + a[0], a[1], S + a[2], a[3], -.05, .045); const lx = a[2] - a[0] > a[3] - a[1], len = lx ? a[2] - a[0] : a[3] - a[1], N = Math.max(1, Math.round(len / .62)); for (let i = 0; i < N; i++) { const t = (i + .5) / N, R = .24 + r() * .12, c = r(); balls.push([lx ? S + a[0] + t * len : S + (a[0] + a[2]) / 2 + (r() - .5) * .2, lx ? (a[1] + a[3]) / 2 + (r() - .5) * .25 : a[1] + t * len, R, c < .45 ? [.75, .95, .55] : c < .75 ? [1.05, 1.15, .95] : [1.25, .85, .75]]); } }
      else if (n === 'tree') { trees.push([S + a[0], a[1], (a[2] || 1.3) * 2.3 + 1.2, r() < .62 ? 5 : 6]); this.box('mulch', S + a[0] - .5, a[1] - .5, S + a[0] + .5, a[1] + .5, -.05, .03); H(S + a[0] - .12, a[1] - .12, S + a[0] + .12, a[1] + .12); }
      else if (n === 'fence') this.fence(a[0], k.gates || []); else if (n === 'table') this.table(S + a[0], a[1], a[2] || .42);
    }
    for (let x = S + 3; x < L - 2; x += 7.4) { if (this.s.bays.some(b => b[5] === 'side' && x > S + b[1] - .3 && x < S + b[3] + .6)) continue; this.box('metal', x - .05, 6.62, x + .05, 6.72, 0, .62); this.box('lampcap', x - .052, 6.618, x + .052, 6.722, .5, .57); }
    this.mats.lampcap = this.mat('lamp'); this.mats.wood = this.mat('batten');
    for (const [m, b] of Object.entries(this.buf)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i); const o = new THREE.Mesh(g, this.mat(m)); o.receiveShadow = true; o.castShadow = !['lawn', 'asphalt', 'slab', 'pavers', 'verge'].includes(m); this.g.add(o); }
    this.roof(hed, balls, r); this.leafCards = foliage(this.g, T, hed, balls); for (const b of this.s.blocks) H(S + b[0], b[1], S + b[2], b[3]);
    this.bays = this.s.bays.map((b, i) => ({ name: b[0], x: S + (b[1] + b[3]) / 2, z: (b[2] + b[4]) / 2, i }));
  }
  roof(hed, balls, r) {                                                // flat 3's garden on every roof: hedge between neighbours, flowers, sedum, vines, trees in pots
    const S = this.s.strip, [top, deck, ph] = this.s.roof, y = top + deck; this.roofs = this.s.roofs.map(R => ({ y, deck: [S + R.deck[0], R.deck[1], S + R.deck[2], R.deck[3]], solids: R.solids.map(b => [S + b[0], b[1], S + b[2], b[3]]) }));
    const FL = [[.8, .95, .55], [.95, .8, 1.35], [1.3, .85, .8], [1.05, 1.1, .85], [.9, .78, 1.3]], SE = [[.95, 1, .5], [1.2, .8, .5], [.75, .95, .55], [1.25, 1.1, .55]];
    for (const R of this.s.roofs) {
      for (const [x0, z0, x1, z1, h, g, k] of R.beds) { if (k === 'hedge') { hed.push([S + x0 + .03, z0 + .03, S + x1 - .03, z1 - .03, g, y + h]); continue; } const lx = x1 - x0 > z1 - z0, len = lx ? x1 - x0 : z1 - z0, N = Math.round(len / .3); for (let i = 0; i < N; i++) { const t = (i + .5) / N * len, q = (r() - .5) * .14; balls.push([S + (lx ? x0 + t : (x0 + x1) / 2 + q), lx ? (z0 + z1) / 2 + q : z0 + t, g * (.36 + r() * .2), FL[(r() * FL.length) | 0], y + h - .04]); } }
      for (const [x0, z0, x1, z1] of R.sedum) { const w = x1 - x0, d = z1 - z0, n = Math.round(w * d * (Math.min(w, d) > 1 ? 3 : 5.5)); for (let i = 0; i < n; i++) { const x = x0 + .1 + r() * (w - .2), z = z0 + .1 + r() * (d - .2), pv = x > R.pv[0] - .1 && x < R.pv[2] + .1 && z > R.pv[1] - .1 && z < R.pv[3] + .1; balls.push([S + x, z, pv ? .07 + r() * .04 : .10 + r() * r() * .17, SE[(r() * SE.length) | 0], top + .06]); } }
      for (const [x0, z0, x1, z1] of R.vines) hed.push([S + x0, z0, S + x1, z1, .2, y + ph - .04, 1]);
      for (const [x, z, h, k] of R.pots) this.trees.push([S + x, z, h, k ? 2 : 2, y + .5]);
    }
  }
  fence(pts, gates) {
    const S = this.s.strip; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], ax = Math.abs(a[1] - b[1]) < 1e-6, lo = ax ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]), hi = ax ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]), c = ax ? a[1] : a[0], B = (m, p, q, w, y0, y1) => ax ? this.box(m, S + p, c - w, S + q, c + w, y0, y1) : this.box(m, S + c - w, p, S + c + w, q, y0, y1);
      const cuts = gates.filter(g => near(ax ? g[1] : g[0], c, c) && near(ax ? g[0] : g[1], lo, hi)).map(g => ax ? g[0] : g[1]).sort((x, y) => x - y); let p = lo; for (const e of [...cuts, null]) { const q = e === null ? hi : Math.max(p, e - .5); if (q - p > .1) { for (let x = p + .03; x < q - .02; x += .1) B('metal', x, Math.min(x + .016, q), .008, .06, 1.02); B('metal', p, q, .02, .2, .24); B('metal', p, q, .02, .84, .88); for (let x = p; x <= q + .01; x += Math.max(.5, (q - p) / Math.max(1, Math.round((q - p) / 1.6)))) B('metal', Math.min(x, q - .05), Math.min(x, q - .05) + .05, .025, 0, 1.06); if (ax) this.solids.push([S + p, c - .05, S + q, c + .05]); else this.solids.push([S + c - .05, p, S + c + .05, q]); } if (e !== null) p = e + .5; } }
  }
  table(x, z, R) {
    const add = (g, m) => { const o = new THREE.Mesh(g, this.mat(m)); o.castShadow = o.receiveShadow = true; this.g.add(o); }; add(new THREE.CylinderGeometry(R, R, .03, 32).translate(x, .73, z), 'trim'); add(new THREE.CylinderGeometry(.03, .03, .7, 10).translate(x, .36, z), 'metal'); add(new THREE.CylinderGeometry(.24, .26, .025, 24).translate(x, .05, z), 'metal'); this.solids.push([x - R, z - R, x + R, z + R]);
    for (const s of [-1, 1]) { const c = z + s * (R + .28); this.box('metal', x - .22, c - .22, x + .22, c + .22, .44, .46); this.box('metal', x - .22, c + s * .2 - .01, x + .22, c + s * .2 + .01, .56, .86); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.box('metal', x + i * .2 - .012, c + j * .2 - .012, x + i * .2 + .012, c + j * .2 + .012, 0, j === s ? .86 : .44); }
  }
  light(env, late) {                                                   // rooms are not outdoors: less sky, some lamp light
    for (const m of this.inside || []) { m.envMap = env; m.envMapIntensity = late ? .10 : .20; m.emissiveIntensity = late ? .62 : .10; m.emissive.copy(m.emissiveMap ? new THREE.Color(1, 1, 1) : m.color).multiply(new THREE.Color(1, .74, .47)); m.needsUpdate = true; } for (const [m, d, n] of this.lamps) m.emissiveIntensity = late ? n : d;
  }
  reflect(render) {                                                    // what the glass sees: this very neighbourhood
    const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cam = new THREE.CubeCamera(.3, 9000, rt), p = this.toWorld(33, 4, 15); cam.position.copy(p); render(cam); const pm = new THREE.PMREMGenerator(this.eng.renderer); const t = pm.fromCubemap(rt.texture).texture; for (const m of this.glass || []) { m.envMap = t; m.envMapIntensity = 1; m.needsUpdate = true; } pm.dispose();
  }
  walk(p, d, solids = this.solids) {                                   // slide along whatever stands in the way (plan metres)
    const R = .28, q = p.clone(); for (const ax of ['x', 'z']) { q[ax] += d[ax]; for (const [x0, z0, x1, z1] of solids) if (q.x > x0 - R && q.x < x1 + R && q.z > z0 - R && q.z < z1 + R) { q[ax] -= d[ax]; break; } } return q;
  }
}
// twelve cars standing in their bays, the one being driven and the traffic
export class Cars {
  constructor(eng, gltfs) { this.eng = eng; this.models = gltfs.map((g, gi) => { g.scene.updateMatrixWorld(true); const parts = []; g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material.clone(), n = o.material.name; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld).rotateY(gi ? 0 : 0); if (n === 'paint') { m.map = null; m.color.set(0xffffff); m.metalness = .35; m.roughness = .26; } if (/glass|windshild|trans/i.test(n)) { m.transparent = false; m.color.set(/red|A0333/i.test(n) ? 0x3a0605 : 0x07090a); m.roughness = .04; m.metalness = 0; m.map = null; } if (/vehiclelights|DFB9/i.test(n)) { m.color.set(0xf2f2ee); m.metalness = .55; m.roughness = .18; if (/_R[LR]$/.test(n)) m.color.set(0x6a0d0a); } if (/red_glass|9B7C3333|640000|_R[LR]$/i.test(n)) (this.glow ||= []).push([m, new THREE.Color(1, .05, .02), 2.6]); if (/DFB9|_F[LR]$|^aluminum$/i.test(n) && n !== 'aluminum') (this.glow ||= []).push([m, new THREE.Color(1, .86, .62), 2.2]); m.side = THREE.DoubleSide; const im = new THREE.InstancedMesh(geo, m, 40); im.count = 0; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; if (n === 'paint') im.setColorAt(0, new THREE.Color(1, 1, 1)); eng.scene.add(im); parts.push([im, n === 'paint']); }); return parts; }); }
  night(on) { for (const [m, c, k] of this.glow || []) { m.emissive = c; m.emissiveIntensity = on ? k : 0; } }
  set(list) { const n = this.models.map(() => 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1); for (const c of list) { const k = c.k % this.models.length, i = n[k]; if (i >= 40) continue; n[k]++; m.compose(new THREE.Vector3(c.x, c.y, c.z), q.setFromEuler(e.set(c.roll || 0, c.a, c.pitch || 0, 'YXZ')), one); for (const [im, p] of this.models[k]) { im.setMatrixAt(i, m); if (p) im.setColorAt(i, c.col); } } this.models.forEach((ps, k) => { for (const [im, p] of ps) { im.count = n[k]; im.instanceMatrix.needsUpdate = true; if (p) im.instanceColor.needsUpdate = true; } }); }
}
export const PAINT = [0xcfcfcc, 0x23262a, 0x7d8288, 0x122345, 0x0a0a0b, 0x5e0f0f, 0x8b7a5c, 0xd6d6d2, 0x15241d].map(c => new THREE.Color(c));
