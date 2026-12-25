// The map on phones and tablets: views made beforehand from the full model (scripts/twin_lite.mjs), so nothing has to be built on the phone. Building it there took about
// 1 GB, and on the owner's iPhone only the still picture came up (2026-12-23). The same three ways to look, the same pins: turning is a ring of pictures, the flight a film, walking a room of six pictures.
import { Pins, icon, howFar } from './pins.js'; import { EMBED, TXT, credits } from './words.js'; import { Life } from './life.js';
const v = new URL(import.meta.url).search, DIR = 'public/lite/', $ = q => document.querySelector(q), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const SMALL = matchMedia('(max-width:820px)'), STILL = matchMedia('(prefers-reduced-motion:reduce)').matches, canvas = $('#c'), g = canvas.getContext('2d', { alpha: false });
let lang = new URLSearchParams(location.search).get('lang') === 'bg' ? 'bg' : 'en', T = TXT[lang], L, S, mode = 'aerial', pins, seen = true, home;

// ---- pictures: fetched a few at a time, unpacked only when they are about to be shown, and only a handful kept unpacked --------------
const KEEP = 14, files = new Map(), ready = new Map(), queue = [], nap = ms => new Promise(r => setTimeout(r, ms)); let busy = 0, hurry = 0;
// `soon` is what somebody has just asked for: it goes before the rest of the ring, and the ring waits for it. A download that fails or goes silent is asked for again (a phone changing networks, a lift)
function file(u, soon) {
  const last = () => { const i = queue.findIndex(q => !q[3]); return i < 0 ? queue.length : i; }; let p = files.get(u);
  if (!p) { p = new Promise((ok, no) => queue.splice(soon ? last() : queue.length, 0, [u, ok, no, soon])); p.catch(() => files.delete(u)); files.set(u, p); } else if (soon) { const i = queue.findIndex(q => q[0] === u && !q[3]); if (i >= 0) { const [q] = queue.splice(i, 1); q[3] = true; queue.splice(last(), 0, q); } } next(); return p;
}
function next() { while (queue.length && (queue[0][3] ? busy < 14 : busy < 6 && !hurry)) get(queue.shift()); }
async function get([u, ok, no, soon]) {
  busy++; if (soon) hurry++; for (let n = 0; ; n++) try { const b = await grab(u, soon); have.add(u); ok(b); break; } catch (e) { if (n > 2) { no(e); break; } await nap([400, 1200, 3000][n]); } busy--; if (soon) hurry--; next();
}
async function grab(u, soon) {
  const c = new AbortController(); let t = 0; const alive = () => { clearTimeout(t); t = setTimeout(() => c.abort(), soon ? 10000 : 30000); }; alive();
  try { const r = await fetch(DIR + u + v, { signal: c.signal, ...(soon ? { priority: 'high' } : have.size ? { priority: 'low' } : {}) }); if (!r.ok) throw new Error(u + ' ' + r.status); if (!r.body) return await r.blob(); const bits = []; for (const R = r.body.getReader(); ;) { const { done, value } = await R.read(); if (done) break; bits.push(value); alive(); } return new Blob(bits, { type: r.headers.get('content-type') || 'image/webp' }); } finally { clearTimeout(t); }
}
const have = new Set(), opening = new Set();
async function unpack(b) { if (window.createImageBitmap) try { return await createImageBitmap(b); } catch { } const i = new Image(), u = URL.createObjectURL(b); i.src = u; await new Promise((ok, no) => { i.onload = ok; i.onerror = no; }); URL.revokeObjectURL(u); return i; }
async function picture(u, soon) {
  if (ready.has(u)) { const b = ready.get(u); ready.delete(u); ready.set(u, b); return b; } const b = await unpack(await file(u, soon)); ready.set(u, b);
  for (const k of ready.keys()) { if (ready.size <= KEEP) break; if (k !== u && !shown.includes(k)) { ready.get(k).close?.(); ready.delete(k); } } return b;
}
const ask = (u, soon) => { if (ready.has(u) || opening.has(u)) return; opening.add(u); picture(u, soon).then(() => { dirty = true; }, () => { }).finally(() => opening.delete(u)); };

