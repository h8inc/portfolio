import plan from '../data/brestnik-scene.json';

/*
 * The two buildings from above, with one home lit at a time together with its own garden.
 *
 * Every floor is one still picture, taken by a camera without perspective. Lifting a floor is then the same as sliding its picture up the screen,
 * so the browser lowers the floors into place by itself. Both buildings are the same, so they share one set of floors.
 * What is on screen is a pose: where the camera is, how far every floor has come down and which home is lit. Scrolling, clicking and pinching only go from one pose to another,
 * so everything also runs backwards.
 */

type Point = number[];
type Rect = number[];
type Floor = 1 | 2 | 3 | 4;
export type Stop = { floor: Floor; home?: 1 | 2 | 3 | 4 | 5 | 6; roof?: 3 | 6; all?: true };
type Shapes = Record<string, Point[]>;
type Tag = { text: string; x: number; y: number; floor: Floor };
type Side = 0 | 1;
/** A home and its stop, or `out` for a click beside the building: back to both of them. */
export type Hit = { stop: number; side: Side } | 'out' | null;
/** `view` is the left, top and width of the whole picture on screen; `down` how far each upper floor of each building has landed; `out` is 1 with both buildings in view. */
export type Pose = { view: Rect; down: number[][]; lit: Record<string, number>; out: number };

/** What each stop lights up, numbered as in the front building; the back one is six higher. Floor 4 is the roof. It starts and ends with both buildings. */
export const STOPS: Stop[] = [
  { floor: 4, all: true },
  { floor: 1, home: 1 }, { floor: 1, home: 4 },
  { floor: 2, home: 2 }, { floor: 2, home: 5 },
  { floor: 3, home: 3 }, { floor: 3, home: 6 },
  { floor: 4, roof: 3 }, { floor: 4, roof: 6 },
  { floor: 4, all: true }
];
export const LAST = STOPS.length - 1;
/** The same colours as on the plans further down, a little stronger so that they hold against the grass. */
export const FLOOR_TONE: Record<Floor, string> = { 1: '#C5EE7C', 2: '#FFD44D', 3: '#CFADFF', 4: '#FFB37A' };

const CREAM = '#FAF7F0';
const INK = '#130F25';
const WASH = 0.66; // how far everything else steps back
const LIFT = 5.5; // metres a floor comes down
const HOLD = 0.42; // the part of every stop where nothing moves
const FLOORS = [['middle', 2], ['top', 3], ['roof', 4]] as const;
const FIRST = ['around', 'plot', ...FLOORS.map(([n]) => n)];
const REST = [...FLOORS.flatMap(([n]) => [`${n}-front`, `${n}-back`, `${n}-base`]), ...[0, 1].flatMap((k) => FLOORS.map(([n]) => `shade-${k}-${n}`))];

const gardens = plan.gardens as Shapes;
const homes = plan.homes as Shapes;
const roofs = plan.roofs as Shapes;
const spots = plan.spots as Record<'garden' | 'home' | 'roof', Record<string, Point>>;
const where = plan.where as Record<string, Rect>;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const land = (v: number) => 1 - (1 - clamp(v)) ** 3;
const inFront = (n: number) => (n - 1) % 6 > 2; // homes 4 to 6 and 10 to 12 stand nearer to the camera
const hasGarden = (n: number) => n % 3 !== 0;
const bounds = (shapes: Point[][]): Rect => {
  const p = shapes.flat(), x = p.map((q) => q[0]), y = p.map((q) => q[1]);
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};
const inside = ([x, y]: Point, shape: Point[]) => {
  let is = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [a, b] = shape[i], [c, d] = shape[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) is = !is;
  }
  return is;
};

