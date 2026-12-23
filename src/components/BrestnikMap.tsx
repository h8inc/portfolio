import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Hand } from 'lucide-react';

/** What the page uses of the map inside the frame (window.__twin, set by src/main.js and src/lite.js in the map). */
type Twin = {
  ORBIT: { yaw: number; r: number; tr: number; sway: number };
  HOME?: { yaw: number };
  homeR?: () => number;
  /** Only on the light map */
  state?: { mode: string; spot: number | null; turned: boolean; people?: number };
};
declare global {
  interface Window {
    /** The page's first picture is still in front; the light map keeps still behind it (src/lite.js in the map). */
    __lifeFirst?: boolean;
  }
}
type MapWindow = Window & { __twin?: Twin; __hold?: boolean };

/** The map picks its own version by screen. A new frame can have no width for a moment and pass for a phone, so on a computer the page asks by name: `lite` for the views, `light=0` for the full model. */
const SRC = '/brestnik-map/?embed&lang=en';
const SWAY = { reach: 0.13, pace: 0.11 }; // how the full map sways when nobody touches it (stepOrbit in src/main.js)
const PICTURE_SHAPE = 1080 / 720; // the views in the light map
const FADE = 700;
const QUIET = 1500; // nobody has touched the map for this long
const FIRST = 3000; // the light map always gets this long to itself

const inside = (f: HTMLIFrameElement | null) => f?.contentWindow as MapWindow | null | undefined;
const opened = (f: HTMLIFrameElement | null) => !!f?.contentDocument?.querySelector('#load.off');

/** Move the buttons inside the map down, clear of the site menu that floats over it. On a small screen they sit at the bottom instead. */
function clearMenu(map: HTMLIFrameElement) {
  const style = map.contentDocument?.createElement('style');
  if (!style) return;
  style.textContent = '#top, #opt { margin-top: 72px }';
  map.contentDocument?.head.append(style);
}

/** The map zooms on scroll once it has been dragged. At full width that would hold the page still, so only a pinch gets through. */
function keepPageScrolling(map: HTMLIFrameElement) {
  map.contentWindow?.addEventListener('wheel', (e) => !e.ctrlKey && e.stopPropagation(), { capture: true });
}

/** Building the model holds the whole page still for two or three seconds. It starts when its last file arrives, so one small file is handed over only once `free` says so.
 *  If the map has asked for the file already, nothing is held back and it builds straight away. */
function buildWhen(map: HTMLIFrameElement, free: () => boolean) {
  const w = map.contentWindow;
  if (!w) return;
  const load = w.fetch.bind(w);
  w.fetch = async (what, how) => {
    const file = await load(what, how);
    if (String(what).includes('data/sky.json')) {
      while (!free()) await new Promise((next) => setTimeout(next, 100));
    }
    return file;
  };
}

/** Edge to edge, starting under the site menu (68px is the room the site leaves for it), and a little shorter than the window, so there is always some page left to scroll with.
 *
 *  The full model is about 30 MB and takes seconds to build. So a computer first gets the light map that phones use: views made beforehand from the same model, which turn
 *  and answer at once. The model loads behind it and takes over at the same angle, when nobody is in the middle of a drag, a walk or the flight. Phones stay on the light map. */
export function BrestnikMap() {
  const [phone] = useState(() => window.matchMedia('(max-width:820px)').matches || window.matchMedia('(pointer:coarse)').matches);
  const [stage, setStage] = useState<'light' | 'both' | 'swap' | 'full'>('light');
  const [hint, setHint] = useState<'wait' | 'on' | 'off'>('wait');
  const light = useRef<HTMLIFrameElement>(null);
  const full = useRef<HTMLIFrameElement>(null);
  const held = useRef(false);
  const touched = useRef(0);
  const openedAt = useRef(0);
  const slot = useRef<HTMLDivElement>(null);
  const [first] = useState(() => document.getElementById('first'));

  const ready = (map: HTMLIFrameElement) => {
    clearMenu(map);
    keepPageScrolling(map);
    const w = map.contentWindow;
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

  // The light map is up: show the hint, and start on the full one
  useEffect(() => {
    if (stage !== 'light') return;
    const t = setInterval(() => {
      if (!opened(light.current)) return;
      clearInterval(t);
      openedAt.current = Date.now();
      setHint((h) => (h === 'wait' ? 'on' : h));
      // A map without the light opening has loaded the full model already
      if (!phone && inside(light.current)?.__twin?.state) setStage('both');
    }, 100);
    return () => clearInterval(t);
  }, [stage, phone]);

  // The full map is up: let it draw once, rest it, and wait for a quiet moment
  useEffect(() => {
    if (stage !== 'both') return;
    let up = 0;
    const t = setInterval(() => {
      const w = inside(full.current);
      const to = w?.__twin;
      const from = inside(light.current)?.__twin;
      if (!w || !to?.HOME || !opened(full.current)) return;
      if (++up < 6) return;
      const s = from?.state;
      if (held.current || !from || !s || s.mode !== 'aerial' || s.spot !== null) {
        w.__hold = true;
        return;
      }
      clearInterval(t);
      const o = to.ORBIT;
      const off = from.ORBIT.yaw - to.HOME.yaw;
      if (s.turned) {
        o.sway = -1;
        o.yaw = from.ORBIT.yaw;
      } else {
        o.sway = Math.asin(Math.max(-1, Math.min(1, off / SWAY.reach))) / SWAY.pace;
      }
      // On a wide screen the views are cropped, which looks closer. Start there and ease back.
      const home = to.homeR?.() ?? o.r;
      o.r = home * Math.min(1, PICTURE_SHAPE / (w.innerWidth / w.innerHeight));
      o.tr = home;
      w.__hold = false;
      setStage('swap');
    }, 100);
    return () => clearInterval(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'swap') return;
    const t = setTimeout(() => setStage('full'), FADE + 150);
    return () => clearTimeout(t);
  }, [stage]);

  const frame = 'absolute inset-0 block h-full w-full border-0';
  return (
    <section id="map" aria-label="Look around" className="relative -mt-[68px] h-[88svh] min-h-[560px] w-full overflow-hidden bg-[#111] [@media(max-height:500px)]:min-h-[94svh]">
      {stage !== 'light' && (
        <iframe key="full" ref={full} src={`${SRC}&light=0`} title="3D map of the homes and the area around them" allow="fullscreen" data-active={stage === 'swap' || stage === 'full' || undefined} inert={stage === 'both'} onLoad={(e) => { ready(e.currentTarget); buildWhen(e.currentTarget, quiet); }} className={frame} />
      )}
      {stage !== 'full' && (
        <iframe key="light" ref={light} src={phone ? SRC : `${SRC}&lite`} title="Map of the homes and the area around them" allow="fullscreen" data-active={stage === 'light' || stage === 'both' || undefined} inert={stage === 'swap'} onLoad={(e) => ready(e.currentTarget)} style={{ transition: `opacity ${FADE}ms` }} className={`${frame} ${stage === 'swap' ? 'pointer-events-none opacity-0' : ''}`} />
      )}
      <div ref={slot} className="pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-[66%] sm:top-[76%] flex justify-center transition-opacity duration-300 ${hint === 'on' ? 'opacity-100' : 'opacity-0'}`}>
        <span className="brestnik-drag flex items-center gap-2 rounded-full border-[3px] border-black bg-[#FAF7F0] px-5 py-2.5 text-base font-bold text-[#130F25] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" style={{ fontFamily: 'Aeonik Extended' }}>
          <Hand className="h-5 w-5" />
          Drag me
        </span>
      </div>
    </section>
  );
}
