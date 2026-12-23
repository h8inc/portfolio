// The website around the map. It opens the full model with &page and speaks to it only by messages, because the browser is asked to run this frame in a process of
// its own (iframe sandbox): then nothing the model does, however long, can stop the page or the light map in front of it (the owner, 2026-12-23: "има същия проблем, накъсано замръзване").
// The other half is src/components/BrestnikMap.tsx in the portfolio.  To the page: hello, spun, file, loaded, ready, shown, touch.  From it: welcome, own, file, build, take, gone.
import { apart } from './engine.js';
export const PAGE = /[?&]page\b/.test(location.search) && parent !== window;
export const told = { t0: 0, take: null, gone: null };
export const tell = (map, more = {}) => { if (PAGE) parent.postMessage({ map, ...more }, '*'); };
const files = new Map(), gate = () => { let open; const p = new Promise(r => { open = r; }); p.open = open; return p; }, late = ms => new Promise(r => setTimeout(r, ms));
export const met = gate(), build = gate(); let n = 0;
if (PAGE) {
  addEventListener('message', e => {
    if (e.source !== parent) return; const m = e.data || {};
    if (m.page === 'welcome') {
      told.t0 = m.t0 || 0; if (m.top) { const s = document.createElement('style'); s.textContent = `#top, #opt { margin-top: ${m.top}px }`; document.head.append(s); }      // clear of the site menu that floats over the map
      const a = Date.now(); while (Date.now() - a < 40); tell('spun', { a, b: Date.now() });                      // stand still on purpose: if the page went on meanwhile, this frame really has a process of its own
    } else if (m.page === 'own') { apart(m.own); met.open(true); }
    else if (m.page === 'file') { const f = files.get(m.id); files.delete(m.id); f?.(m); }
    else if (m.page === 'build') build.open(); else if (m.page === 'take') told.take?.(m); else if (m.page === 'gone') told.gone?.();
  });
  addEventListener('wheel', e => { if (!e.ctrlKey) e.stopPropagation(); }, { capture: true });                    // at full width a zooming map would hold the page still, so only a pinch gets through
  addEventListener('pointerdown', () => tell('touch', { down: true }), true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => tell('touch', { down: false }), true);
  if (self.origin === 'null') {                                       // such a frame keeps no files between visits, so the page fetches them, from what the browser has already
    const own = self.fetch.bind(self); self.fetch = async (what, how) => {
      const u = new URL(what.url || what, document.baseURI); if (!/^https?:$/.test(u.protocol) || !await met) return own(what, how);
      const m = await new Promise(r => { const id = ++n; files.set(id, r); tell('file', { id, url: u.href }); }); return m.body ? new Response(m.body, { status: m.status, headers: { 'Content-Type': m.type || '' } }) : own(what, how);
    };
  }
  tell('hello'); late(4000).then(() => met.open(false)); met.then(ok => { if (!ok) build.open(); });              // a page that does not answer: go on alone
} else { met.open(false); build.open(); }