/** The outline around a set of points. */
const hull = (points: Point[]): Point[] => {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const out: Point[] = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
};
/** Each finished building as it stands in the picture, walls included. */
const shells = [0, 6].map((k) => hull([...homes[1 + k], ...homes[4 + k], ...roofs[3 + k], ...roofs[6 + k]]));
const stopOf = (n: number, roof = false) => STOPS.findIndex((q) => (roof ? q.roof : q.home) === ((n - 1) % 6) + 1);

/** Part of the way from one pose to another. Floors come down one after the other and lift off from the top. */
export function blend(a: Pose, b: Pose, p: number): Pose {
  if (p <= 0) return a;
  if (p >= 1) return b;
  const t = soft(p), gap = 0.2; // so that only one floor at a time is see-through
  const up = b.down.map((fs, k) => fs.flatMap((v, f) => (v > a.down[k][f] ? [f] : []))), off = b.down.map((fs, k) => fs.flatMap((v, f) => (v < a.down[k][f] ? [f] : [])));
  const lag = up.flat().length && off.flat().length ? 0.3 : 0; // one building closes before the other opens
  return {
    view: a.view.map((v, n) => mix(v, b.view[n], t)),
    down: a.down.map((fs, k) => fs.map((v, f) => {
      const comes = up[k].includes(f), list = comes ? up[k] : off[k].slice().reverse();
      if (!list.includes(f)) return v;
      return mix(v, b.down[k][f], clamp((p - (comes ? lag : 0) - list.indexOf(f) * gap) / (1 - lag - (list.length - 1) * gap)));
    })),
    lit: Object.fromEntries([...new Set([...Object.keys(a.lit), ...Object.keys(b.lit)])].map((n) => [n, mix(a.lit[n] ?? 0, b.lit[n] ?? 0, t)])),
    out: mix(a.out, b.out, t)
  };
}

export class HomesScene {
  private ctx: CanvasRenderingContext2D;
  private veil = document.createElement('canvas');
  private veilKey = '';
  private blobs: Record<string, Blob> = {};
  /** The surroundings come in two cuts, a tall one for phones: which one is here */
  private tall = false;
  private pics: Record<string, ImageBitmap> = {};
  private w = 0;
  private h = 0;
  private dpr = 1;
  private phone = false;
  private measured = '';
  /** Left, top and width of the whole picture on screen, for each building and stop */
  private views: Rect[][] = [[], []];
  /** What is on screen */
  now: Pose | null = null;
  private stale = true;
  /** True once both buildings can be shown whole */
  ready = false;
  private last = '';
  private gone = false;