// ---- what is on the screen: up to two pictures, one fading into the other --------------------------------------------------------------
let shown = [], over = 0, dirty = true, cam = null, yaw = 0, spin = 0, sway = 0, turned = false, spot = null, from = null, fade = 1;
const over2 = document.createElement('canvas'), g2 = over2.getContext('2d'); over2.id = 'life'; canvas.after(over2);
// On a big screen a picture of the ring is stretched to three times its size and looks blurred (the owner, 2026-12-23), so there the opening view stands still, in a picture three times as large
let crisp = null; const big = () => !!S?.sharp && canvas.width > S.w * 1.25;
async function sharpen() { const u = S.sharp; if (crisp?.u === u) return; crisp = { u }; try { const b = await unpack(await (await fetch(DIR + u + v, { priority: 'high' })).blob()); Object.assign(crisp, { b, of: S.ring.find(f => f.n === 0).u, k: 0 }); dirty = true; } catch (e) { crisp = null; } }
const put = (u, a, z = 1) => { const b = ready.get(u); if (!b) return false; const w = canvas.width, h = canvas.height, k = Math.max(w / b.width, h / b.height) * z; g.globalAlpha = a; g.drawImage(b, (w - b.width * k) / 2, (h - b.height * k) / 2, b.width * k, b.height * k); if (crisp?.b && crisp.of === u && big()) { if (crisp.k < 1) { crisp.k = Math.min(1, crisp.k + .07); dirty = true; } g.globalAlpha = a * crisp.k; g.drawImage(crisp.b, (w - b.width * k) / 2, (h - b.height * k) / 2, b.width * k, b.height * k); } g.globalAlpha = 1; return true; };
const near = y => { let b = 0, m = 9; S.ring.forEach((f, i) => { const d = Math.abs(angle(f.yaw - y)); if (d < m) { m = d; b = i; } }); return b; };
const hold = () => { const u = shown[shown.length - 1]; if (u) put(u, 1); };                                                  // never an empty screen: the last picture stays until there is another
function fit() { const k = Math.min(devicePixelRatio || 1, 2), set = innerWidth < innerHeight ? 'tall' : 'wide'; canvas.width = over2.width = innerWidth * k; canvas.height = over2.height = innerHeight * k; dirty = true; hold(); if (L && (!S || S.name !== set)) { S = { ...L[set], name: set }; from = cam = null; shown = shown.slice(-1); S.ring.sort((a, b) => a.yaw - b.yaw); if (mode === 'aerial') pins?.on != null ? show(pins.on, true) : load(); else if (mode === 'drive') setMode('drive'); } }
let asked = null; function load() {                                    // the opening view, then every fourth, then the rest once somebody turns it
  const by = S.ring.map(f => [Math.abs(angle(f.yaw - S.ring[near(L.yaw)].yaw)), f]).sort((a, b) => a[0] - b[0]).map(a => a[1]); if (big()) sharpen(); const near5 = by.filter(f => f.fine && (!big() || f === by[0])); for (const f of near5.slice(0, 5)) file(f.u); for (const k in L.spots) file(`small-${k}.webp`); for (const f of near5) file(f.u); by.filter((f, i) => !f.fine && f.n % 4 === 0).forEach(f => file(f.u)); if (engaged) rest();
}
function rest() { if (asked === S.name) return; asked = S.name; for (const f of S.ring.filter(f => f.n % 2 === 0).concat(S.ring)) file(f.u); }
function aerial(dt) {
  if (spot !== null) { const p = S.places[spot + 1]; cam = p; between = null; if (!ready.has(p.u)) ask(p.u, true); blend(p.u, dt); return; }
  if (!turned && !STILL && seen && !engaged && !covered() && !window.__still && !big()) { sway += dt; yaw = L.yaw + Math.sin(sway * .22) * L.sway; } else if (Math.abs(spin) > .01 && !drag.on) { yaw += spin * dt; spin *= Math.exp(-dt * 3.2); dirty = true; }
  const i = near(yaw), f = S.ring[i], fine = f.fine && !turned; let j = i, m = 0; if (fine) { const q = S.ring[i + (angle(yaw - f.yaw) > 0 ? 1 : -1)]; if (q?.fine) { m = clamp(Math.abs(angle(yaw - f.yaw) / angle(q.yaw - f.yaw)), 0, 1); j = S.ring.indexOf(q); } }
  let a = f; if (!ready.has(f.u)) { ask(f.u); a = S.ring.filter(q => ready.has(q.u)).sort((x, y) => Math.abs(angle(x.yaw - yaw)) - Math.abs(angle(y.yaw - yaw)))[0]; }
  if (!a) { hold(); return; } if (turned && have.size) for (const s of [1, -1, 2, -2]) { const q = S.ring[(i + s + S.ring.length) % S.ring.length]; if (have.has(q.u)) ask(q.u); }
  cam = a; between = null; if (fine && a === f && m > 0) { const q = S.ring[j]; if (ready.has(q.u)) { if (from && fade < 1) return blend(f.u, dt); between = [q, m]; shown = [f.u, q.u]; put(f.u, 1); put(q.u, m); return; } ask(q.u); } blend(a.u, dt);
}
function blend(u, dt) {                                                // straight on while turning; from one place to another the old view dissolves
  if (!ready.has(u)) { from ? put(from, 1) : hold(); return; } if (from && from !== u && fade < 1 && ready.has(from)) { fade = Math.min(1, fade + dt * 2.2); const e = fade * fade * (3 - 2 * fade); shown = [from, u]; put(from, 1, 1 + e * .06); put(u, e, 1.05 - e * .05); dirty = true; } else { from = null; fade = 1; shown = [u]; put(u, 1); }
}
const leave = () => { from = shown[shown.length - 1] || null; fade = from ? 0 : 1; };

