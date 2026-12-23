// The places close by, as pins on the map (owner, 2026-12-23: school, winery, supermarket, kindergarten, bus stop). A pin stands over its place;
// when the place is out of the view it waits at that edge of the screen, so all of them are there from the first view. A tap flies towards the place.
const ICON = {                                                         // 24 x 24, drawn with one line
  winery: ['#9c2f4f', 'M7 3h10l-.6 5.2a4.4 4.4 0 0 1-8.8 0zM12 12.8V20M8.5 20.5h7M7.6 7.5h8.8'], pharmacy: ['#3f8f55', 'M10.2 20.3a4.6 4.6 0 0 1-6.5-6.5L13.8 3.7a4.6 4.6 0 0 1 6.5 6.5zM8.7 8.8l6.5 6.5'],
  bus: ['#2f6db3', 'M5 5.5h14V17H5zM5 11.5h14M8 17v2.5M16 17v2.5M8 14.3h.01M16 14.3h.01'], super: ['#2f7f77', 'M3 4.5h2.6l2.2 10.2h9.6L19.5 8H6.4M9 19h.01M16.5 19h.01'],
  school: ['#b9801c', 'M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.6v4.6c3 2.4 8 2.4 11 0v-4.6M21.5 9.5V15'], kindergarten: ['#cf6242', 'M4 13h7v7H4zM13 13h7v7h-7zM8.5 4.5h7v7h-7z'],
  fuel: ['#59636f', 'M5 20.5V4h8.5v16.5M4 20.5h10.5M7.5 7h3.5v3.5H7.5M13.5 12h2v5a1.7 1.7 0 0 0 3.4 0V9L16.5 6.5'], hospital: ['#c23b4e', 'M9.3 4h5.4v5.3H20v5.4h-5.3V20H9.3v-5.3H4V9.3h5.3z'], centre: ['#6a5a9a', 'M4 20.5V9.5h6v11M10 20.5V4h10v16.5M3 20.5h18M13.5 8h3M13.5 12h3M13.5 16h3'] };
export const icon = k => `<i style="background:${ICON[k][0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k][1]}"/></svg></i>`;
export const howFar = (o, T) => o[4] ? `${o[4]} ${T.walkMin}` : `${o[5]} ${T.driveMin}`;                      // on foot where that is known
const NEAR = 2000, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), far = (a, c) => Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z);

