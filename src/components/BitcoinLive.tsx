import { useEffect, useMemo, useRef, useState } from 'react';
import { PortfolioHeader } from './generated/PortfolioHeader';
import { PortfolioChart } from './generated/PortfolioChart';

type Period = '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';
type Point = { value: number; date: Date };

const PERIOD_LABEL: Record<Period, string> = { '1W': 'week', '1M': 'month', '3M': '3 months', '6M': '6 months', '1Y': 'year', ALL: 'all time' };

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
    const batch = windows.slice(i, i + 5).map(([s, e]) =>
      fetch(`${CANDLES}?granularity=${granularity}&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`).then((r) =>
        r.ok ? (r.json() as Promise<Candle[]>) : Promise.reject(new Error(`Coinbase ${r.status}`)),
      ),
    );
    for (const chunk of await Promise.all(batch)) all.push(...chunk);
  }
  const points = all
    .sort((a, b) => a[0] - b[0])
    .map((c) => ({ value: c[4], date: new Date(c[0] * 1000) }));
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

/**
 * The portfolio card from the design playground, driven by real Bitcoin prices.
 * History comes from Coinbase candles per period; the last point ticks from the spot price every 15s.
 */
export function BitcoinLive() {
  const [period, setPeriod] = useState<Period>('3M');
  const [history, setHistory] = useState<Partial<Record<Period, Point[]>>>({});
  const [spot, setSpot] = useState<number | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const cache = useRef(history);
  cache.current = history;

  // History for the selected period, fetched once and cached per period.
  useEffect(() => {
    if (cache.current[period]) return;
    let cancelled = false;
    fetchHistory(period)
      .then((pts) => {
        if (cancelled) return;
        setHistory((h) => ({ ...h, [period]: pts }));
        setError(null);
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [period]);

  // Live spot price.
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

  // Series shown: history plus the live tick as the final point.
  const series = useMemo(() => {
    const base = history[period];
    if (!base) return undefined;
    if (spot == null) return base;
    return [...base, { value: spot, date: new Date() }];
  }, [history, period, spot]);

  const latest = spot ?? series?.[series.length - 1]?.value ?? null;
  const start = series?.[0]?.value ?? null;
  const shown = hovered ?? latest;
  const change = shown != null && start != null ? shown - start : 0;
  const changePct = shown != null && start != null ? (change / start) * 100 : 0;

  const caption = (
    <span className="flex items-center gap-1.5 text-xs text-slate-400">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      {hovered != null ? `vs start of ${PERIOD_LABEL[period]}` : `live · ${PERIOD_LABEL[period]}`}
    </span>
  );

  return (
    <div className="relative flex w-full max-w-md flex-col overflow-hidden rounded-[30px] border-[3px] border-black bg-[rgb(247,244,244)] text-[#130F25] sm:border-[4px]" style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
      <PortfolioHeader
        label="Bitcoin price"
        value={shown ?? 0}
        currency="EUR"
        change={change}
        changePercentage={changePct}
        period={PERIOD_LABEL[period]}
        caption={caption}
        info={
          <>
            ⚡ Same component as the portfolio card, now on real data. History and the live tick both from Coinbase’s public API, refreshed every 15 seconds. No keys, no backend.
          </>
        }
      />
      <div className="relative min-h-0 w-full" style={{ height: 220 }}>
        {series ? (
          <PortfolioChart variant="mobile" selectedPeriod={period} onPeriodChange={setPeriod} onHoverValue={setHovered} series={series} formatTooltip={fmtTooltip} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">{error ? `Couldn’t load prices (${error})` : 'Loading prices…'}</div>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-black/5 px-[30px] py-3 text-[11px] text-slate-400">
        <span>BTC / EUR</span>
        <span>{updatedAt ? `Updated ${updatedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : 'Connecting…'}</span>
      </div>
    </div>
  );
}

export default BitcoinLive;