// ---- the people: over the pictures of the ring, each where the picture's own camera sees them ------------------------------------------------
let life = null, between = null, clear = 0, drawn = 0; const T0 = (() => { try { return parent.__lifeT0 ||= Date.now(); } catch { return Date.now(); } })();                 // the website's first page starts the same clock, so nobody jumps when the map takes over
async function people() { const at = 'public/life/', soon = { priority: 'high' }, d = await (await fetch(at + 'life.json' + v, soon)).json(), get = async u => createImageBitmap(await (await fetch(at + u + v, soon)).blob()), sets = {}; life = { set: null, n: 0 };
  life.want = async (set, all) => { const full = big(), k = full && all ? 'full' : set + (all ? '+' : ''); if (sets[k]) return; sets[k] = true; try { const b = await get(`${all ? 'all' : 'first'}-${full && all ? 'full' : set}.webp`); if (S.name !== set) { b.close(); sets[k] = false; return; } life.l = new Life(d, [b, d[all ? 'all' : 'first'][full && all ? 'full' : set]]); life.set = set; } catch (e) { sets[k] = false; } }; }
const covered = () => { try { return parent !== window && !!parent.__lifeFirst; } catch { return false; } };                     // the website's first picture is still in front: keep the same view behind it
function living(t, dt) {
  if (!life) return; if (life.set !== S.name) { life.want(S.name); if (!life.l) return; } if (turned || engaged || crisp?.b && !covered()) life.want(S.name, true); const on = (mode === 'aerial' || mode === 'walk' && !room) && spot === null && cam && !from && life.set === S.name; clear = clamp(clear + (on ? dt * 2.5 : -dt * 6), 0, 1); if (!on && !clear && !life.n) return; if (!dirty && !drag.on && Math.abs(spin) < .01 && t - drawn < 30) return; drawn = t;
  g2.clearRect(0, 0, over2.width, over2.height); life.n = 0; if (!on || !clear) return; const c = between ? { p: cam.p.map((x, i) => x + (between[0].p[i] - x) * between[1]), m: cam.m.map((x, i) => x + (between[0].m[i] - x) * between[1]), fov: cam.fov } : cam;
  life.n = life.l.draw(g2, over2.width, over2.height, c, [S.w, S.h], between && between[1] > .5 ? between[0].u : cam.u, STILL ? 6 : (Date.now() - T0) / 1000, clear);
}

