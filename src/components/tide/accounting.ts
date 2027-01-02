/**
 * Revenue a year in £, and accounting sign-up rate in %, from June 2023, when I joined, to June 2026, when I left.
 * The last revenue is the whole Admin tab, £18–20M. The ones before it are the accounting product on its own, so say so next to the chart.
 */
export const ACCOUNTING = [
  { date: '2023-06-01', revenue: 0, signUp: 0.95 }, // joining point
  { date: '2024-06-01', revenue: 900_000, signUp: 1.6 }, // Q2 2024: first freemium release
  { date: '2024-09-01', revenue: 2_000_000, signUp: 3.8 }, // Q3 2024: decoupled insights + tax
  { date: '2025-04-01', revenue: 4_000_000, signUp: 3.8 },
  { date: '2025-07-01', revenue: 8_000_000, signUp: 22.2 }, // Q2 2025: Admin IA redesign
  { date: '2026-06-30', revenue: 19_000_000, signUp: 22.2 },
];

/** How the last revenue is written: it's a range, drawn at its middle. */
export const WHEN_I_LEFT = '£18–20M';

export const inPounds = (v: number) => (v >= 1_000_000 ? `£${v / 1_000_000}M` : v ? `£${v / 1_000}K` : '£0');

const MOST = ACCOUNTING[ACCOUNTING.length - 1].revenue;

/** What was coming in when each step of InteractiveTimeline ended, and how long its bar is from 0 to 1. The first step made the product, and sold nothing yet. */
export const MADE_BY_STEP = [0, 900_000, 2_000_000, 8_000_000, MOST].map(v => ({
  share: v / MOST,
  label: v === MOST ? WHEN_I_LEFT : inPounds(v),
}));