export class Pins {
  constructor(places, H, tap) { this.all = places.map((o, i) => ({ o, i, at: { x: o[2], y: H(o[2], o[3]) + 7, z: o[3] }, near: Math.hypot(o[2], o[3]) < NEAR, waits: o[6] !== 'fuel', tap: () => tap(i) })).sort((a, b) => a.at.x ** 2 + a.at.z ** 2 - b.at.x ** 2 - b.at.z ** 2); this.on = null; }
  label(lang, T) {                                                   // the words, and how much room each pin takes with and without its name
    const bg = lang === 'bg'; for (const a of this.all.slice().reverse()) {              // the nearest last, so it lies over the sticks of those pushed up behind it
      a.e?.remove(); const e = a.e = document.createElement('button'), o = a.o, time = howFar(o, T); e.type = 'button'; e.className = 'pin'; e.innerHTML = `${icon(o[6])}<span><u>${o[bg ? 7 : 8]}</u><b>${time}</b></span>`; e.setAttribute('aria-label', `${o[bg ? 0 : 1]}, ${time}`); e.onclick = a.tap; document.body.append(e);
      a.w = e.offsetWidth; a.h = e.offsetHeight; e.classList.add('edge', 'left'); a.we = e.offsetWidth; e.classList.remove('edge', 'left'); a.side = 0; a.x = null; a.up = 0; a.shown = null;
    }
  }
  // rule(a, d): does this pin belong in the view as it is; edge: may it wait at the side of the screen; taken: boxes already in use [x0, y0, x1, y1]
  place(c, dt, rule, edge, taken, floor, top) {
    const W = innerWidth, Hh = innerHeight, k = 1 - Math.exp(-dt * 7), t = Math.tan(c.fov * Math.PI / 360), room = 8, L = [];
    for (const a of this.all) {
      const d = far(a.at, c.position); let s = rule(a, d); if (s) {
        const { x: X, y: Y, z: Z } = a.at, m = c.matrixWorldInverse.elements, p = { x: m[0] * X + m[4] * Y + m[8] * Z + m[12], y: m[1] * X + m[5] * Y + m[9] * Z + m[13], z: m[2] * X + m[6] * Y + m[10] * Z + m[14] }, front = p.z < -1, x = front ? (p.x / -p.z / (t * c.aspect) * .5 + .5) * W : p.x < 0 ? -1e4 : 1e4, half = a.w / 2 + room; let y = front ? (.5 - p.y / -p.z / t * .5) * Hh : NaN;
        a.side = x < half - 14 ? -1 : x > W - half + 14 ? 1 : 0; if (a.side && !(edge && a.near && a.waits || this.on === a.i)) s = false; else {
          if (a.side) { y = (.5 - Math.tan(Math.atan2(Y - c.position.y, Math.hypot(X - c.position.x, Z - c.position.z)) - Math.asin(clamp(-m[6], -1, 1))) / t * .5) * Hh; }       // at the side it keeps the height it has in the landscape
          if (!a.side && (y < 30 || y > floor + 60)) s = false; a.ax = a.side ? a.side < 0 ? a.we / 2 : W - a.we / 2 : x; a.ay = clamp(y, top + a.h, floor);
        }
      }
      if (a.shown !== s) { a.shown = s; a.e.style.visibility = s ? 'visible' : 'hidden'; a.x = null; } if (s) L.push(a);
    }
    for (const side of [-1, 1]) { const E = L.filter(a => a.side === side), g = E[0]?.h + 4; E.forEach((a, i) => { a.ay = clamp(E[0].ay, top + g * E.length, floor) - i * g; }); }      // a column, the nearest at its foot, low enough for all of them
    for (const a of L) {                                               // one after another, nearest first: what is taken pushes the next one up
      const w = (a.side ? a.we : a.w) / 2 + 3, h = a.h + 3; let up = a.side ? 0 : 20, n = 0; for (; n < 14; n++) { const y1 = a.ay - up, y0 = y1 - h, b = taken.find(b => a.ax - w < b[2] && a.ax + w > b[0] && y0 < b[3] && y1 > b[1]); if (!b) break; up = a.ay - b[1] + 1; }
      if (a.ay - up - h < top - 5) {                                         // no room above: the first gap below, or not at all
        let y0 = Math.max(top, a.ay - h), b; for (n = 0; n < 14 && (b = taken.find(b => a.ax - w < b[2] && a.ax + w > b[0] && y0 < b[3] && y0 + h > b[1])); n++) y0 = b[3] + 1; if (!a.near || b || y0 + h > floor || !a.side && y0 + h - a.ay > 100) { a.e.style.visibility = 'hidden'; a.shown = false; a.x = null; continue; } up = a.ay - y0 - h;
      }
      taken.push(a.box = [a.ax - w, a.ay - up - h, a.ax + w, a.ay - up]);
      const cls = a.side ? 'edge' + (a.side < 0 ? ' left' : ' right') : ''; if (a.cls !== cls || a.x === null) { a.e.className = `pin ${cls}${this.on === a.i ? ' on' : ''}`; a.cls = cls; } else a.e.classList.toggle('on', this.on === a.i);
      if (a.x === null) { a.x = a.ax; a.up = up; a.y = a.ay; } else { a.up += (up - a.up) * k; a.x = a.side || a.was ? a.x + (a.ax - a.x) * k : a.ax; a.y = a.side ? a.y + (a.ay - a.y) * k : a.ay; if (a.was && Math.abs(a.x - a.ax) < 1.5) a.was = 0; } if (a.side) a.was = 1;
      a.e.style.transform = `translate(${a.x.toFixed(1)}px,${(a.y - a.up).toFixed(1)}px) translate(-50%,-100%)`; a.e.style.setProperty('--s', a.side ? '0px' : `${Math.max(0, a.up).toFixed(0)}px`);
    }
    L.forEach((a, i) => { if (a.shown && !a.side && L.some((b, j) => j > i && b.shown && a.ax > b.box[0] && a.ax < b.box[2] && b.box[1] >= a.box[3] - 2 && b.box[1] < a.ay)) a.e.style.setProperty('--s', '0px'); });      // no line across a pin that had to go below
  }
}
