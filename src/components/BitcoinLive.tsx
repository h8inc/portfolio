import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useMotionValueEvent, useSpring } from 'framer-motion';
import { Maximize2, Minimize2 } from 'lucide-react';
import { PortfolioHeader } from './generated/PortfolioHeader';
import { PortfolioChart } from './generated/PortfolioChart';
import BitcoinPill from './generated/BitcoinPill';

type Period = '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';
type Point = { value: number; date: Date };

const PERIOD_LABEL: Record<Period, string> = {
  '1W': 'week',
  '1M': 'month',
  '3M': '3 months',
  '6M': '6 months',
  '1Y': 'year',
  ALL: 'all time',
};

/**
 * Coinbase Exchange candles, no key, CORS enabled, 300 candles per request.
 * Each period picks a granularity (seconds) and a window; long windows are fetched in chunks.
 */
const CANDLES = 'https://api.exchange.coinbase.com/products/BTC-EUR/candles';
const DAY = 86_400;
const RANGE: Record<Period, { granularity: number; seconds: number }> = {
  '1W': { granularity: 3_600, seconds: 7 * DAY },
  '1M': { granularity: 21_600, seconds: 30 * DAY },
  '3M': { granularity: 21_600, seconds: 90 * DAY },
  '6M': { granularity: DAY, seconds: 180 * DAY },
  '1Y': { granularity: DAY, seconds: 365 * DAY },
  ALL: { granularity: DAY, seconds: Math.floor((Date.now() - Date.UTC(2015, 4, 1)) / 1000) },
};
/** Coinbase spot price, polled for the live tick. No key needed. */
const SPOT_URL = 'https://api.coinbase.com/v2/prices/BTC-EUR/spot';
const POLL_MS = 15_000;
/** Keep the chart light: at most this many points per period. */
const MAX_POINTS = 240;

type Candle = [number, number, number, number, number, number]; // time, low, high, open, close, volume

async function fetchHistory(period: Period): Promise<Point[]> {
  const { granularity, seconds } = RANGE[period];
  const end = Math.floor(Date.now() / 1000);
  const start = end - seconds;
  const span = granularity * 300;
  const windows: [number, number][] = [];
  for (let t = start; t < end; t += span) windows.push([t, Math.min(t + span, end)]);
  const all: Candle[] = [];
  // Coinbase allows ~10 public requests per second; take the windows in small batches.
  for (let i = 0; i < windows.length; i += 5) {
    const batch = windows
      .slice(i, i + 5)
      .map(([s, e]) =>
        fetch(
          `${CANDLES}?granularity=${granularity}&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`
        ).then(r =>
          r.ok ? (r.json() as Promise<Candle[]>) : Promise.reject(new Error(`Coinbase ${r.status}`))
        )
      );
    for (const chunk of await Promise.all(batch)) all.push(...chunk);
  }
  const points = all
    .sort((a, b) => a[0] - b[0])
    .map(c => ({ value: c[4], date: new Date(c[0] * 1000) }));
  return thin(points);
}

function thin(points: Point[], max = MAX_POINTS): Point[] {
  if (points.length <= max) return points;
  const step = points.length / max;
  const out: Point[] = [];
  for (let i = 0; i < max; i++) out.push(points[Math.floor(i * step)]);
  out[out.length - 1] = points[points.length - 1];
  return out;
}

const fmtTooltip = (p: Point) => {
  const date = p.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const time = p.date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const price = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(p.value);
  return `${date} ${time} · €${price}`;
};

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