// ---- the camera a picture was taken with, seen through this screen -----------------------------------------------------------------------
function lens(c) { const t = Math.tan(c.fov * Math.PI / 360), A = innerWidth / innerHeight, I = S.w / S.h; return { position: { x: c.p[0], y: c.p[1], z: c.p[2] }, matrixWorldInverse: { elements: c.m }, fov: 2 * Math.atan(A > I ? t * I / A : t) * 180 / Math.PI, aspect: A }; }
function place(dt) {
  const on = mode === 'aerial' && cam, taken = []; home.style.visibility = 'hidden'; if (!on) { if (pins.live) pins.place(lens(S.ring[0]), dt, () => false, false, [], 0, 0); pins.live = false; return; }
  const c = lens(cam), m = cam.m, t = Math.tan(c.fov * Math.PI / 360), y = 13, z = -(m[6] * y + m[14]), px = ((m[4] * y + m[12]) / z / (t * c.aspect) * .5 + .5) * innerWidth, py = (.5 - (m[5] * y + m[13]) / z / t * .5) * innerHeight;
  if (z > 1 && px > 40 && px < innerWidth - 40) { home.style.visibility = 'visible'; home.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`; const w = (home.w ||= home.offsetWidth) / 2 - 6; taken.push([px - w, py - (home.h ||= home.offsetHeight), px + w, py]); }
  if (!SMALL.matches) for (const q of ['#top', '#opt']) { const r = $(q).getBoundingClientRect(); if (r.width) taken.push([r.left - 4, r.top - 60, r.right + 4, r.bottom + 6]); }
  pins.live = true; pins.place(c, dt, (a, d) => pins.on === a.i || (a.near ? true : cam.r > 1500 && d < 9500 && !(pins.on < 0)), cam.r < 1500, taken, innerHeight - (SMALL.matches ? 250 : innerHeight < 500 ? 150 : 170), EMBED ? 76 : SMALL.matches ? 10 : 64);
}

// ---- the three ways of looking ------------------------------------------------------------------------------------------------------------
let engaged = false, since = 0, calmer = 0;
function engage(ms = 15000) { clearTimeout(calmer); calmer = setTimeout(calm, ms); if (engaged) return; engaged = true; since = performance.now(); document.body.classList.add('engaged'); dirty = true; if (S) rest(); say(); }
function calm() { clearTimeout(calmer); if (!engaged || pins?.on != null) return; engaged = false; document.body.classList.remove('engaged'); dirty = true; say(); }
function show(n, now) { if (!now && performance.now() - since < 400) return; if (mode !== 'aerial') setMode('aerial'); if (!now) leave(); pins.on = n; spot = n; spin = 0; ask(S.places[n + 1].u, true); buttons(); say(); dirty = true; }
function setMode(m) {
  mode = m; document.body.dataset.mode = m; for (const b of document.querySelectorAll('#top button')) b.setAttribute('aria-pressed', b.dataset.m === m); pins.on = null; dirty = true; film(m === 'drive'); if (m !== 'walk') { step++; at = room = null; hold(); document.body.classList.remove('inside'); for (const e of document.querySelectorAll('.tag.spot')) e.remove(); for (const r of document.querySelectorAll('.room')) setTimeout(() => gone(r), 520); }
  if (m === 'aerial') { if (spot !== null || turned) leave(); spot = null; turned = false; sway = 0; yaw = L.yaw; spin = 0; load(); } if (m === 'walk') go('gate'); buttons(); say();
}
// the flight
let fly = null; function film(on) {
  if (fly) { fly.pause(); fly.classList.remove('on'); const f = fly; fly = null; setTimeout(() => { f.removeAttribute('src'); f.load(); f.remove(); }, 450); } if (!on) return;
  const f = fly = document.createElement('video'); f.id = 'fly'; f.muted = f.playsInline = true; f.setAttribute('muted', ''); f.setAttribute('playsinline', ''); f.preload = 'auto'; f.src = DIR + S.film + v; canvas.after(f); f.onplaying = () => { if (fly === f) buttons(); }; f.onpause = f.ontimeupdate = () => { if (fly !== f) return; if (f.currentTime > .4) f.classList.add('on'); say(); };      // the film's first half second comes up from black: the view in front stays until then
  f.onended = f.onerror = () => { if (fly === f) setMode('aerial'); }; f.play().catch(() => { if (fly === f) buttons(); });
}
// walking: from one place to the next, looking around in each. The view in front stays until the next place can be seen: first a small quick picture of it (all six sides in one, about 35 KB), then the sharp sides over it as
// they come. Until 2026-12-25 the screen went black at the tap and stayed black until six pictures (1 MB) had come, or for good if they were lost (the owner and a friend of theirs saw it)
let at = null, W = { yaw: 0, pitch: 0 }, room = null, step = 0; const SIX = [['f', ''], ['r', 'rotateY(-90deg)'], ['b', 'rotateY(180deg)'], ['l', 'rotateY(90deg)'], ['u', 'rotateX(-90deg)'], ['d', 'rotateX(90deg)']];
const ORDER = SIX.map(([n]) => n), OUT = { f: [0, 0, -1], r: [1, 0, 0], b: [0, 0, 1], l: [-1, 0, 0], u: [0, 1, 0], d: [0, -1, 0] };
// a side that is wholly behind the visitor is hidden: Safari's engine can paint it over the one in front (seen in its own pictures, 2026-12-25)
const toward = (yaw, pitch) => { const c = Math.cos(pitch); return [Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c]; }, facing = (n, v) => OUT[n][0] * v[0] + OUT[n][1] * v[1] + OUT[n][2] * v[2];
function behind(r) { const v = toward(W.yaw, W.pitch); for (const e of r.firstChild.children) { const h = facing(e.n, v) < -.4 ? 'hidden' : ''; if (e.style.visibility !== h) e.style.visibility = h; } }
const gone = r => { r.remove(); for (const a of r.urls) URL.revokeObjectURL(a); };
async function go(k) {
  at = k; const me = ++step, here = () => step === me, s = L.spots[k], r = document.createElement('div'), b = document.createElement('div'); r.className = 'room'; r.at = k; r.urls = []; r.sharp = new Set(); r.append(b); r.see = s.see.map(([n, x, y, z]) => { const e = document.createElement('div'), l = Math.hypot(x, y, z); e.className = 'tag spot'; e.textContent = T.spots[n]; e.style.visibility = 'hidden'; e.onclick = () => go(n); return { n, e, d: [x / l, y / l, z / l] }; }); buttons(); say();
  const small = quick(k, r, here), look1 = toward(s.yaw, s.pitch), six = SIX.slice().sort((a, b) => facing(b[0], look1) - facing(a[0], look1)), get1 = ([n, t]) => side(n, `${k}-${n}.webp`, `${t} translateZ(-511px)`, r, here),
    sharp = Promise.race([small, nap(700)]).then(async () => { const a = six.slice(0, 2).map(get1); await Promise.race([Promise.all(a), nap(4000)]); return Promise.all([...a, ...six.slice(2).map(get1)]); });      // the two sides in front of the visitor first
  await (SIX.every(([n]) => have.has(`${k}-${n}.webp`)) ? Promise.race([sharp, nap(500).then(() => small)]) : Promise.race([sharp, small])); if (!here()) { for (const a of r.urls) URL.revokeObjectURL(a); return; }
  const old = room; for (const q of document.querySelectorAll('.tag.spot')) q.remove(); W.yaw = s.yaw; W.pitch = s.pitch; room = r; canvas.before(r); for (const q of r.see) document.body.append(q.e); look(); if (!old) r.style.transition = 'none'; r.offsetWidth; r.classList.add('on'); document.body.classList.add('inside'); if (old) setTimeout(() => gone(old), 520); dirty = true; say();
}
async function quick(k, r, here) {                                      // tries for as long as somebody waits there
  while (here()) try { const p = await unpack(await file(`small-${k}.webp`, true)), q = p.height; SIX.forEach(([n, t], i) => { if (r.sharp.has(n)) return; const c = document.createElement('canvas'); c.dataset.n = c.n = n; c.width = c.height = q; c.getContext('2d').drawImage(p, i * q, 0, q, q, 0, 0, q, q); c.style.transform = `${t} translateZ(-514px) scale(1.006)`; r.firstChild.insertBefore(c, r.firstChild.querySelector('img')); }); behind(r); p.close?.(); return; } catch { await nap(2000); }
  return new Promise(() => { });
}
async function side(n, u, t, r, here) {
  while (here()) try { const a = URL.createObjectURL(await file(u, true)), i = new Image(1024, 1024); r.urls.push(a); i.alt = ''; i.draggable = false; i.style.transform = t; await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = a; }); await i.decode?.().catch(() => { }); i.n = n; r.firstChild.insertBefore(i, [...r.firstChild.children].find(e => e.tagName === 'IMG' && ORDER.indexOf(e.n) > ORDER.indexOf(n)) || null); behind(r); i.offsetWidth; i.classList.add('on'); r.sharp.add(n); setTimeout(() => r.querySelector(`canvas[data-n=${n}]`)?.remove(), 500); return; } catch { files.delete(u); await nap(2000); }
  return new Promise(() => { });
}
const persp = () => innerHeight / 2 / Math.tan((innerWidth < innerHeight ? 78 : 62) * Math.PI / 360);
function aimed(d) { const P = persp(), c = Math.cos(W.yaw), s = Math.sin(W.yaw), a = Math.cos(W.pitch), b = Math.sin(W.pitch), x = d[0] * c + d[2] * s, z0 = -d[0] * s + d[2] * c, y0 = -d[1], y = y0 * a - z0 * b, z = y0 * b + z0 * a; return z > -.05 ? null : [innerWidth / 2 + x / -z * P, innerHeight / 2 + y / -z * P]; }
function look() { if (!room) return; const P = persp(); room.style.perspective = P + 'px'; room.firstChild.style.transform = `translateZ(${P}px) rotateX(${W.pitch}rad) rotateY(${W.yaw}rad)`; behind(room); for (const q of room.see) { const p = aimed(q.d), on = p && p[0] > 30 && p[0] < innerWidth - 30 && p[1] > 70 && p[1] < innerHeight - 150; q.e.style.visibility = on ? 'visible' : 'hidden'; if (on) q.e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`; } }

