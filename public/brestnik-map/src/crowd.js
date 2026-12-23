// The same people in the full model: a flat picture of each, turned to the viewer and standing at its true place, so a tree or a wall in front of it hides it by itself.
// Who is where comes from life.js, from the same clock as the light map, so nobody jumps when the model takes over. Only from the air: up close they are too coarse.
import * as THREE from 'three'; import { Life } from './life.js';
const PX = 32, T0 = (() => { try { return parent.__lifeT0 ||= Date.now(); } catch { return Date.now(); } })(), STILL = matchMedia('(prefers-reduced-motion:reduce)').matches;
const body = map => new THREE.ShaderMaterial({ uniforms: { map: { value: map }, a: { value: new THREE.Vector4() }, b: { value: new THREE.Vector4() }, mixB: { value: 0 }, on: { value: 1 }, tint: { value: new THREE.Color(1, 1, 1) } }, alphaToCoverage: true, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 v = viewMatrix * modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; vec4 n = projectionMatrix * (v + vec4(0., 0., .35, 0.)); gl_Position.z = n.z / n.w * gl_Position.w; }`,   // counted a little nearer than it is, so the ground does not cut off the shoes
  fragmentShader: `uniform sampler2D map; uniform vec4 a, b; uniform float mixB, on; uniform vec3 tint; varying vec2 vUv; void main(){ vec4 c = texture2D(map, a.xy + vUv * a.zw); if (mixB > 0.) c = mix(c, texture2D(map, b.xy + vUv * b.zw), mixB); float k = clamp((c.a - .5) / max(fwidth(c.a), .02) + .5, 0., 1.) * on; if (k < .05) discard; gl_FragColor = vec4(c.rgb * tint, k); }` });
const shade = map => new THREE.ShaderMaterial({ uniforms: { map: { value: map }, a: { value: new THREE.Vector4() }, on: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 v = viewMatrix * modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; vec4 n = projectionMatrix * (v + vec4(0., 0., .2, 0.)); gl_Position.z = n.z / n.w * gl_Position.w; }`,
  fragmentShader: `uniform sampler2D map; uniform vec4 a; uniform float on; varying vec2 vUv; void main(){ float k = texture2D(map, a.xy + vUv * a.zw).a; gl_FragColor = vec4(.012, .02, .022, k * on * .5); }` });
export class Crowd {
  static async load(scene, v) {
    const d = await (await fetch('public/life/life.json' + v)).json(), b = await createImageBitmap(await (await fetch('public/life/all-full.webp' + v)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new Crowd(); c.life = new Life(d, [b, d.all.full]);
    const map = c.map = new THREE.Texture(b); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true; c.size = [b.width, b.height]; c.g = new THREE.Group(); scene.add(c.g);
    const quad = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0); c.men = d.cast.map(() => { const m = new THREE.Mesh(quad, body(map)), s = new THREE.Mesh(quad, shade(map)); for (const o of [m, s]) { o.frustumCulled = false; o.matrixAutoUpdate = false; c.g.add(o); } s.renderOrder = 3; return { m, s }; }); return c;
  }
  rect(u, r, i) { u.set((r[0] + i * r[2] + .5) / this.size[0], (r[1] + r[3] - .5) / this.size[1], (r[2] - 1) / this.size[0], -(r[3] - 1) / this.size[1]); }
  update(cam, on, late) {
    this.g.visible = on; this.n = 0; if (!on) return; const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(); cam.matrixWorld.extractBasis(X, Y, Z); for (const o of this.men) o.m.visible = o.s.visible = false;
    for (const w of this.life.who(STILL ? 6 : (Date.now() - T0) / 1000, cam.position.x, cam.position.z)) {
      const { m, s } = this.men[this.life.d.cast.indexOf(w.q)], F = w.F, W = F.w / PX, H = F.h / PX, r = this.life.row(w.q.f, w.side), foot = F.foot / PX, U = m.material.uniforms; m.visible = true; this.n++;
      this.rect(U.a.value, r, w.i); U.mixB.value = w.j < 0 ? 0 : w.r; if (w.j >= 0) this.rect(U.b.value, r, w.j); U.on.value = w.on; U.tint.value.setRGB(...(late ? [.62, .42, .34] : F.shade ? [1.05, 1.05, 1.05] : [1.12, 1.1, 1.06]));
      P.set(w.x, w.y, w.z).addScaledVector(Y, -foot); m.matrix.makeBasis(X.clone().multiplyScalar(W), Y.clone().multiplyScalar(H), Z).setPosition(P); if (F.shade || late) continue;
      const q = this.life.row(w.q.f, w.sun), L = H * .905; s.visible = true; this.rect(s.material.uniforms.a.value, q, w.i); s.material.uniforms.on.value = w.on; P.set(w.x + .833 * foot, w.y + .03, w.z + .354 * foot); s.matrix.makeBasis(new THREE.Vector3(.391 * W, 0, -.92 * W), new THREE.Vector3(-.833 * H, 0, -.354 * H), new THREE.Vector3(0, 1, 0)).setPosition(P);
    }
  }
}
