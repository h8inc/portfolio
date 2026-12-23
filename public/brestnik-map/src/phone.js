// What a phone is given instead of the computer's files: pictures that stay compressed on its graphics chip (scripts/twin_phone.py) and shapes that travel zipped.
import * as THREE from 'three';

// Four files on the way at a time, one unpacked at a time, all pictures through the same piece of memory: a phone closes a page for what it holds at its worst moment.
let free = 4, last = Promise.resolve(), desk = new Uint8Array(0); const wait = [];
async function lane(f) { if (free) free--; else await new Promise(r => wait.push(r)); try { return await f(); } finally { if (wait.length) wait.shift()(); else free++; } }
const turn = f => { const p = last.then(f); last = p.catch(() => {}); return p; };
async function bytes(u) { const r = await fetch(u); if (!r.ok) throw new Error(u.split('?')[0] + ' ' + r.status); return new Uint8Array(await r.arrayBuffer()); }
async function unzip(b, own) {                                         // own: into its own memory, not the shared desk
  if (b[0] !== 31 || b[1] !== 139) return b; const n = new DataView(b.buffer).getUint32(b.length - 4, true); if (!own && desk.length < n) desk = new Uint8Array(n); const out = own ? new Uint8Array(n) : desk;
  const d = new DecompressionStream('gzip'), w = d.writable.getWriter(), r = d.readable.getReader(); (async () => { for (let i = 0; i < b.length; i += 32768) await w.write(b.subarray(i, i + 32768)); await w.close(); })().catch(() => {}); let o = 0;      // in small bites: given a whole file at once, Safari keeps it three times over
  for (;;) { const { done, value } = await r.read(); if (done) break; out.set(value, o); o += value.length; } if (o !== n) throw new Error('a file came incomplete'); return out.subarray(0, n);
}
export const tidy = () => { desk = new Uint8Array(0); };               // everything is up: the desk can go
const ZIP = 'DecompressionStream' in window, FLAT = ['ground', 'near'], DATA = ['ground', 'near', 'sky_day', 'sky_late'], WIDE = { trees_day: 2048, trees_late: 2048, sky_day: 2048, sky_late: 2048, meadow: 1024, near: 1024, brick: 1024, bloom: 768, laurel: 768, ground: 520, conifer: 256 };

export const picture = (renderer, n, v) => lane(async () => {           // up on the chip at once, and nothing of it kept in the page
  if (ZIP && renderer.extensions.has('WEBGL_compressed_texture_astc')) { const z = await bytes('public/phone/' + n + '.astc' + v); return turn(async () => {
    const b = await unzip(z), d = new DataView(b.buffer, b.byteOffset), w = d.getUint16(4, true), h = d.getUint16(6, true), k = d.getUint8(8), L = d.getUint8(9), m = []; let o = 12;
    for (let i = 0; i < L; i++) { const x = Math.max(1, w >> i), y = Math.max(1, h >> i), s = Math.ceil(x / k) * Math.ceil(y / k) * 16; m.push({ data: b.subarray(o, o + s), width: x, height: y }); o += s; }
    const t = new THREE.CompressedTexture(m, w, h, k === 4 ? THREE.RGBA_ASTC_4x4_Format : THREE.RGBA_ASTC_8x8_Format); t.magFilter = THREE.LinearFilter; t.minFilter = L > 1 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    return up(renderer, n, t); }); }
  const r = await fetch(`public/${DATA.includes(n) ? 'data' : 'tex'}/${n}.webp${v}`); if (!r.ok) throw new Error(n + ' ' + r.status);
  // an older phone: the ordinary picture at half its size
  const bmp = await createImageBitmap(await r.blob(), { resizeWidth: WIDE[n] || 512, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: FLAT.includes(n) ? 'from-image' : 'flipY' }); const t = new THREE.Texture(bmp); t.flipY = false; up(renderer, n, t); bmp.close(); return t;
});
function up(renderer, n, t) {
  if (!FLAT.includes(n)) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (!n.endsWith('_n')) t.colorSpace = THREE.SRGBColorSpace; if (n.startsWith('sky')) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  t.needsUpdate = true; renderer.initTexture(t); for (const m of t.mipmaps) m.data = null; return t;
}
export const model = (loader, u) => lane(async () => {
  const g = ZIP ? await loader.parseAsync((await unzip(await bytes(u), true)).buffer, '') : await loader.loadAsync(u.replace('/phone/', '/')), S = new Set(); g.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const t of Object.values(m)) if (t?.isTexture) S.add(t.source); });
  await Promise.all([...S].map(async s => { const b = s.data; if (b?.width > 256) { s.data = await createImageBitmap(b, { resizeWidth: 256, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); b.close?.(); } })); return g;      // the wheels and lamps of the cars: small on a small screen
});
