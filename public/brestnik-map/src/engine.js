// Renderer, sky, sun and the picture that comes out of it: HDR scene (4× MSAA) → contact shadows → glow → film curve.
import * as THREE from 'three';

export const U = { eve: { value: 0 }, time: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sun: { value: new THREE.Color() }, amb: { value: new THREE.Color() }, fog: { value: new THREE.Color() }, fogK: { value: 0.00007 } };

// aerial perspective for every material: distance haze, warmer towards the sun
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear; uniform float fogFar;
#endif
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp( - fogDensity * vFogDepth );
#else
float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
#endif
gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;

const LAT = 42.0665 * Math.PI / 180, DECL = 17.6 * Math.PI / 180;       // 10 May
export function sunAt(hour) {                                          // local summer time → [bearing°, altitude°]
  const h = (hour - 3 + 24.7625 / 15 + 0.06 - 12) * 15 * Math.PI / 180;
  const alt = Math.asin(Math.sin(LAT) * Math.sin(DECL) + Math.cos(LAT) * Math.cos(DECL) * Math.cos(h));
  const az = Math.atan2(-Math.cos(DECL) * Math.sin(h), Math.sin(DECL) * Math.cos(LAT) - Math.cos(DECL) * Math.sin(LAT) * Math.cos(h));
  return [(az * 180 / Math.PI + 360) % 360, alt * 180 / Math.PI];
}
export const bearing = (b, alt = 0) => { const r = b * Math.PI / 180, a = alt * Math.PI / 180; return new THREE.Vector3(Math.sin(r) * Math.cos(a), Math.sin(a), -Math.cos(r) * Math.cos(a)); };

const FS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const pass = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });

export class Engine {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.far = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xffffff, 0.00007); this.far.fog = this.scene.fog;
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.12, 9000); this.farCam = new THREE.PerspectiveCamera(60, 1, 300, 60000);
    this.sun = new THREE.DirectionalLight(0xffffff, 3.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.bias = -0.0002; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);
    this.farSun = new THREE.DirectionalLight(0xffffff, 3.4); this.far.add(this.farSun);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    this.scale = 1; this.quality = 1; this.buildPost(); this.half = 0;
  }
  buildPost() {
    const depthPars = `uniform sampler2D tD; uniform mat4 invP; uniform vec2 px; varying vec2 vUv;
      vec3 vp(vec2 uv){ uv = (floor(uv / px) + .5) * px; float d = texture2D(tD, uv).x; vec4 q = invP * vec4(vec3(uv, d) * 2. - 1., 1.); return q.xyz / q.w; }`;
    this.ao = pass(`${depthPars} uniform float focal;
      void main(){ vec2 U0 = vUv + px * .25;                          // half size: the middle of a pixel here is the border of two there
        float d0 = texture2D(tD, U0).x; if (d0 > .99999) { gl_FragColor = vec4(1.); return; }
        vec3 p = vp(U0); float z = -p.z; if (z > 260.) { gl_FragColor = vec4(1.); return; }
        vec3 l = p - vp(U0 - vec2(px.x, 0.)), r = vp(U0 + vec2(px.x, 0.)) - p, b = p - vp(U0 - vec2(0., px.y)), t = vp(U0 + vec2(0., px.y)) - p;
        vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
        float a0 = 6.2831 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        float sum = 0.;
        for (int i = 0; i < 16; i++) {
          float fi = (float(i) + .5) / 16., R = (i % 2 == 0) ? .45 : 2.4, a = a0 + float(i) * 2.399963;
          float rad = min(R * sqrt(fi) * focal / z, .18);
          vec2 u = U0 + vec2(cos(a) * px.x / px.y, sin(a)) * rad; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) continue;
          vec3 v = vp(u) - p; float vv = dot(v, v), vn = dot(v, n) - .012 - z * .0009;
          float f = max(R * R - vv, 0.) / (R * R);
          sum += f * f * max(vn, 0.) / (vv + .02) * R * .55;
        }
        float ao = max(0., 1. - sum * 2.1 / 16. * 2.2);
        gl_FragColor = vec4(mix(ao, 1., smoothstep(150., 260., z)), z / 300., 0., 1.);
      }`, { tD: { value: null }, invP: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, focal: { value: 1 } });
    this.blur = pass(`uniform sampler2D tA; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec2 c = texture2D(tA, vUv).xy; float s = c.x, w = 1.;
        for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture2D(tA, vUv + dir * float(i)).xy; float k = exp(-abs(q.y - c.y) * 300. / (.08 + c.y * 9.)) * (1. - abs(float(i)) * .2); s += q.x * k; w += k; }
        gl_FragColor = vec4(s / w, c.y, 0., 1.); }`, { tA: { value: null }, dir: { value: new THREE.Vector2() } });
    this.bright = pass(`uniform sampler2D tC; uniform vec2 px; varying vec2 vUv; bool ok(vec3 c){ return all(lessThan(floatBitsToUint(c) & uvec3(0x7fffffffu), uvec3(0x7f800000u))); }
      void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); vec3 q = texture2D(tC, vUv + o * px).rgb; if (ok(q)) c += clamp(q, vec3(0.), vec3(14.)); }
        c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * max(l - 1.15, 0.) / max(l, 1e-3), 1.); }`, { tC: { value: null }, px: { value: new THREE.Vector2() } });
    this.gauss = pass(`uniform sampler2D tC; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); c += texture2D(tC, vUv + dir * float(i)).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`, { tC: { value: null }, dir: { value: new THREE.Vector2() } });
    this.final = pass(`uniform sampler2D tC, tA, tB; uniform float expo, fade, vig, warm; uniform vec2 px; varying vec2 vUv; bool ok(vec3 c){ return all(lessThan(floatBitsToUint(c) & uvec3(0x7fffffffu), uvec3(0x7f800000u))); }
      vec3 film(vec3 x){ const float P = 1., a = 1.02, m = .20, l = .34, c = 1.28, b = 0.; float l0 = (P - m) * l / a, S0 = m + l0, S1 = m + a * l0, C2 = a * P / (P - S1);
        vec3 w0 = 1. - smoothstep(0., m, x), w2 = step(m + l0, x), w1 = 1. - w0 - w2; return (m * pow(x / m, vec3(c)) + b) * w0 + (m + a * (x - m)) * w1 + (P - (P - S1) * exp(-C2 * (x - S0) / P)) * w2; }
      vec3 agxC(vec3 x){ vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232; }
      vec3 agx(vec3 c){
        const mat3 A = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
        const mat3 B = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
        c = A * c; c = clamp((log2(max(c, vec3(1e-7))) + 12.47393) / 16.5, 0., 1.); c = agxC(c);
        float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.16)); l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * 1.32;
        return clamp(B * c, 0., 1.); }
      void main(){
        vec3 c = texture2D(tC, vUv).rgb; if (!ok(c)) c = texture2D(tB, vUv).rgb; float ao = texture2D(tA, vUv).x;
        c *= mix(vec3(1.), mix(vec3(.06, .055, .05), vec3(1.), ao), .92); c += texture2D(tB, vUv).rgb * .32;
        c *= expo * vec3(1. + warm * .05, 1., 1. - warm * .06); float pk = max(c.r, max(c.g, c.b)); c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))), smoothstep(1.2, 9., pk) * .55);
        c = film(c); float l = dot(c, vec3(.2126, .7152, .0722)); c = clamp(l + (c - l) * 1.11, 0., 1.); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
        vec2 q = vUv - .5; c *= 1. - dot(q, q) * vig;
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
        gl_FragColor = vec4(c * fade, 1.); }`, { tC: { value: null }, tA: { value: null }, tB: { value: null }, expo: { value: 1 }, fade: { value: 1 }, vig: { value: .42 }, warm: { value: 1 }, px: { value: new THREE.Vector2() } });
  }
  resize(w, h, dpr) {
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.w = Math.round(w * dpr); this.h = Math.round(h * dpr); this.renderer.setSize(this.w, this.h, false);
    for (const k of ['rt', 'a0', 'a1', 'b0', 'b1']) this[k]?.dispose();
    const o = { type: THREE.HalfFloatType, depthBuffer: false }, hw = this.w >> 1, hh = this.h >> 1, qw = this.w >> 2, qh = this.h >> 2;
    this.rt = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(this.w, this.h, THREE.UnsignedIntType);
    this.a0 = new THREE.WebGLRenderTarget(hw, hh, o); this.a1 = new THREE.WebGLRenderTarget(hw, hh, o); this.b0 = new THREE.WebGLRenderTarget(qw, qh, o); this.b1 = new THREE.WebGLRenderTarget(qw, qh, o);
    this.camera.aspect = this.farCam.aspect = w / h;
  }
  draw(mat, target) { this.quad.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.qs, this.qc); }
  shadow(center, half, live = false) {                                 // redrawn only when the walker has moved on, or something drives
    const g = half / 7; if (!live && this.half === half && this.sc && this.sc.distanceTo(center) < g && !this.stale) return; this.sc = center.clone(); this.stale = false; this.eng_dirty = true; this.place(center, half * 1.15);
  }
  place(center, half) {                                               // one sharp map that follows the viewer, snapped so it never swims
    const s = this.sun.shadow, c = s.camera, d = U.sunDir.value;
    if (half !== this.half2) { this.half2 = half; this.half = half / 1.15; Object.assign(c, { left: -half, right: half, top: half, bottom: -half, near: 1, far: half * 4 + 400 }); c.updateProjectionMatrix(); s.normalBias = Math.max(.02, half / 2048 * 1.6); s.bias = -.00012; }
    const t = half * 2 / 4096, x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize(), y = new THREE.Vector3().crossVectors(d, x);
    const a = Math.round(center.dot(x) / t) * t, b = Math.round(center.dot(y) / t) * t, p = x.multiplyScalar(a).addScaledVector(y, b).addScaledVector(d, center.dot(d));
    this.sun.target.position.copy(p); this.sun.position.copy(p).addScaledVector(d, half * 2 + 150); this.sun.target.updateMatrixWorld(); this.sun.updateMatrixWorld();
  }
  render() {
    const r = this.renderer, c = this.camera; r.info.reset(); c.updateMatrixWorld();
    const f = this.farCam; f.fov = c.fov; f.position.copy(c.position); f.quaternion.copy(c.quaternion); f.updateProjectionMatrix(); f.updateMatrixWorld();
    r.setRenderTarget(this.rt); r.autoClear = false; r.clear(); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; r.render(this.far, f); r.clearDepth(); r.shadowMap.needsUpdate = !!this.eng_dirty; this.eng_dirty = false; r.render(this.scene, c);
    const px = new THREE.Vector2(1 / this.w, 1 / this.h);
    this.ao.uniforms.tD.value = this.rt.depthTexture; this.ao.uniforms.invP.value.copy(c.projectionMatrixInverse); this.ao.uniforms.px.value.copy(px).multiplyScalar(1); this.ao.uniforms.focal.value = c.projectionMatrix.elements[5] * .5;
    this.draw(this.ao, this.a0); this.blur.uniforms.tA.value = this.a0.texture; this.blur.uniforms.dir.value.set(px.x * 2, 0); this.draw(this.blur, this.a1);
    this.blur.uniforms.tA.value = this.a1.texture; this.blur.uniforms.dir.value.set(0, px.y * 2); this.draw(this.blur, this.a0);
    this.bright.uniforms.tC.value = this.rt.texture; this.bright.uniforms.px.value.copy(px); this.draw(this.bright, this.b0);
    for (const k of [1, 2.6]) { this.gauss.uniforms.tC.value = this.b0.texture; this.gauss.uniforms.dir.value.set(px.x * 4 * k, 0); this.draw(this.gauss, this.b1); this.gauss.uniforms.tC.value = this.b1.texture; this.gauss.uniforms.dir.value.set(0, px.y * 4 * k); this.draw(this.gauss, this.b0); }
    const u = this.final.uniforms; u.tC.value = this.rt.texture; u.tA.value = this.a0.texture; u.tB.value = this.b0.texture; this.draw(this.final, null);
  }
  async sky(key, info, img, preset) {                                  // turn the photographed sky until its sun stands where the real one does
    const alt = info.sunAlt; let hour = preset.from; for (let h = preset.from; h < preset.to; h += .02) if (Math.abs(sunAt(h)[1] - alt) < Math.abs(sunAt(hour)[1] - alt)) hour = h;
    const [az] = sunAt(hour), w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const sh = (((az - 90) / 360 + .5 - info.sunU) * w % w + w) % w, g = cv.getContext('2d'); g.drawImage(img, sh, 0); g.drawImage(img, sh - w, 0);
    const t = new THREE.CanvasTexture(cv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    U.sunDir.value.copy(bearing(az, alt)); const S = new THREE.Color(...preset.sun);
    this.sun.color.copy(S); this.farSun.color.copy(S); this.sun.intensity = this.farSun.intensity = preset.power; this.farSun.position.copy(U.sunDir.value).multiplyScalar(1000);
    U.sun.value.copy(S).multiplyScalar(preset.power / Math.PI);
    this.far.background = t; this.far.backgroundIntensity = info.scale * preset.sky; this.scene.background = null;
    const es = new THREE.Scene(); es.background = t; es.backgroundIntensity = info.scale * preset.sky;
    const gd = new THREE.Mesh(new THREE.CircleGeometry(400, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(...preset.ground) })); gd.position.y = -2; es.add(gd);
    const pm = new THREE.PMREMGenerator(this.renderer); this.env = pm.fromScene(es, 0, .1, 1000).texture; pm.dispose();
    this.scene.environment = this.env; this.far.environment = this.env; this.scene.environmentIntensity = this.far.environmentIntensity = preset.env;
    U.amb.value.setRGB(...preset.amb); U.fog.value.setRGB(...preset.fog); this.scene.fog.color.copy(U.fog.value); this.scene.fog.density = preset.haze; U.fogK.value = preset.haze; this.final.uniforms.expo.value = preset.expo; this.final.uniforms.warm.value = preset.warm;
    this.hour = hour; this.preset = preset; return hour;
  }
}