// ---- hands ----------------------------------------------------------------------------------------------------------------------------------
const drag = { on: false };
canvas.addEventListener('pointerdown', e => { if (drag.on) return; Object.assign(drag, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, last: e.timeStamp, far: false, touch: e.pointerType === 'touch' }); spin = 0; canvas.setPointerCapture?.(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!drag.on || e.pointerId !== drag.id) return; const ax = Math.abs(e.clientX - drag.x0), ay = Math.abs(e.clientY - drag.y0); if (!drag.far) { if (Math.hypot(ax, ay) < 7 || EMBED && drag.touch && ay >= ax) return; drag.far = true; engage(); if (mode === 'aerial') { if (spot !== null) { leave(); spot = pins.on = null; buttons(); say(); } turned = true; } }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(1, e.timeStamp - drag.last) / 1000; drag.x = e.clientX; drag.y = e.clientY; drag.last = e.timeStamp;
  if (mode === 'aerial') { const k = .0055 * Math.min(1, 700 / innerWidth + .3); yaw = angle(yaw - dx * k); spin = spin * .6 - dx * k / dt * .4; spin = clamp(spin, -3, 3); } else if (mode === 'walk') { const k = 1 / persp(); W.yaw -= dx * k; W.pitch = clamp(W.pitch + dy * k, -1.35, 1.35); look(); } dirty = true;
});
canvas.addEventListener('pointerup', e => { if (!drag.on || e.pointerId !== drag.id) return; drag.on = false; engage(); if (e.timeStamp - drag.last > 90) spin = 0; if (!drag.far && mode === 'walk' && room?.at === at && e.timeStamp - drag.t < 600) { let b = null, m = 130; for (const q of room.see) { const p = aimed(q.d), d = p && Math.hypot(p[0] - e.clientX, (p[1] - e.clientY) * .6); if (p && d < m) { m = d; b = q.n; } } if (b) go(b); } dirty = true; });
canvas.addEventListener('pointercancel', e => { if (e.pointerId === drag.id) { drag.on = false; spin = 0; } });
addEventListener('click', e => { if (e.isTrusted && e.target !== canvas) engage(); }, true); addEventListener('pointermove', () => { if (engaged) engage(); });
addEventListener('keydown', e => { engage(); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const d = e.key === 'ArrowLeft' ? -1 : 1; if (mode === 'walk') { W.yaw += d * .12; look(); } else if (mode === 'aerial') { spot = pins.on = null; turned = true; yaw += d * .08; dirty = true; } } });

