import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Hand } from 'lucide-react';

/** What the page uses of the light map inside its frame (window.__twin, set by src/lite.js in the map). */
type Twin = {
  ORBIT: { yaw: number };
  /** Only on the light map */
  state?: { mode: string; spot: number | null; turned: boolean; engaged: boolean; people?: number; eye?: { p: number[]; fov: number } | null };
};
/** What the full model tells the page (src/page.js in the map). */
type Told = { map?: string; id?: number; url?: string; a?: number; b?: number; down?: boolean };
declare global {
  interface Window {
    /** The page's first picture is still in front; the light map keeps still behind it (src/lite.js in the map). */
    __lifeFirst?: boolean;
    /** When the people on the map started walking; both maps go by it, so nobody jumps when one takes over from the other. */
    __lifeT0?: number;
  }
}
type MapWindow = Window & { __twin?: Twin; /** the light map stops swaying */ __still?: boolean };

/** The map picks its own version by screen. A new frame can have no width for a moment and pass for a phone, so on a computer the page asks by name: `lite` for the views, `light=0` for the full model. */
const SRC = '/brestnik-map/?embed&lang=en';
const FADE = 700;
const QUIET = 1500; // nobody has touched the map for this long
const FIRST = 3000; // the light map always gets this long to itself
const MENU = 72; // the site menu floats over the top of the map
const DEAF = 8000; // the model has not said a word for this long

/** Building the model takes seconds of hard work. Chrome and its relatives run a sandboxed frame in a process of its own, so there it can never stop the page. The others would run it in the page's own process all the same. */
const APART = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands?.some((b) => b.brand === 'Chromium') ?? false;

const inside = (f: HTMLIFrameElement | null) => f?.contentWindow as MapWindow | null | undefined;
const opened = (f: HTMLIFrameElement | null) => !!f?.contentDocument?.querySelector('#load.off');

/** Move the buttons inside the map down, clear of the site menu that floats over it. On a small screen they sit at the bottom instead. */
function clearMenu(map: HTMLIFrameElement) {
  const style = map.contentDocument?.createElement('style');
  if (!style) return;
  style.textContent = `#top, #opt { margin-top: ${MENU}px }`;
  map.contentDocument?.head.append(style);
}

/** The map zooms on scroll once it has been dragged. At full width that would hold the page still, so only a pinch gets through. */
function keepPageScrolling(map: HTMLIFrameElement) {
  map.contentWindow?.addEventListener('wheel', (e) => !e.ctrlKey && e.stopPropagation(), { capture: true });
}

/** Views of the ring (lite/tall-096.webp) that the light map fetches ahead in case somebody turns it, the nearest first. It gets a few at once, so a drag answers at once. */
const AHEAD = /\/lite\/(tall|wide)-\d+\.webp/;
const AT_ONCE = 6;

/** Nobody has turned the map yet, and most people scroll on: keep the other views back until somebody does. Gives back what lets them go. */
function holdAhead(map: HTMLIFrameElement) {
  const w = map.contentWindow as (Window & typeof globalThis) | null;
  const held: (() => void)[] = [];
  let passed = 0;
  if (!w) return () => {};
  const get = w.fetch.bind(w);
  w.fetch = (what, how) => {
    if (how?.priority !== 'low' || !AHEAD.test(new URL(String(what), w.location.href).pathname) || ++passed <= AT_ONCE) return get(what, how);
    // the map gives up on a view after half a minute; that time must not count while it is kept back
    return new Promise((ok, no) => held.push(() => get(what, { ...how, signal: how.signal?.aborted ? undefined : how.signal }).then(ok, no)));
  };
  return () => {
    w.fetch = get;
    held.splice(0).forEach((go) => go());
  };
}

/** Somebody takes hold of the map: a drag to the side or a click. On a phone a swipe down the page starts on the map too, and is not one. */
function onTurn(w: Window, then: () => void) {
  let from: [number, number] | null = null;
  const done = () => { w.removeEventListener('pointerdown', down, true); w.removeEventListener('pointermove', move, true); w.removeEventListener('click', done, true); w.removeEventListener('keydown', done, true); then(); };
  const down = (e: PointerEvent) => { from = [e.clientX, e.clientY]; };
  const move = (e: PointerEvent) => {
    if (!from || !e.buttons) return;
    const x = Math.abs(e.clientX - from[0]), y = Math.abs(e.clientY - from[1]);
    if (x > 6 && x > y) done();
  };
  w.addEventListener('pointerdown', down, true);
  w.addEventListener('pointermove', move, true);
  w.addEventListener('click', done, true);
  w.addEventListener('keydown', done, true);
}

/** The files of the map, and nothing else, for a frame that keeps none of its own between visits. */
const mapFile = (url = '') => {
  const u = new URL(url, window.location.href);
  return u.origin === window.location.origin && u.pathname.startsWith('/brestnik-map/public/') ? u.href : null;
};

