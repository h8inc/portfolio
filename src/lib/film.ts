import { unpack as open, type Packed } from './unpack';
import { scrollerOf } from './use-near';

/**
 * A film you move through by scrolling, drawn from still pictures on a canvas. It can end on something real.
 * It works inside any scroller, because it only looks at where the section is on the screen.
 *
 * There are two sets of pictures. The small one, a few sheets with many pictures each, stays unpacked from start to end, so
 * however fast you scroll there's a picture for where you are. The sharp one comes in on top when you slow down.
 */
export type Reel = {
  /** The first picture. The number in its name counts up. */
  path: string;
  count: number;
  width: number;
  height: number;
  /** How much of the picture's height the object takes on the last frame, and how far down its middle is */
  fill: number;
  centre?: number;
  small: Sheets;
};

/**
 * The small pictures. They cover the whole film evenly, and are dealt out like cards: the first sheet has the 1st, 7th, 13th…
 * of them, so one sheet alone already shows the whole film, roughly.
 */
export type Sheets = {
  /** The first sheet. The number in its name counts up. */
  path: string;
  sheets: number;
  across: number;
  /** How many pictures there are in all, and how many sharp ones the whole film has */
  count: number;
  of: number;
  /** One small picture */
  width: number;
  height: number;
};

export type FilmOptions = {
  wide: Reel;
  /** For windows much taller than wide, such as a phone held upright */
  tall: Reel;
  /** Where in the scroll the film is over. The rest keeps the last frame still, so there's time to use it. */
  ends: number;
  /** Which part of the picture to keep when the window is narrower than it, at the start and at the end */
  focus: (shape: number) => [number, number];
  /** Called with how far the scroll is, and whether the film has ended */
  onMove: (scrolled: number, ended: boolean) => void;
  /** Called once, when the film is ready and nobody is scrolling: the moment to start something heavy */
  onCalm?: () => void;
  /** Show the last frame only */
  still: boolean;
  /**
   * The film plays while the section comes into the window, and it's over before the section sits in the middle.
   * The page is never held still. Returns how much of the section is in view when it starts, from 0 to 1.
   */
  passing?: () => number;
};

/** Any wider, and the tall picture has to grow so much that the top of the phone leaves it */
const TALL_BELOW = 0.62;
/**
 * Seconds the picture trails behind the scroll. It only evens out uneven steps: a finger feels anything above 0.03 as lag,
 * and a mouse wheel has bigger steps to even out.
 */
const LAG = { finger: 0.012, mouse: 0.03 };
/** Sharp pictures a second. Above this nobody can see the difference, so the small ones do. */
const FAST = 70;
/** How many sharp pictures are kept unpacked, ahead of you and behind you */
const AHEAD = 10;
const BEHIND = 4;
/** How long the film waits for its first small pictures before it makes do with the sharp ones */
const NO_LONGER = 5000;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

const numbered = (path: string, i: number) => path.replace(/0*1(?=\.\w+$)/, d => String(i + 1).padStart(d.length, '0'));

/** For measuring in a build made for it (VITE_FILM_TRACE). It isn't in the published site. */
type Trace = { at: number; shown: number; soft: number; sheets: number; first: number; failed: string };