// ---- words ----------------------------------------------------------------------------------------------------------------------------------
function say() {
  if (!L) return; const bg = lang === 'bg', P = L.pois; let a, b = ''; $('#bar').hidden = mode !== 'drive';
  if (mode === 'drive') { const t = fly ? fly.currentTime : 0, W = L.flight; let i = 0; while (i < W.length - 1 && W[i + 1][0] <= t) i++; a = W[i][bg ? 3 : 1]; b = W[i][bg ? 4 : 2]; $('#bar i').style.width = `${(clamp(fly?.duration ? t / fly.duration : 0, 0, 1) * 100).toFixed(1)}%`; }
  else if (mode === 'walk') { a = at ? T.spots[at] : T.home; b = room?.at === at ? T.hint : T.wait; } else { const p = P[pins.on]; a = p ? p[bg ? 0 : 1] : T.home; const m = P.slice(0, 6).map(p => p[5]); b = pins.on < 0 && pins.on !== null ? `${Math.min(...m)}–${Math.max(...m)} ${T.driveMin}` : p ? `${p[4] ? `${p[4]} ${T.walkMin}, ` : ''}${p[5]} ${T.driveMin}` : engaged ? T.hintAir : T.hintTouch; }
  if ($('#t1').textContent !== a) $('#t1').textContent = a; if ($('#t2').textContent !== b) $('#t2').textContent = b;
}
function buttons() {
  const G = $('#go'), n = (k, s) => SMALL.matches && T.short[k] || s, b = (html, f, on) => { const e = document.createElement('button'); e.innerHTML = html; if (on !== undefined) e.setAttribute('aria-pressed', on); e.onclick = f; return e; }; G.classList.toggle('places', mode === 'aerial');
  if (mode === 'drive') G.replaceChildren(b(!fly || fly.paused ? T.play : T.pause, () => { if (!fly) return; fly.paused ? fly.play().catch(() => { }) : fly.pause(); setTimeout(buttons, 60); }), b(n('skip', T.skip), () => setMode('aerial')));
  else if (mode === 'walk') G.replaceChildren(...Object.keys(L.spots).map(k => b(n(k, T.spots[k]), () => go(k), k === at)));
  else { const x = G.scrollLeft; G.replaceChildren(b(`<span>${T.near}<small>${T.all}</small></span>`, () => show(-1), pins.on === -1), ...L.pois.slice(0, -1).map((p, i) => b(`${icon(p[6])}<span>${p[lang === 'bg' ? 7 : 8]}<small>${howFar(p, T)}</small></span>`, () => show(i), pins.on === i))); G.scrollLeft = x; const o = G.querySelector('[aria-pressed=true]'); if (o) G.scrollTo({ left: o.offsetLeft - (G.clientWidth - o.offsetWidth) / 2, behavior: STILL ? 'auto' : 'smooth' }); }
}
function labels() {
  document.documentElement.lang = lang; for (const b of document.querySelectorAll('#top button')) { b.textContent = T[b.dataset.m]; b.onclick = () => setMode(b.dataset.m); } $('#lang').textContent = T.lang; $('#info').textContent = T.info; $('#cred').innerHTML = credits(T);
  $('#lang').onclick = () => { lang = lang === 'en' ? 'bg' : 'en'; T = TXT[lang]; labels(); buttons(); say(); dirty = true; }; $('#info').onclick = () => { $('#cred').hidden = !$('#cred').hidden; };
  const y = new Map(L.pois.map(p => [p[2] + ',' + p[3], p[9]])); pins ||= new Pins(L.pois, (x, z) => y.get(x + ',' + z) - 7, show); pins.label(lang, T); home?.remove(); home = document.createElement('div'); home.className = 'tag home'; home.textContent = T.home; const b = document.createElement('b'); b.textContent = T.homeSub; home.append(b); document.body.append(home);
}
let last = 0; function loop(t) {
  requestAnimationFrame(loop); if (!seen || document.hidden) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (mode !== 'aerial') { if (dirty) { if (!room) hold(); place(dt); dirty = false; } living(t, dt); return; }
  const live = dirty || drag.on || Math.abs(spin) > .01 || !turned && !engaged && spot === null && !STILL; if (live) { dirty = false; aerial(dt); still = 40; } if (live || still-- > 0) place(dt); living(t, dt);          // at rest the picture itself is not drawn again; only the people move, thirty times a second
}
let still = 0;
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (!seen) { calm(); fly?.pause(); } else if (fly) buttons(); }).observe(canvas);

