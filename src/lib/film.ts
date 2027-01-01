/**
 * A film you move through by scrolling, drawn from still pictures on a canvas. It can end on something real.
 * It works inside any scroller, because it only looks at where the section is on the screen.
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
/** Seconds the picture trails behind the scroll. More than this feels like syrup. */
const LAG = 0.09;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

/** First and last, then every 16th, 8th, 4th… The whole film works at once, roughly, and then gets smoother. */
const loadOrder = (n: number) => {
  const out = new Set([0, n - 1]);
  for (let step = 16; step; step >>= 1) for (let i = 0; i < n; i += step) out.add(i);
  return [...out];
};

export function playFilm(
  section: HTMLElement,
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  { wide, tall, ends, focus, onMove, still, passing }: FilmOptions
) {
  // Not marked as opaque: Chrome would then skip what's under its corners, and the card's outline with it
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let reel = wide;
  let run = 0;
  let files: (Blob | undefined)[] = [];
  let pictures = new Map<number, ImageBitmap>();
  let opening = new Set<number>();
  let box = { width: 0, height: 0 };
  let at = still ? 1 : 0;
  let drawn = -1;
  let way = 1;
  let idle = 0;
  let before = -1;
  let started = false;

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
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    return clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight));
  };
  const move = () => onMove(scrolled(), at > 0.97);

  async function load(mine: number) {
    const want = still ? [reel.count - 1] : loadOrder(reel.count);
    const name = (i: number) =>
      reel.path.replace(/0*1(?=\.\w+$)/, d => String(i + 1).padStart(d.length, '0'));
    let next = 0;
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        while (next < want.length && mine === run) {
          const i = want[next++];
          try {
            const answer = await fetch(name(i));
            if (!answer.ok) continue;
            const file = await answer.blob();
            if (mine !== run) return;
            files[i] = file;
            unpack();
          } catch {
            // A picture that didn't arrive is skipped; its neighbours stand in for it
          }
        }
      })
    );
  }

  const nearest = (to: number, has: (i: number) => boolean) => {
    const c = Math.round(to);
    for (let d = 0; d < reel.count; d++) {
      if (has(c - d)) return c - d;
      if (has(c + d)) return c + d;
    }
    return -1;
  };

  /** Files stay small. Only the pictures around you are unpacked, or 96 of them would fill a phone's memory. */
  function unpack() {
    const here = at * (reel.count - 1);
    const mine = run;
    const ring = [nearest(here, i => !!files[i])];
    for (let d = 0; d < 9; d++) {
      ring.push(Math.round(here) + d * way);
      if (d && d < 5) ring.push(Math.round(here) - d * way);
    }
    for (const i of ring) {
      if (opening.size >= 4) break;
      const file = files[i];
      if (!file || pictures.has(i) || opening.has(i)) continue;
      opening.add(i);
      createImageBitmap(file).then(
        p => {
          if (mine !== run) return p.close();
          opening.delete(i);
          pictures.set(i, p);
          drawn = -1;
        },
        () => opening.delete(i)
      );
    }
    for (const [i, p] of pictures)
      if (Math.abs(i - here) > 14 && pictures.size > 10) {
        p.close();
        pictures.delete(i);
      }
  }

  /** Two neighbouring pictures, one see-through on top of the other. That's all the slow motion is. */
  function draw() {
    if (!ctx) return;
    const here = at * (reel.count - 1);
    const a = Math.floor(here);
    const f = here - a;
    const both = pictures.has(a) && (f < 0.01 || pictures.has(a + 1));
    const one = both ? a : nearest(here, i => pictures.has(i));
    const p = pictures.get(one);
    if (!p) return;
    const { width: w, height: h } = canvas;
    const [from, to] = focus(w / h);
    const s = Math.max(w / p.width, h / p.height);
    const x = clamp(w / 2 - mix(from, to, soft((at - 0.05) / 0.8)) * p.width * s, w - p.width * s, 0);
    const y = (h - p.height * s) / 2;
    ctx.globalAlpha = 1;
    ctx.drawImage(p, x, y, p.width * s, p.height * s);
    const second = both && f >= 0.01 ? pictures.get(a + 1) : undefined;
    if (second) {
      ctx.globalAlpha = f;
      ctx.drawImage(second, x, y, p.width * s, p.height * s);
    }
    canvas.style.opacity = '1';
  }

  function drop() {
    run++;
    pictures.forEach(p => p.close());
    files = [];
    pictures = new Map();
    opening = new Set();
  }

  function size() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width === box.width && height === box.height) return;
    box = { width, height };
    const next = width / height < TALL_BELOW ? tall : wide;
    if (next !== reel) {
      drop();
      reel = next;
      if (started) load(run);
    }
    const cover = Math.max(width / reel.width, height / reel.height);
    // More dots than the pictures have would only cost time
    const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 2, 1.25 / cover));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.imageSmoothingQuality = 'high';
    section.style.setProperty('--real-h', `${reel.fill * reel.height * cover}px`);
    section.style.setProperty('--real-y', `${height / 2 + ((reel.centre ?? 0.5) - 0.5) * reel.height * cover}px`);
    drawn = -1;
    move();
  }

  let frame = 0;
  let last = 0;
  let seen = false;
  const tick = (t: number) => {
    frame = 0;
    if (!seen) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    let goal = still ? 1 : clamp(scrolled() / ends);
    idle = goal === before ? idle + dt : 0;
    before = goal;
    // At rest it lands on a whole picture, so nobody looks at a mix of two
    if (idle > 0.12) goal = Math.round(goal * (reel.count - 1)) / (reel.count - 1);
    if (goal !== at) {
      way = goal > at ? 1 : -1;
      const n = at + (goal - at) * (1 - Math.exp(-dt / LAG));
      at = Math.abs(goal - n) < 0.0004 ? goal : n;
    }
    move();
    if (drawn !== at) {
      unpack();
      drawn = at;
      draw();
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
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });
  io.observe(section);

  return () => {
    clearTimeout(start);
    cancelAnimationFrame(frame);
    seen = false;
    io.disconnect();
    sizes.disconnect();
    drop();
  };
}