export function playFilm(
  section: HTMLElement,
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  { wide, tall, ends, focus, onMove, onCalm, still, passing }: FilmOptions
) {
  // Not marked as opaque: Chrome would then skip what's under its corners, and the card's outline with it
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let reel = wide;
  let run = 0;
  let box = { width: 0, height: 0 };
  let edge = 0;
  let packed: Packed = new Map();
  let sheets: (ImageBitmap | undefined)[] = [];
  let sharp = new Map<number, ImageBitmap>();
  let opening = new Set<number>();
  let missing = new Set<number>();
  /** How much of the sharp picture shows over the small one */
  let clear = 0;
  let at = still ? 1 : 0;
  let speed = 0;
  let way = 1;
  let idle = 0;
  let before = -1;
  let stale = true;
  let started = false;
  let calm = false;
  /** All the small pictures are here, so there's room for the sharp ones */
  let whole = false;
  const lag = matchMedia('(pointer: coarse)').matches ? LAG.finger : LAG.mouse;
  const trace: Trace | null = import.meta.env.VITE_FILM_TRACE ? { at: 0, shown: -1, soft: 1, sheets: 0, first: 0, failed: '' } : null;
  if (trace) Object.assign(window, { __film: trace });

  const scrolled = () => {
    if (still) return 1;
    const r = section.getBoundingClientRect();
    if (passing) {
      // Over just before all of it is in the middle. If it's taller than the window, over when its bottom edge comes in.
      const spare = innerHeight - r.height;
      const end = spare > 0 ? spare * 0.62 : spare;
      const start = Math.max(end + 240, innerHeight - r.height * passing());
      return clamp((start - r.top) / (start - end));
    }
    return clamp((edge - r.top) / Math.max(1, r.height - box.height));
  };
  const move = () => onMove(scrolled(), at > 0.97);

  const last = () => reel.count - 1;
  /** Slow enough for the sharp pictures. Without the small ones, always. */
  const slow = () => speed < FAST || !sheets.length;

  /**
   * The small pictures, all of them, a sheet at a time. Nothing else is fetched until they're here: on a slow connection the
   * sharp ones would take their place in the queue, and the film would stand still.
   */
  async function load(mine: number) {
    if (still) return unpack();
    // Nothing after a while? Then the sharp ones have to do the whole job.
    setTimeout(() => {
      if (mine !== run || sheets.length) return;
      whole = true;
      unpack();
    }, NO_LONGER);
    for (let i = 0; i < reel.small.sheets && mine === run; i++) {
      try {
        const sheet = await open(numbered(reel.small.path, i), packed);
        if (mine !== run) return sheet.close();
        sheets[i] = sheet;
        stale = true;
        if (trace) trace.sheets++;
        if (trace) trace.first ||= Math.round(performance.now());
      } catch (e) {
        // A sheet that didn't arrive is skipped; the others stand in for it
        if (trace) trace.failed = String(e);
      }
    }
    if (mine !== run) return;
    whole = true;
    unpack();
  }

  /** The sharp pictures around you, nearest first and more of them ahead. The ones far from you are let go. */
  function unpack() {
    if (!whole && !still) return;
    const here = Math.round(at * last());
    const want = [here];
    for (let d = 1; d <= AHEAD; d++) {
      want.push(here + d * way);
      if (d <= BEHIND) want.push(here - d * way);
    }
    const mine = run;
    for (const i of still ? [last()] : want) {
      if (opening.size >= 4) break;
      if (i < 0 || i > last() || sharp.has(i) || opening.has(i) || missing.has(i)) continue;
      opening.add(i);
      open(numbered(reel.path, i), packed).then(
        p => {
          if (mine !== run) return p.close();
          opening.delete(i);
          sharp.set(i, p);
          stale = true;
          if (slow()) unpack();
        },
        () => {
          if (mine !== run) return;
          opening.delete(i);
          missing.add(i);
        }
      );
    }
    for (const [i, p] of sharp)
      if (Math.abs(i - here) > AHEAD + 4) {
        p.close();
        sharp.delete(i);
      }
  }

  /** The small picture with this number, or the nearest one whose sheet is here */
  const small = (to: number) => {
    const { sheets: n, count, across } = reel.small;
    for (let d = 0; d < n; d++)
      for (const i of d ? [to - d, to + d] : [to]) {
        const sheet = i >= 0 && i < count ? sheets[i % n] : undefined;
        if (!sheet) continue;
        const cell = Math.floor(i / n);
        return { sheet, x: (cell % across) * reel.small.width, y: Math.floor(cell / across) * reel.small.height, i };
      }
    return null;
  };

  /** Two neighbouring pictures, one see-through on top of the other: the small ones first, and the sharp ones over them */
  function draw(dt: number) {
    if (!ctx) return;
    const here = at * last();
    const a = Math.floor(here);
    const f = here - a;
    const exact = f < 0.01;
    const has = sharp.has(a) && (exact || sharp.has(a + 1));
    clear = clamp(clear + (has && slow() ? dt / 0.14 : -dt / 0.1));
    if (!sheets.length && has) clear = 1;
    if (!has) clear = 0;
    const { width: w, height: h } = canvas;
    const [from, to] = focus(w / h);
    const s = Math.max(w / reel.width, h / reel.height);
    const wide = reel.width * s;
    const high = reel.height * s;
    const x = clamp(w / 2 - mix(from, to, soft((at - 0.05) / 0.8)) * wide, w - wide, 0);
    const y = (h - high) / 2;
    let drew = false;

    if (clear < 1) {
      const step = (reel.small.of - 1) / (reel.small.count - 1);
      const spot = here / step;
      const b = Math.floor(spot);
      const one = small(b);
      if (one) {
        const { width, height } = reel.small;
        ctx.globalAlpha = 1;
        ctx.drawImage(one.sheet, one.x, one.y, width, height, x, y, wide, high);
        const two = one.i === b && spot - b > 0.02 ? small(b + 1) : null;
        if (two && two.i === b + 1) {
          ctx.globalAlpha = spot - b;
          ctx.drawImage(two.sheet, two.x, two.y, width, height, x, y, wide, high);
        }
        drew = true;
        if (trace) trace.shown = one.i * step;
      }
    }
    if (clear > 0) {
      ctx.globalAlpha = clear;
      ctx.drawImage(sharp.get(a)!, x, y, wide, high);
      if (!exact) {
        ctx.globalAlpha = clear * f;
        ctx.drawImage(sharp.get(a + 1)!, x, y, wide, high);
      }
      drew = true;
      if (trace) trace.shown = a;
    }
    if (!drew && !sheets.length && sharp.size) {
      const near = [...sharp.keys()].reduce((m, i) => (Math.abs(i - here) < Math.abs(m - here) ? i : m));
      ctx.globalAlpha = 1;
      ctx.drawImage(sharp.get(near)!, x, y, wide, high);
      drew = true;
      if (trace) trace.shown = near;
    }
    if (trace) trace.soft = 1 - clear;
    if (drew) canvas.style.opacity = '1';
    // Still fading from small to sharp, so the next frame has to draw too
    stale = has && clear < 1;
  }

  function drop() {
    run++;
    sheets.forEach(p => p?.close());
    sharp.forEach(p => p.close());
    packed = new Map();
    whole = false;
    sheets = [];
    sharp = new Map();
    opening = new Set();
    missing = new Set();
  }

  function size() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width === box.width && height === box.height) return;
    box = { width, height };
    edge = parseFloat(getComputedStyle(stage).top) || 0;
    const next = width / height < TALL_BELOW ? tall : wide;
    if (next !== reel) {
      drop();
      reel = next;
      if (started) load(run);
    }
    const cover = Math.max(width / reel.width, height / reel.height);
    // More dots than the pictures have would only cost time
    const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 2, 1.25 / cover));
    const dots = [Math.round(width * dpr), Math.round(height * dpr)];
    // Setting a size wipes the canvas, even when it's the same size
    if (canvas.width !== dots[0] || canvas.height !== dots[1]) [canvas.width, canvas.height] = dots;
    ctx!.imageSmoothingQuality = 'high';
    section.style.setProperty('--real-h', `${reel.fill * reel.height * cover}px`);
    section.style.setProperty('--real-y', `${height / 2 + ((reel.centre ?? 0.5) - 0.5) * reel.height * cover}px`);
    stale = true;
    move();
  }

  let frame = 0;
  let then = 0;
  let seen = false;
  const tick = (t: number) => {
    frame = 0;
    if (!seen) return;
    const dt = Math.min(0.05, (t - then) / 1000 || 0.016);
    then = t;
    let goal = still ? 1 : clamp(scrolled() / ends);
    // Opened half way down, or back from another page: it starts where you are
    if (before < 0) at = goal;
    idle = goal === before ? idle + dt : 0;
    before = goal;
    // At rest it lands on a whole picture, so nobody looks at a mix of two
    if (idle > 0.12) goal = Math.round(goal * last()) / last();
    const from = at;
    if (goal !== at) {
      way = goal > at ? 1 : -1;
      const n = at + (goal - at) * (1 - Math.exp(-dt / lag));
      at = Math.abs(goal - n) < 0.0004 ? goal : n;
    }
    speed = mix(speed, (Math.abs(at - from) * last()) / dt, 0.3);
    move();
    if (at !== from || stale) {
      if (slow()) unpack();
      draw(dt);
    }
    if (trace) trace.at = clamp(scrolled() / ends) * last();
    if (!calm && idle > 0.3 && (still || whole)) {
      calm = true;
      onCalm?.();
    }
    frame = requestAnimationFrame(tick);
  };

  const sizes = new ResizeObserver(size);
  sizes.observe(stage);
  size();
  const start = setTimeout(() => {
    started = true;
    load(run);
  }, 60);
  const io = new IntersectionObserver(entries => {
    // A slow page hands over several at once, and only the last one is true now
    seen = entries[entries.length - 1].isIntersecting;
    if (seen && !frame) {
      then = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });
  io.observe(section);

  // Unpacked, the film takes over 100 MB. Two screens away it's let go, and unpacked again when you come back.
  const near = new IntersectionObserver(
    entries => {
      const close = entries[entries.length - 1].isIntersecting;
      if (close && started && !sheets.length) load(run);
      if (!close && sheets.length) {
        run++;
        sheets.forEach(p => p?.close());
        sharp.forEach(p => p.close());
        sheets = [];
        sharp = new Map();
        opening = new Set();
        whole = false;
      }
    },
    { root: scrollerOf(section), rootMargin: '200% 0px' }
  );
  near.observe(section);

  return () => {
    clearTimeout(start);
    cancelAnimationFrame(frame);
    seen = false;
    io.disconnect();
    near.disconnect();
    sizes.disconnect();
    drop();
  };
}