async function boot() {
  document.body.classList.add('embed'); const r = await fetch(DIR + 'lite.json' + v); if (!r.ok) throw new Error('lite.json ' + r.status); L = await r.json(); yaw = L.yaw; labels(); fit(); addEventListener('resize', () => { fit(); look(); if (mode === 'aerial') buttons(); }); SMALL.addEventListener?.('change', buttons);
  document.body.dataset.mode = 'aerial'; for (const b of document.querySelectorAll('#top button')) b.setAttribute('aria-pressed', b.dataset.m === 'aerial'); buttons(); say(); if (covered()) $('#load').style.transition = 'none'; const first = picture(S.ring[near(yaw)].u, true); first.then(people).catch(() => { }); await first; requestAnimationFrame(loop); setTimeout(() => $('#load').classList.add('off'), 120);
}
window.__twin = { lite: true, site: true, ORBIT: { get yaw() { return yaw; }, get pitch() { return 0; } }, stat: { fps: 60 }, get state() { return { mode, at, spot, turned, engaged, eye: cam && { p: cam.p, fov: lens(cam).fov }, shown: shown.slice(), unpacked: ready.size, people: life?.n || 0, fetched: have.size }; } };
boot().catch(e => { console.error(e); $('#lp').textContent = String(e.message || e); });
