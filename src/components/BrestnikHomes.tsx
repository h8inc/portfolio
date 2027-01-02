import { Minus, Plus, ZoomIn } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import homes from '../data/brestnik-homes.json';
import { blend, FLOOR_TONE, HomesScene, LAST, STOPS, type Hit, type Pose } from '../lib/homes-scene';
import { scrollerOf, useNear } from '../lib/use-near';

const FOLDER = '/assets/brestnik/homes';
const headFont = { fontFamily: 'Aeonik Extended' } as const;
const SCREENS = 8.6; // how many screens of scrolling the ten stops take
const REST = 0.45; // and the last one stands still before the page goes on
const INTO = 0.14; // a click lands a little way into a stop, where nothing moves
const ZOOM = 1250; // ms from both buildings to one, or from one to the other
const STEP = 750; // ms from one floor to the next
type Side = 0 | 1;

const SIDES = ['Front building', 'Back building'] as const;
/** The floors as on the plans further down the page, from the roof to the ground. The stop is the first home on each. */
const FLOORS = [
  { floor: 4, name: 'Roof', stop: 7 },
  { floor: 3, name: 'Top floor', short: 'Top', stop: 5 },
  { floor: 2, name: 'Middle floor', short: 'Middle', stop: 3 },
  { floor: 1, name: 'Ground floor', short: 'Ground', stop: 1 }
] as const;

const home = (no: number) => homes.v14.find((h) => h.no === no)!;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** What the card says at a stop: a name and two short lines. */
function words(stop: number, side: number) {
  const s = STOPS[stop];
  if (s.all) return { title: 'Twelve homes', lines: ['Two on every floor, in two buildings.', 'Choose a building to look inside.'] };
  const h = home((s.home ?? s.roof!) + side * 6);
  if (s.roof) return { title: `Home ${h.no}`, lines: [`The whole roof above it, ${h.outside} m².`] };
  return {
    title: `Home ${h.no}`,
    lines: [
      `${h.beds} bedrooms${h.study ? ' and a study' : ''}, ${h.net} m².`,
      `${h.floor === 'top' ? 'Roof terrace' : 'Garden'}, ${h.outside} m²${h.balcony ? ', and a balcony' : ''}.`
    ]
  };
}

/**
 * The map above shows the place. This one is for choosing a home. It starts with both buildings. Click one, pinch or scroll to zoom in,
 * and it opens floor by floor with one home lit at a time together with its garden. Zoom out to choose the other building.
 */