  constructor(private canvas: HTMLCanvasElement, private folder: string, private onReady: () => void) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
  }

  /** `one` and `both` are the width and height that no text covers, with one building in view and with both. False if nothing has changed. */
  measure(w: number, h: number, one: number[], both: number[], phone: boolean) {
    const size = `${[w, h, one, both, phone, window.devicePixelRatio]}`;
    if (size === this.measured) return false;
    this.measured = size;
    Object.assign(this, { w, h, phone });
    this.dpr = Math.min(window.devicePixelRatio || 1, phone ? 2.5 : 2);
    const metre = plan.metre; // as a share of the picture's width
    const around = where[phone ? 'around-s' : 'around'];
    const fit = (b: Rect, pad: number, [fw, fh] = one): Rect => {
      const low = phone ? fh : h; // on a phone the card hides the rest, so the picture only has to reach its top
      const most = Math.min(fw / ((b[2] - b[0]) * (1 + pad)), (fh * plan.aspect) / ((b[3] - b[1]) * (1 + pad)));
      const W = Math.max(most, w / (around[2] - around[0]), (low * plan.aspect) / (around[3] - around[1]));
      const H = W / plan.aspect;
      return [clamp(fw / 2 - ((b[0] + b[2]) / 2) * W, w - around[2] * W, -around[0] * W), clamp(fh / 2 - ((b[1] + b[3]) / 2) * H, low - around[3] * H, -around[1] * H), W];
    };
    const plot = bounds(Object.values(gardens));
    this.views = [0, 1].map((side) => {
      const mine = [1, 2, 3, 4, 5, 6].map((n) => n + side * 6);
      const building = bounds([...mine.map((n) => homes[n]), ...mine.filter(hasGarden).map((n) => gardens[n]), ...mine.filter((n) => !hasGarden(n)).map((n) => roofs[n])]);
      return STOPS.map((s) => {
        if (s.all) return fit([plot[0], plot[1] - 5 * plan.rise, plot[2], plot[3]], phone ? 0.04 : 0.16, both);
        if (!phone) return fit(building, 0.03);
        const n = (s.home ?? s.roof!) + side * 6;
        return fit(bounds(s.home ? [homes[n], ...(hasGarden(n) ? [gardens[n]] : [])] : [roofs[n]]), 0.08);
      });
    });
    // the pictures have 56 pixels for a metre: more than they hold would only cost
    const sharpest = 56 / (Math.max(...this.views.flat().map((v) => v[2])) * metre);
    this.dpr = Math.min(this.dpr, Math.max(1, sharpest));
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.veil.width = Math.ceil(this.canvas.width / 2);
    this.veil.height = Math.ceil(this.canvas.height / 2);
    this.veilKey = '';
    this.stale = true;
    return true;
  }

  async load() {
    await Promise.all(FIRST.map((n) => this.get(n)));
    this.ready = true;
    this.stale = true;
    this.onReady();
    await Promise.all(REST.map((n) => this.get(n)));
  }

  private async get(name: string) {
    const phone = this.phone, small = phone && FIRST.includes(name);
    const r = await fetch(`${this.folder}/${name}${small ? '-s' : ''}.webp`, { priority: 'low' } as RequestInit);
    if (!r.ok) return;
    this.blobs[name] = await r.blob();
    await this.size(name, name === 'around' ? phone : undefined);
  }

  /** Brings every picture to the size it is shown at, once and well. After that each frame only copies, and that keeps the scroll even. */
  resize() { return Promise.all(Object.keys(this.blobs).map((n) => (n === 'around' && this.tall !== this.phone ? this.get(n) : this.size(n)))); } // a phone that was turned needs the other cut

  private async size(name: string, tall = this.tall) {
    const r = where[name === 'around' && tall ? 'around-s' : name.startsWith('shade') ? name.slice(0, 7) : name.split('-')[0]];
    const rough = /-|around/.test(name);
    const big = Math.max(...this.views.flatMap((v) => v.slice(1, LAST)).map((v) => v[2])) * this.dpr;
    const width = Math.max(1, Math.round(((r[2] - r[0]) * big) / (rough ? 2 : 1)));
    const blob = this.blobs[name];
    const pic = await createImageBitmap(blob, { resizeWidth: width, resizeQuality: 'high' }).catch(() => createImageBitmap(blob));
    if (this.gone) return pic.close();
    this.pics[name]?.close();
    this.pics[name] = pic;
    if (name === 'around') this.tall = tall;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.globalAlpha = 1;
    this.ctx.drawImage(pic, 0, 0, 2, 2); // so that its first real showing costs nothing
    this.stale = true;
    this.onReady();
  }

  stop() {
    this.gone = true;
    Object.values(this.pics).forEach((p) => p.close());
    this.pics = {};
  }

  /** The pose of one stop, standing still. */
  rest(stop: number, side: Side): Pose {
    const s = STOPS[stop];
    return {
      view: this.views[side][stop],
      down: [0, 1].map((k) => FLOORS.map(([, f]) => (s.all || (k === side && s.floor >= f) ? 1 : 0))),
      lit: s.all ? {} : { [s.home ? `home${s.home + side * 6}` : `roof${s.roof! + side * 6}`]: 1 },
      out: s.all ? 1 : 0
    };
  }

  /** The pose at a place in the scroll, the stop it belongs to and how clearly its labels show. */
  along(at: number, side: Side) {
    const i = Math.min(LAST, Math.floor(at)), j = Math.min(LAST, i + 1), raw = clamp((at - i - HOLD) / (1 - HOLD)), t = soft(raw);
    return { pose: blend(this.rest(i, side), this.rest(j, side), raw), stop: t < 0.5 ? i : j, seen: clamp(Math.abs(t - 0.5) * 4 - 0.6) };
  }

  /** The labels of a stop, where they are right now. */
  tags(stop: number, side: Side): Tag[] {
    const s = STOPS[stop], n = (s.home ?? s.roof ?? 0) + side * 6, [X, Y, W] = this.now!.view;
    const spot = (p: Point) => ({ floor: s.floor, x: X + p[0] * W, y: Y + (p[1] * W) / plan.aspect });
    if (s.all) return [];
    if (s.roof) return [{ text: 'roof', ...spot(spots.roof[n]) }];
    return [{ text: `Home ${n}`, ...spot(spots.home[n]) }, ...(hasGarden(n) ? [{ text: 'garden', ...spot(spots.garden[n]) }] : [])];
  }

  /** The middle of each building's foot, for the button under it. */
  feet() {
    const [X, Y, W] = this.now!.view;
    return shells.map((s) => { const b = bounds([s]); return { x: X + ((b[0] + b[2]) / 2) * W, y: Y + (b[3] * W) / plan.aspect }; });
  }

  /** `point` is the building under the mouse. */
  draw(pose: Pose, point: Side | null, calm: boolean) {
    const key = JSON.stringify([pose, point]);
    if (key === this.last && !this.stale) return false;
    this.last = key;
    this.stale = false;
    this.now = pose;

    const { ctx, w, h, dpr, pics } = this;
    const { view, down, lit, out } = pose, [X, Y, W] = view, H = W / plan.aspect, wash = WASH * (1 - out);
    const box = (r: Rect, dx = 0, dy = 0): [number, number, number, number] => [X + (r[0] + dx) * W, Y + (r[1] + dy) * H, (r[2] - r[0]) * W, (r[3] - r[1]) * H];
    const trace = (c: CanvasRenderingContext2D, shape: Point[]) => {
      c.beginPath();
      shape.forEach((p, n) => (n ? c.lineTo(X + p[0] * W, Y + p[1] * H) : c.moveTo(X + p[0] * W, Y + p[1] * H)));
      c.closePath();
    };
    const edge = (shape: Point[], a: number, floor: Floor) => {
      if (a < 0.004) return;
      ctx.globalAlpha = a;
      trace(ctx, shape);
      ctx.lineJoin = 'round';
      ctx.lineWidth = this.phone ? 6 : 8;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = this.phone ? 3 : 4.5;
      ctx.strokeStyle = FLOOR_TONE[floor];
      ctx.stroke();
    };
    const home = (n: number) => lit[`home${n}`] ?? 0, roof = (n: number) => lit[`roof${n}`] ?? 0;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'low';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#DCDCC4';
    ctx.fillRect(0, 0, w, h);
    if (pics.around) ctx.drawImage(pics.around, ...box(where[this.tall ? 'around-s' : 'around']));
    if (pics.plot) ctx.drawImage(pics.plot, ...box(where.plot));
    for (const k of [0, 1]) for (const [i, [name]] of FLOORS.entries()) {
      const a = soft(down[k][i]) * (1 - soft(down[k][i + 1] ?? 0)), pic = pics[`shade-${k}-${name}`];
      if (a < 0.004 || !pic) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(pic, ...box(where[`shade-${k}`]));
    }

    // cream over the plot, with holes for the home and the garden you are looking at
    if (wash > 0.004) {
      const holes = Object.keys(homes).map(Number).flatMap((n) => {
        const a = home(n);
        return a < 0.004 ? [] : [...(hasGarden(n) ? [{ a, shape: gardens[n] }] : []), ...(n % 3 === 1 ? [{ a, shape: homes[n] }] : [])];
      });
      const veilKey = `${view} ${wash} ${holes.map((x) => x.a)}`;
      if (veilKey !== this.veilKey) {
        this.veilKey = veilKey;
        const v = this.veil.getContext('2d')!;
        v.setTransform(1, 0, 0, 1, 0, 0);
        v.globalCompositeOperation = 'copy';
        v.globalAlpha = wash;
        v.fillStyle = CREAM;
        v.fillRect(0, 0, this.veil.width, this.veil.height);
        v.setTransform(dpr / 2, 0, 0, dpr / 2, 0, 0);
        v.globalCompositeOperation = 'destination-out';
        for (const x of holes) { v.globalAlpha = x.a; trace(v, x.shape); v.fill(); }
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(this.veil, 0, 0, w, h);
    }
    for (const n of Object.keys(gardens).map(Number)) edge(gardens[n], home(n), n % 3 === 1 ? 1 : 2);

    // the floors, the building further up the picture first
    for (const k of [0, 1]) for (const [i, [name, f]] of FLOORS.entries()) {
      const r = down[k][i], pic = pics[name];
      if (r <= 0 || !pic) continue;
      const seen = clamp(r / 0.34), at_ = box(where[name], k ? 0 : -plan.apart[0], (k ? 0 : -plan.apart[1]) - (calm ? 0 : (1 - land(r)) * LIFT * plan.rise));
      ctx.globalAlpha = seen;
      ctx.drawImage(pic, ...at_);
      const on = (front: boolean) => [1, 2, 3, 4, 5, 6].map((n) => n + k * 6).filter((n) => inFront(n) === front && (f === 4 ? n % 3 === 0 : n % 3 === f % 3)).reduce((sum, n) => sum + (f === 4 ? roof(n) : home(n)), 0);
      for (const [part, a] of [['front', 1 - on(true)], ['back', 1 - on(false)], ['base', 1]] as const) {
        const cream = pics[`${name}-${part}`], alpha = seen * wash * a;
        if (alpha < 0.004 || !cream) continue;
        ctx.globalAlpha = alpha;
        ctx.drawImage(cream, ...at_);
      }
    }
    for (const n of Object.keys(roofs).map(Number)) edge(roofs[n], roof(n), 4);
    if (point !== null) edge(shells[point], out, 2);
    return true;
  }

  private at(x: number, y: number): Point {
    const [X, Y, W] = this.now!.view;
    return [(x - X) / W, ((y - Y) * plan.aspect) / W];
  }

  /** The building nearest to a point on screen. */
  nearest(x: number, y: number): Side {
    const [a, b] = this.feet().map((f) => Math.hypot(f.x - x, f.y - y));
    return a <= b ? 0 : 1;
  }

  /** What a click at this point would open. */
  hit(x: number, y: number, stop: number, side: Side): Hit {
    if (!this.now) return null;
    const p = this.at(x, y), s = STOPS[stop], sideOf = (n: number) => (n > 6 ? 1 : 0) as Side, other = (1 - side) as Side;
    if (s.all) for (const k of [0, 1] as const) if (inside(p, shells[k])) return { stop: 1, side: k };
    if (!s.all) for (const n of [4, 5, 6, 1, 2, 3].map((q) => q + side * 6)) { // the front one first, it covers the other
      if (s.floor === 4 ? n % 3 === 0 && inside(p, roofs[n]) : n % 3 === s.floor % 3 && inside(p, homes[n])) return { stop: stopOf(n, s.floor === 4), side };
    }
    if (!s.all && inside(p, shells[side])) return null;
    for (const n of Object.keys(gardens).map(Number)) if (inside(p, gardens[n])) return { stop: stopOf(n), side: sideOf(n) };
    if (s.all) return null;
    return [1, 4].some((n) => inside(p, homes[n + other * 6])) ? { stop, side: other } : 'out';
  }
}
