import { useId } from 'react';
import { cubicBezier, motion, useReducedMotion } from 'framer-motion';
import { ACCOUNTING, inPounds, WHEN_I_LEFT } from './accounting';

const day = (date: string) => new Date(date).getTime();

/** Where the steps of InteractiveTimeline start, and where the last one ends. Every step is equally wide. */
const EDGES = [
  '2023-06-01',
  '2024-03-31',
  '2024-06-30',
  '2024-12-31',
  '2025-06-30',
  '2026-06-30',
].map(day);
const WIDE = 100 / (EDGES.length - 1);
const MOST = ACCOUNTING[ACCOUNTING.length - 1].revenue;

const across = (time: number) => {
  const i = Math.max(0, EDGES.findIndex(edge => edge >= time) - 1);
  return (i + (time - EDGES[i]) / (EDGES[i + 1] - EDGES[i])) * WIDE;
};

const SPOTS = ACCOUNTING.map(({ date, revenue }, i) => ({
  x: across(day(date)),
  y: 100 - (revenue / MOST) * 100,
  label: i === ACCOUNTING.length - 1 ? WHEN_I_LEFT : inPounds(revenue),
}));
const LINE = SPOTS.map(({ x, y }) => `${x},${y}`).join(' ');

const SECONDS = 1.2;
const pace = cubicBezier(0.45, 0, 0.15, 1);
/** When the line, drawn left to right, is just about at x. */
const reaches = (x: number) => {
  let t = 0;
  while (pace(t) * 100 < x - 2) t += 0.02;
  return t * SECONDS;
};

/**
 * Revenue on the timeline's own columns, so every rise stands above the work that caused it.
 * It draws itself once, when it comes into view, and each amount appears as the line gets there.
 * `active` is the step that's open: its stretch of the line stays, and the rest steps back.
 */
export function RevenueOnTimeline({ active }: { active: number | null }) {
  const id = useId();
  const calm = useReducedMotion();
  const line = (
    <>
      <polygon points={`0,100 ${LINE} 100,100`} fill={`url(#${id}fill)`} />
      <polyline
        points={LINE}
        fill="none"
        stroke="#f97316"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
  const inStep = (x: number) =>
    active === null || (x > active * WIDE - 0.5 && x < (active + 1) * WIDE + 0.5);

  return (
    <div
      role="img"
      aria-label="Accounting made £0 when I joined, £900K after the first freemium release, £2M after scaling it, and from £4M to £8M with the app redesign. The whole Admin tab was making £18–20M when I left."
      className="pt-12"
    >
      <motion.div
        className="relative h-[130px]"
        aria-hidden="true"
        initial={calm ? 'drawn' : 'waiting'}
        whileInView="drawn"
        viewport={{ once: true, amount: 0.7 }}
      >
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          variants={{
            waiting: { clipPath: 'inset(-3% 100% 0% -1%)' },
            drawn: { clipPath: 'inset(-3% -1% 0% -1%)' },
          }}
          transition={{ duration: SECONDS, ease: pace }}
        >
          <defs>
            <linearGradient id={`${id}fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f97316" stopOpacity="0.3" />
              <stop offset="1" stopColor="#f97316" stopOpacity="0" />
            </linearGradient>
            {EDGES.slice(1).map((edge, i) => (
              <clipPath key={edge} id={`${id}step${i}`}>
                <rect x={i * WIDE} y="-10" width={WIDE} height="120" />
              </clipPath>
            ))}
          </defs>
          <g className="transition-opacity duration-300" opacity={active === null ? 1 : 0.25}>
            {line}
          </g>
          {EDGES.slice(1).map((edge, i) => (
            <g
              key={edge}
              className="transition-opacity duration-300"
              opacity={i === active ? 1 : 0}
              clipPath={`url(#${id}step${i})`}
            >
              {line}
            </g>
          ))}
        </motion.svg>
        {SPOTS.map(({ x, y, label }, i) => {
          const last = i === SPOTS.length - 1;
          return (
            <span
              key={label}
              className={`absolute transition-opacity duration-300 ${inStep(x) ? '' : 'opacity-25'}`}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <motion.span
                className="absolute"
                variants={{ waiting: { opacity: 0, y: 6 }, drawn: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.35, ease: 'easeOut', delay: reaches(x) }}
              >
                <i className="absolute -left-[5px] -top-[5px] h-2.5 w-2.5 rounded-full border-2 border-[#FAF7F0] bg-[#f97316]" />
                <b
                  className={`absolute whitespace-nowrap font-bold text-[#130F25] ${
                    last
                      ? 'right-0 bottom-3 text-2xl'
                      : i
                        ? 'right-0 bottom-2.5 translate-x-1/3 text-base'
                        : 'left-0 bottom-2.5 text-base'
                  }`}
                  style={{ fontFamily: 'Aeonik Extended' }}
                >
                  {label}
                </b>
              </motion.span>
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}