/** Edge to edge, starting under the site menu (68px is the room the site leaves for it), and a little shorter than the window, so there is always some page left to scroll with.
 *
 *  The full model is about 30 MB and takes seconds to build. So a computer first gets the light map that phones use: views made beforehand from the same model, which turn
 *  and answer at once. Once somebody turns it, the model loads behind it and takes over at the same angle, when nobody is in the middle of a drag, a walk or the flight. Who only scrolls past never downloads it. Phones stay on the light map.
 *  The page and the model speak only by messages (src/page.js in the map), since the model may be in another process. */
function Maps() {
  const [phone] = useState(() => window.matchMedia('(max-width:820px)').matches || window.matchMedia('(pointer:coarse)').matches);
  const [stage, setStage] = useState<'light' | 'both' | 'swap' | 'full'>('light');
  const [hint, setHint] = useState<'wait' | 'on' | 'off'>('wait');
  const [turned, setTurned] = useState(false);
  const [apart, setApart] = useState(APART);
  const [ready, setReady] = useState(false);
  const light = useRef<HTMLIFrameElement>(null);
  const full = useRef<HTMLIFrameElement>(null);
  const held = useRef(false);
  const touched = useRef(0);
  const openedAt = useRef(0);
  const slot = useRef<HTMLDivElement>(null);
  const [first] = useState(() => document.getElementById('first'));

  const lightIsIn = (map: HTMLIFrameElement) => {
    clearMenu(map);
    keepPageScrolling(map);
    const w = inside(map);
    if (w) w.__still = true; // without a sway, on phones as on big screens; the people in it walk on (scripts/brestnik/map_views.py)
    const letGo = holdAhead(map);
    if (w) onTurn(w, () => { letGo(); setTurned(true); });
    w?.addEventListener('pointerdown', () => { held.current = true; touched.current = Date.now(); setHint('off'); }, true);
    w?.addEventListener('click', () => setHint('off'), true); // also when the page presses a button in the map
    for (const end of ['pointerup', 'pointercancel']) w?.addEventListener(end, () => { held.current = false; touched.current = Date.now(); }, true);
  };
  const quiet = () => {
    const s = inside(light.current)?.__twin?.state;
    return !held.current && Date.now() - touched.current > QUIET && Date.now() - openedAt.current > FIRST && (!s || (s.mode === 'aerial' && s.spot === null));
  };

  // The first picture came with the page (brestnik-first.ts). Take it into the page, so it scrolls along
  useLayoutEffect(() => {
    if (!first || !slot.current) return;
    first.classList.add('held');
    slot.current.append(first);
  }, [first]);

  // The light map behind it shows the same view with the same people in the same places: let go of the picture
  useEffect(() => {
    if (!first) return;
    let up = 0;
    const t = setInterval(() => {
      const d = light.current?.contentDocument?.querySelector('#load');
      if (!opened(light.current) || !d || Number(getComputedStyle(d).opacity) > 0.02) return;
      if (!touched.current && !inside(light.current)?.__twin?.state?.people && ++up < 15) return; // somebody dragging wants to see it turn
      clearInterval(t);
      first.style.opacity = '0';
      setTimeout(() => { window.__lifeFirst = false; first.remove(); }, 380);
    }, 100);
    return () => {
      clearInterval(t);
      setTimeout(() => { if (!first.isConnected) window.__lifeFirst = false; }); // left the page before the map opened
    };
  }, [first]);

  // The light map is up: show the hint, and once somebody turns it, start on the full one
  useEffect(() => {
    if (stage !== 'light') return;
    const t = setInterval(() => {
      if (!opened(light.current)) return;
      clearInterval(t);
      openedAt.current ||= Date.now();
      setHint((h) => (h === 'wait' ? 'on' : h));
      // A map without the light opening has loaded the full model already
      if (turned && !phone && inside(light.current)?.__twin?.state) setStage('both');
    }, 100);
    return () => clearInterval(t);
  }, [stage, phone, turned]);

  // Listen to the model, and answer it
  useLayoutEffect(() => {
    if (stage === 'light') return;
    let heard = false;
    let probe: number[] | null = null;
    let waiting = 0;
    const say = (page: string, more: object = {}, move: Transferable[] = []) => full.current?.contentWindow?.postMessage({ page, ...more }, '*', move);
    const onMessage = async (e: MessageEvent<Told>) => {
      if (!full.current || e.source !== full.current.contentWindow) return;
      const m = e.data;
      if (m.map === 'hello') {
        heard = true;
        // The model now stands still for a moment on purpose. If the page goes on ticking meanwhile, they do not share a process
        const ticks: number[] = (probe = []);
        const { port1, port2 } = new MessageChannel();
        const until = Date.now() + 1000;
        port1.onmessage = () => { ticks.push(Date.now()); if (probe === ticks && Date.now() < until) setTimeout(() => port2.postMessage(0), 1); };
        port2.postMessage(0);
        say('welcome', { t0: (window.__lifeT0 ??= Date.now()), top: MENU });
      } else if (m.map === 'spun') {
        const own = !!probe?.some((t) => t > (m.a ?? 0) + 8 && t < (m.b ?? 0) - 8);
        probe = null;
        full.current.dataset.own = String(own);
        say('own', { own });
      } else if (m.map === 'file') {
        const url = mapFile(m.url);
        try {
          if (!url) throw new Error('not a map file');
          const file = await fetch(url);
          const body = await file.arrayBuffer();
          say('file', { id: m.id, status: file.status, type: file.headers.get('content-type'), body }, [body]);
        } catch {
          say('file', { id: m.id });
        }
      } else if (m.map === 'loaded') {
        // In the page's own process the building would still take work from the light map, so there it waits until nobody is touching it
        const go = () => full.current?.dataset.own === 'true' || quiet();
        if (go()) say('build');
        else waiting = window.setInterval(() => { if (go()) { clearInterval(waiting); say('build'); } }, 100);
      } else if (m.map === 'ready') setReady(true);
      else if (m.map === 'shown') {
        if (!held.current) setStage((s) => (s === 'both' ? 'swap' : s));
        else { setReady(false); setTimeout(() => setReady(true), 200); } // somebody took hold of the light map in the meantime: once more, later
      }
      else if (m.map === 'touch') {
        held.current = !!m.down;
        touched.current = Date.now();
        if (m.down) setHint('off');
      }
    };
    window.addEventListener('message', onMessage);
    // A frame on its own that never speaks up could not read its files: open it the plain way instead
    const deaf = apart ? setTimeout(() => { if (!heard) setApart(false); }, DEAF) : undefined;
    return () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(deaf);
      clearInterval(waiting);
    };
    // the listener lives as long as the model's frame does
  }, [stage === 'light', apart]); // eslint-disable-line react-hooks/exhaustive-deps

  // The model stands ready behind the light map: hand over at a quiet moment, on exactly the picture the light map is showing
  useEffect(() => {
    if (stage !== 'both' || !ready) return;
    const t = setInterval(() => {
      const from = inside(light.current)?.__twin;
      const s = from?.state;
      if (held.current || !from || !s || s.mode !== 'aerial' || s.spot !== null) return;
      clearInterval(t);
      const w = inside(light.current);
      if (w) w.__still = true;
      full.current?.contentWindow?.postMessage({ page: 'take', yaw: from.ORBIT.yaw, turned: s.turned, eye: s.eye, engaged: s.engaged }, '*');
    }, 100);
    return () => clearInterval(t);
  }, [stage, ready]);

  useEffect(() => {
    if (stage !== 'swap') return;
    const t = setTimeout(() => {
      setStage('full');
      full.current?.contentWindow?.postMessage({ page: 'gone' }, '*');
    }, FADE + 100);
    return () => clearTimeout(t);
  }, [stage]);

  const frame = 'absolute inset-0 block h-full w-full border-0';
  return (
    <>
      {stage !== 'light' && (
        <iframe key={apart ? 'full, apart' : 'full'} ref={full} src={`${SRC}&light=0&page`} sandbox={apart ? 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads' : undefined} title="3D map of the homes and the area around them" allow="fullscreen" data-active={stage === 'swap' || stage === 'full' || undefined} inert={stage === 'both'} className={frame} />
      )}
      {stage !== 'full' && (
        <iframe key="light" ref={light} src={phone ? SRC : `${SRC}&lite`} title="Map of the homes and the area around them" allow="fullscreen" data-active={stage === 'light' || stage === 'both' || undefined} inert={stage === 'swap'} onLoad={(e) => lightIsIn(e.currentTarget)} style={{ transition: `opacity ${FADE}ms` }} className={`${frame} ${stage === 'swap' ? 'pointer-events-none opacity-0' : ''}`} />
      )}
      <div ref={slot} className="pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-[66%] sm:top-[76%] flex justify-center transition-opacity duration-300 ${hint === 'on' ? 'opacity-100' : 'opacity-0'}`}>
        <span className="brestnik-drag flex items-center gap-2 rounded-full border-[3px] border-black bg-[#FAF7F0] px-5 py-2.5 text-base font-bold text-[#130F25] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" style={{ fontFamily: 'Aeonik Extended' }}>
          <Hand className="h-5 w-5" />
          Drag me
        </span>
      </div>
    </>
  );
}

/** A browser keeps a page somebody has left whole for a while, in case they come back, and with it the model: about 2 GB of graphics memory for every visit.
 *  So the maps go when the page is left, and start again if it is brought back. */
export function BrestnikMap() {
  const [visit, setVisit] = useState(1);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const leave = (e: PageTransitionEvent) => e.persisted && flushSync(() => setAway(true));
    const back = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      setVisit((v) => v + 1);
      setAway(false);
    };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', back);
    return () => {
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', back);
    };
  }, []);
  return (
    <section id="map" aria-label="Look around" className="relative -mt-[68px] h-[88svh] min-h-[560px] w-full overflow-hidden bg-[#111] [@media(max-height:500px)]:min-h-[94svh]">
      {!away && <Maps key={visit} />}
    </section>
  );
}