export function BrestnikHomes() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const near = useNear(section, 300);
  const [stop, setStop] = useState(0);
  const [side, setSide] = useState<Side>(0);
  const engine = useRef<{ go: (stop: number, side: Side) => void; point: (k: Side | null) => void; hit: (x: number, y: number) => Hit } | null>(null);
  const all = Boolean(STOPS[stop].all);

  useLayoutEffect(() => {
    if (!near) return;
    const el = section.current!, box = stage.current!, scroller = scrollerOf(el) ?? document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let narrow = false; // on a phone the number would hide the garden, and the card has it anyway
    let frame = 0, before = 0, at = -1, here = 0, building: Side = 0, under: Side | null = null;
    /** A click starts from what is on screen and goes straight to the new place, without passing through the stops between them. */
    let from: Pose | null = null, began = 0, lasts = ZOOM, snap = false;
    /** While two fingers are on the picture it follows them. */
    let pull: { stop: number; side: Side; amount: number } | null = null, spent = false;

    const wake = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const scene = new HomesScene(canvas.current!, FOLDER, wake);

    const measure = () => {
      const s = box.getBoundingClientRect(), c = card.current!.getBoundingClientRect(), phone = c.width > s.width * 0.9;
      const more = inner.current!.parentElement!.clientHeight, closed = c.height - more, open = closed + inner.current!.scrollHeight;
      box.style.setProperty('--card', `${Math.round(c.height)}px`); // the note and the zoom buttons stand on top of it
      narrow = phone || box.clientHeight < 520;
      const wide = Math.round(c.left - s.left), tall = box.clientHeight, seen = Math.round(tall - parseFloat(getComputedStyle(box).scrollMarginBottom || '0'));
      return scene.measure(box.clientWidth, tall, phone ? [box.clientWidth, Math.round(tall - open) + 12] : [wide, seen], phone ? [box.clientWidth, Math.round(tall - closed) + 12] : [wide, seen], phone);
    };
    const place = (seen: number) => {
      const s = STOPS[here], no = (s.home ?? s.roof ?? 0) + building * 6, tags = scene.tags(here, building);
      tagRefs.current.forEach((t, i) => {
        if (!t) return;
        const tag = tags[i];
        if (!tag) { t.style.opacity = '0'; return; }
        const text = tag.text === 'garden' ? (narrow ? 'Garden' : `Garden ${home(no).outside} m²`) : tag.text === 'roof' ? `Roof terrace ${home(no).outside} m²` : tag.text;
        if (t.textContent !== text) t.textContent = text;
        t.style.backgroundColor = FLOOR_TONE[tag.floor];
        t.style.opacity = String(seen);
        t.style.transform = `translate3d(${tag.x.toFixed(1)}px, ${tag.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
      const shown = scene.ready ? clamp((scene.now!.out - 0.7) / 0.3) : 0;
      scene.feet().forEach((f, k) => {
        const pin = pinRefs.current[k];
        if (!pin) return;
        pin.style.opacity = String(shown);
        pin.style.visibility = shown > 0.02 ? 'visible' : 'hidden';
        const half = pin.offsetWidth / 2 + 8, x = clamp(f.x, half, box.clientWidth - half); // whole, on a narrow phone too
        pin.style.transform = `translate3d(${x.toFixed(1)}px, ${(f.y + 10).toFixed(1)}px, 0) translate(-50%, 0)`;
      });
      canvas.current!.style.opacity = scene.ready ? '1' : '0';
    };
    function tick(now: number) {
      frame = 0;
      const dt = clamp(now - before, 4, 50), calm = reduce.matches;
      before = now;
      const r = el.getBoundingClientRect(), run = r.height - box.clientHeight, top = scroller.getBoundingClientRect().top;
      let goal = Math.min(LAST, clamp((top - r.top) / run) * (LAST + REST));
      if (calm) goal = Math.round(goal);
      // a few hundredths of a second behind the scroll, which only evens out the steps of a mouse wheel
      at = at < 0 || snap || calm || Math.abs(goal - at) < 0.0006 ? goal : at + (goal - at) * (1 - Math.exp(-dt / 55));
      snap = false;
      const along = scene.along(at, building);
      let { pose, seen } = along;
      here = along.stop;
      if (from) {
        const p = calm ? 1 : clamp((now - began) / lasts);
        pose = blend(from, pose, p);
        seen *= clamp((p - 0.75) / 0.25);
        if (p >= 1) from = null;
      }
      if (pull) {
        pose = blend(pose, scene.rest(pull.stop, pull.side), pull.amount);
        seen *= 1 - clamp(pull.amount * 4);
      }
      if (scene.draw(pose, STOPS[here].all ? under : null, calm)) { place(seen); setStop(here); }
      if (at !== goal || from) frame = requestAnimationFrame(tick);
    }

    const go = (to: number, k: Side) => {
      const zooms = k !== building || Boolean(STOPS[to].all) !== Boolean(STOPS[here].all);
      from = scene.now;
      began = performance.now();
      lasts = zooms || pull ? ZOOM : STEP;
      pull = null;
      under = null;
      snap = true;
      building = k;
      here = to;
      setSide(k);
      setStop(to);
      const top = scroller.scrollTop + el.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.dataset.jump = '1'; // see useHideOnScroll
      scroller.scrollTo({ top: top + ((el.offsetHeight - box.clientHeight) * (to + INTO)) / (LAST + REST), behavior: 'instant' });
      wake();
    };
    engine.current = {
      go,
      point: (k) => { if (k !== under) { under = k; wake(); } },
      hit: (x, y) => scene.hit(x, y, here, building)
    };

    // two fingers, on a screen or on a trackpad: `ratio` is how far they have spread since they came down
    const pinch = (ratio: number, x: number, y: number) => {
      if (spent || !scene.now) return;
      const outside = Boolean(STOPS[here].all), b = box.getBoundingClientRect();
      pull ??= outside ? { stop: 1, side: scene.nearest(x - b.left, y - b.top), amount: 0 } : { stop: here < 5 ? 0 : LAST, side: building, amount: 0 };
      pull.amount = clamp(Math.log2(ratio) * (outside ? 1.2 : -1.2));
      if (pull.amount === 1) { spent = true; go(pull.stop, pull.side); } else wake();
    };
    const release = () => {
      spent = false;
      if (!pull) return;
      if (pull.amount > 0.25) return go(pull.stop, pull.side);
      from = scene.now;
      began = performance.now();
      lasts = STEP / 2;
      pull = null;
      wake();
    };
    let spread = 1, idle = 0, apart = 0;
    const onWheel = (e: WheelEvent) => { // a trackpad pinch arrives as a wheel with ctrl
      if (!e.ctrlKey) return;
      e.preventDefault();
      spread *= Math.exp(-clamp(e.deltaY, -40, 40) / 90);
      pinch(spread, e.clientX, e.clientY);
      clearTimeout(idle);
      idle = window.setTimeout(() => { spread = 1; release(); }, 180);
    };
    const onGesture = (e: Event) => { // the same in Safari on a Mac. A phone sends these too, next to its touches: there they only must not zoom the page
      e.preventDefault();
      if (navigator.maxTouchPoints > 0) return;
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      if (e.type === 'gestureend') release(); else pinch(g.scale, g.clientX, g.clientY);
    };
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length !== 2) { if (apart) { apart = 0; release(); } return; }
      if (e.cancelable) e.preventDefault(); // or two fingers would also scroll the page
      const [a, b] = Array.from(e.touches), d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (!apart) { apart = d; return; }
      pinch(d / apart, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    };
    const active = { passive: false } as const;
    const gestures = ['gesturestart', 'gesturechange', 'gestureend'], touches = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;
    box.addEventListener('wheel', onWheel, active);
    gestures.forEach((n) => box.addEventListener(n, onGesture, active));
    touches.forEach((n) => box.addEventListener(n, onTouch, active));

    measure();
    measure(); // the card's place depends on the layout the first one finds
    wake();
    void scene.load();
    let later = 0;
    const watch = new ResizeObserver(() => {
      if (!measure()) return;
      wake();
      clearTimeout(later);
      later = window.setTimeout(() => void scene.resize(), 200);
    });
    watch.observe(box);
    watch.observe(card.current!);
    scroller.addEventListener('scroll', wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(later);
      clearTimeout(idle);
      watch.disconnect();
      scroller.removeEventListener('scroll', wake);
      box.removeEventListener('wheel', onWheel);
      gestures.forEach((n) => box.removeEventListener(n, onGesture));
      touches.forEach((n) => box.removeEventListener(n, onTouch));
      scene.stop();
      engine.current = null;
    };
  }, [near]);

  const over = (e: React.MouseEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return engine.current?.hit(e.clientX - r.left, e.clientY - r.top) ?? null;
  };
  /** With the keyboard, the button that was pressed goes away: the one that leads back takes over. */
  const follow = (e: React.MouseEvent) => { if (!e.detail) requestAnimationFrame(() => zoom.current?.querySelector<HTMLElement>('button:enabled')?.focus()); };
  const zoomIn = () => engine.current?.go(1, side);
  const zoomOut = () => engine.current?.go(stop < 5 ? 0 : LAST, side);

  return (
    <section ref={section} aria-labelledby="homes-heading" className="relative w-full bg-[#DCDCC4]" style={{ height: `${SCREENS * 100}lvh` }}>
      <h2 id="homes-heading" className="sr-only">Every home with its garden</h2>
      <div ref={stage} className="brestnik-homes-stage sticky top-0 h-lvh w-full overflow-hidden border-y-[3px] border-black">
        <canvas
          ref={canvas}
          role="img"
          aria-label="The two buildings from above. Each one opens floor by floor, and every home is lit together with its own garden or roof terrace."
          className="absolute inset-0 h-full w-full touch-pan-y opacity-0 transition-opacity duration-300"
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const to = over(e);
            e.currentTarget.style.cursor = to === 'out' ? 'zoom-out' : to ? (all ? 'zoom-in' : 'pointer') : '';
            engine.current?.point(all && to && to !== 'out' ? to.side : null);
          }}
          onPointerLeave={() => engine.current?.point(null)}
          onClick={(e) => {
            const to = over(e);
            if (to === 'out') zoomOut();
            else if (to && (to.side !== side || to.stop !== stop)) engine.current?.go(to.stop, to.side);
          }}
        />
        {[0, 1].map((i) => (
          <span key={i} ref={(t) => { tagRefs.current[i] = t; }} className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 border-black px-2 py-0.5 text-[15px] font-bold text-[#130F25] opacity-0 will-change-transform sm:px-2.5 sm:py-1 sm:text-base" aria-hidden="true" />
        ))}
        {SIDES.map((name, k) => (
          <button
            key={name}
            ref={(b) => { pinRefs.current[k] = b; }}
            type="button"
            onClick={(e) => { engine.current?.go(1, k as Side); follow(e); }}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') engine.current?.point(k as Side); }}
            onPointerLeave={() => engine.current?.point(null)}
            className="invisible absolute left-0 top-0 flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-[3px] border-black bg-[#FAF7F0] px-3.5 text-[15px] font-bold text-[#130F25] opacity-0 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] will-change-transform hover:bg-[#FFD44D] sm:px-4 sm:text-base"
          >
            <ZoomIn className="h-5 w-5 max-[359px]:hidden" aria-hidden="true" />
            {name}
          </button>
        ))}

        <div ref={zoom} className="brestnik-homes-zoom absolute flex overflow-hidden rounded-2xl border-[3px] border-black bg-[#FAF7F0] text-[#130F25] shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]" role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom in" disabled={!all} onClick={(e) => { zoomIn(); follow(e); }} className="grid h-11 w-11 cursor-pointer place-items-center hover:bg-[#EDEAE4] disabled:cursor-default disabled:text-[#130F25]/30 disabled:hover:bg-transparent"><Plus className="h-5 w-5" strokeWidth={2.75} /></button>
          <button type="button" aria-label="Zoom out to both buildings" disabled={all} onClick={(e) => { zoomOut(); follow(e); }} className="grid h-11 w-11 cursor-pointer place-items-center hover:bg-[#EDEAE4] disabled:cursor-default disabled:text-[#130F25]/30 disabled:hover:bg-transparent"><Minus className="h-5 w-5" strokeWidth={2.75} /></button>
        </div>

        <div ref={card} className="brestnik-homes-card absolute border-black bg-[#FAF7F0] text-[#130F25]">
          <div className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${all ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`} inert={all}>
            <div ref={inner} className="min-h-0 overflow-hidden">
              <p className="text-base font-bold">{SIDES[side]}</p>
              <ul className="brestnik-homes-floors">
                {FLOORS.map((f) => (
                  <li key={f.name}>
                    <button
                      type="button"
                      aria-pressed={!all && STOPS[stop].floor === f.floor}
                      onClick={() => engine.current?.go(f.stop, side)}
                      style={!all && STOPS[stop].floor === f.floor ? { backgroundColor: FLOOR_TONE[f.floor], borderColor: '#000' } : undefined}
                      className="min-h-11 w-full cursor-pointer rounded-xl border-2 border-transparent px-1 text-base font-medium hover:bg-[#EDEAE4] sm:min-h-10"
                    >
                      {'short' in f ? <><span className="brestnik-homes-short">{f.short}</span><span className="brestnik-homes-long">{f.name}</span></> : f.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="grid">
            {STOPS.map((_, i) => {
              const w = words(i, side);
              return (
                <div key={i} className={`col-start-1 row-start-1 transition-opacity duration-200 ${i === stop ? 'opacity-100' : 'invisible opacity-0'}`}>
                  <p className="text-2xl font-bold leading-tight lg:text-3xl" style={headFont}>{w.title}</p>
                  {w.lines.map((l) => <p key={l} className="mt-1 text-base leading-snug text-[#3F3A2F] text-pretty lg:text-lg">{l}</p>)}
                </div>
              );
            })}
          </div>
        </div>
        <p className="brestnik-homes-note absolute rounded-md bg-[#FAF7F0] px-2 py-0.5 text-xs text-[#3F3A2F] sm:text-sm">Renders of the concept. The final design may change.</p>
      </div>
    </section>
  );
}