/** History cache per period plus the polled spot price. Shared by the pill and the card. */
function useBitcoinData() {
  const [history, setHistory] = useState<Partial<Record<Period, Point[]>>>({});
  const [spot, setSpot] = useState<number | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inflight = useRef(new Set<Period>());

  const ensure = useCallback((period: Period) => {
    if (inflight.current.has(period)) return;
    inflight.current.add(period);
    fetchHistory(period)
      .then(pts => {
        setHistory(h => ({ ...h, [period]: pts }));
        setError(null);
      })
      .catch((e: Error) => {
        inflight.current.delete(period);
        setError(e.message);
      });
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const tick = async () => {
      try {
        const r = await fetch(SPOT_URL);
        const json = (await r.json()) as { data: { amount: string } };
        setSpot(parseFloat(json.data.amount));
        setUpdatedAt(new Date());
      } catch {
        /* keep the last known price */
      }
      timer = window.setTimeout(tick, POLL_MS);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return { history, spot, updatedAt, error, ensure };
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const fmtWhole = (v: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(v));

/** Slot widths in em. Every character gets a fixed slot, so the price never changes width as it rolls. */
const SLOT = { digit: 0.6, sep: 0.28, cur: 0.66 };
/** Room for "€888,888": six figures plus one separator. */
const PRICE_WIDTH = SLOT.cur + 6 * SLOT.digit + SLOT.sep;

/**
 * A whole-euro price that springs to each new value. Characters sit in fixed slots inside a
 * container sized for six figures, so neither the price nor the pill around it changes width.
 */
function RollingPrice({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 90, damping: 20, mass: 0.6 });
  const [text, setText] = useState(() => fmtWhole(value));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  useMotionValueEvent(spring, 'change', (v) => setText(fmtWhole(v)));
  return (
    <span className="inline-flex whitespace-nowrap" style={{ width: `${PRICE_WIDTH}em` }} aria-label={`€${fmtWhole(value)}`}>
      <span aria-hidden="true" className="inline-block" style={{ width: `${SLOT.cur}em` }}>
        €
      </span>
      {text.split('').map((ch, i) => (
        <span aria-hidden="true" key={i} className="inline-block text-center" style={{ width: `${ch === ',' ? SLOT.sep : SLOT.digit}em` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Flashes 'up' or 'down' for a moment whenever the value changes. */
function useTickDirection(value: number | null) {
  const prev = useRef<number | null>(null);
  const [dir, setDir] = useState<'up' | 'down' | null>(null);
  useEffect(() => {
    if (value == null) return;
    if (prev.current != null && value !== prev.current) {
      setDir(value > prev.current ? 'up' : 'down');
      const t = window.setTimeout(() => setDir(null), 900);
      prev.current = value;
      return () => window.clearTimeout(t);
    }
    prev.current = value;
  }, [value]);
  return dir;
}

function Sparkline({ points, up }: { points: Point[]; up: boolean }) {
  const d = useMemo(() => {
    if (points.length < 2) return '';
    const vals = points.map(p => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const w = 56;
    const h = 20;
    return vals
      .map(
        (v, i) =>
          `${i === 0 ? 'M' : 'L'}${((i / (vals.length - 1)) * w).toFixed(1)} ${(h - ((v - min) / (max - min || 1)) * h).toFixed(1)}`
      )
      .join(' ');
  }, [points]);
  const color = up ? '#059669' : '#e11d48';
  return (
    <svg
      width="56"
      height="20"
      viewBox="0 0 56 20"
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2 shrink-0">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const SPRING = { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.9 };

/**
 * Starts as a compact live price pill. Tap it to morph into the full portfolio-style
 * chart card; collapse with the button, Escape, or a click outside.
 */
export function BitcoinLive({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const { history, spot, updatedAt, error, ensure } = useBitcoinData();
  const [open, setOpen] = useState(defaultOpen);
  /** True once the morph has finished; the card shadow only appears then. */
  const [settled, setSettled] = useState(defaultOpen);
  /** Drop the shadow in the same render that starts the morph, so it never rides the animation. */
  const settleTimer = useRef<number | undefined>(undefined);
  const toggle = useCallback((next: boolean) => {
    window.clearTimeout(settleTimer.current);
    setSettled(false);
    setOpen(next);
    // The morph springs for ~350ms; bring the card shadow in once it has landed.
    if (next) settleTimer.current = window.setTimeout(() => setSettled(true), 420);
  }, []);
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);
  const [period, setPeriod] = useState<Period>('3M');
  const [hovered, setHovered] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // The pill needs a week of hourly data for its 24h change and sparkline.
  useEffect(() => ensure('1W'), [ensure]);
  useEffect(() => {
    if (open) ensure(period);
  }, [open, period, ensure]);

  // Escape and outside click collapse the card.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && toggle(false);
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) toggle(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open, toggle]);

  const week = history['1W'];
  const latest = spot ?? week?.[week.length - 1]?.value ?? null;
  const tick = useTickDirection(spot);

  // 24h change from the hourly week series.
  const day = useMemo(() => {
    if (!week || latest == null) return null;
    const cutoff = Date.now() - DAY * 1000;
    const base = week.find(p => p.date.getTime() >= cutoff) ?? week[0];
    const pts = week.filter(p => p.date.getTime() >= cutoff);
    return {
      pct: ((latest - base.value) / base.value) * 100,
      points: [...pts, { value: latest, date: new Date() }],
    };
  }, [week, latest]);

  // Card series: selected period plus the live tick as the final point.
  const series = useMemo(() => {
    const base = history[period];
    if (!base) return undefined;
    if (spot == null) return base;
    return [...base, { value: spot, date: new Date() }];
  }, [history, period, spot]);
  const start = series?.[0]?.value ?? null;
  const shown = hovered ?? latest;
  const change = shown != null && start != null ? shown - start : 0;
  const changePct = shown != null && start != null ? (change / start) * 100 : 0;

  const up = (day?.pct ?? 0) >= 0;
  const tickColor = tick === 'up' ? '#059669' : tick === 'down' ? '#e11d48' : '#130F25';

  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <motion.div
        ref={rootRef}
        layout
        className={`relative overflow-hidden border-[3px] border-black bg-[rgb(247,244,244)] text-[#130F25] sm:border-[4px] ${open ? 'w-full max-w-md' : 'w-auto'}`}
        style={{
          borderRadius: open ? 30 : 999,
          boxShadow: open && settled ? '0 25px 50px -12px rgba(0,0,0,0.25)' : 'none',
          transition: 'box-shadow 250ms ease-out',
        }}
      >
        {open ? (
          <motion.div
            key="card"
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.25 } }}
          >
            <PortfolioHeader
              label="Bitcoin price"
              value={shown ?? 0}
              currency="EUR"
              change={change}
              changePercentage={changePct}
              period={PERIOD_LABEL[period]}
              caption={
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <LiveDot />
                  {hovered != null
                    ? `vs start of ${PERIOD_LABEL[period]}`
                    : `live · ${PERIOD_LABEL[period]}`}
                </span>
              }
              info={
                <>
                  ⚡ Same component as the portfolio card, now on real data. History and the live
                  tick both from Coinbase’s public API, refreshed every 15 seconds. No keys, no
                  backend.
                </>
              }
              actions={
                <motion.button
                  layoutId="btc-toggle"
                  onClick={() => toggle(false)}
                  className="mt-1 grid h-9 w-9 place-items-center rounded-full bg-black/5 text-slate-500 transition-colors hover:bg-[#130F25] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35]"
                  aria-label="Collapse to price pill"
                  whileTap={{ scale: 0.9 }}
                >
                  <Minimize2 size={15} />
                </motion.button>
              }
            />
            <div className="relative min-h-0 w-full" style={{ height: 220 }}>
              {series ? (
                <PortfolioChart
                  variant="mobile"
                  selectedPeriod={period}
                  onPeriodChange={setPeriod}
                  onHoverValue={setHovered}
                  series={series}
                  formatTooltip={fmtTooltip}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  {error ? `Couldn’t load prices (${error})` : 'Loading prices…'}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-black/5 px-[30px] py-3 text-[11px] text-slate-400">
              <span>BTC / EUR</span>
              <span>
                {updatedAt
                  ? `Updated ${updatedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                  : 'Connecting…'}
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="pill"
            layout="position"
            onClick={() => toggle(true)}
            className="group flex items-center gap-3 py-2 pl-3 pr-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35]"
            aria-label={`Bitcoin ${latest != null ? `€${fmtWhole(latest)}` : 'price'}, expand chart`}
            aria-expanded={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.1, duration: 0.2 } }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            <BitcoinPill />
            <span className="flex flex-col leading-none">
              <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                <LiveDot /> BTC / EUR
              </span>
              <span
                className="mt-1 text-lg font-light tracking-tight sm:text-xl"
                style={{ color: tickColor, transition: 'color 300ms' }}
              >
                {latest != null ? (
                  <RollingPrice value={latest} />
                ) : (
                  <span className="inline-block text-slate-400" style={{ width: `${PRICE_WIDTH}em` }}>
                    € —
                  </span>
                )}
              </span>
            </span>
            <span className="flex w-[64px] shrink-0 flex-col items-end gap-1">
              {day ? (
                <>
                  <Sparkline points={day.points} up={up} />
                  <span className={`whitespace-nowrap text-[11px] font-semibold tabular-nums ${up ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {up ? '▲' : '▼'} {Math.abs(day.pct).toFixed(2)}%
                  </span>
                </>
              ) : (
                <>
                  <span className="h-5 w-14 animate-pulse rounded bg-black/5" />
                  <span className="h-3 w-10 animate-pulse rounded bg-black/5" />
                </>
              )}
            </span>
            <motion.span
              layoutId="btc-toggle"
              className="ml-1 grid h-7 w-7 place-items-center rounded-full bg-black/5 text-slate-500 transition-colors group-hover:bg-[#130F25] group-hover:text-white"
            >
              <Maximize2 size={13} />
            </motion.span>
          </motion.button>
        )}
      </motion.div>
    </MotionConfig>
  );
}

export default BitcoinLive;
