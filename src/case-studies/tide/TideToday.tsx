import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { typography } from '../../design/typography';

/** Both live phones share one frame, so what you do on one shows on the other. Made in public/tide-today. */
const PHONES_URL = '/tide-today/phones.html';
/** The whole app: full screen on a phone, every screen side by side on anything bigger. */
const APP_URL = '/tide-today/';

const MODES = ['What shipped', 'Today'] as const;

/** Opens the Tide page: how I'd do it today, live, with what shipped behind the switch. */
export function TideToday() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [mode, setMode] = useState<(typeof MODES)[number]>('Today');
  const [ready, setReady] = useState(false);
  // The page slides in first, and the phones switch on after
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setArrived(true), 500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready)
      frame.current?.contentWindow?.postMessage(
        { shipped: mode === 'What shipped' },
        window.location.origin
      );
  }, [mode, ready]);

  return (
    <div className="tide-today content-card-shell rounded-[2.5rem] bg-[#FAF7F0] sm:rounded-[3rem]">
      <div className="tide-today-text">
        <p
          className="mb-4 text-xs uppercase tracking-[0.24em] text-[#5f5a4f]"
          style={{ fontFamily: 'Aeonik Extended' }}
        >
          Tide · Concept, 2026
        </p>
        <h1
          id="today-heading"
          className={`${typography.h1.className} text-balance`}
          style={typography.h1.style}
        >
          How I’d do Tide today
        </h1>
        <p
          className={`${typography.subheader.className} mt-4 text-balance`}
          style={typography.subheader.style}
        >
          I made this after I left. Both phones work, so press anything.
        </p>
      </div>

      <div className="tide-today-pick">
        <div
          role="group"
          aria-label="Show"
          className="relative grid grid-cols-2 rounded-full border-2 border-black bg-white p-1 shadow-[3px_3px_0_0_#000]"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#130F25] transition-transform duration-300 ease-[cubic-bezier(.3,1.2,.5,1)] motion-reduce:transition-none ${
              mode === 'Today' ? 'translate-x-full' : ''
            }`}
          />
          {MODES.map(m => (
            <button
              key={m}
              type="button"
              aria-pressed={m === mode}
              onClick={() => setMode(m)}
              className={`relative h-10 cursor-pointer whitespace-nowrap rounded-full px-5 text-base font-medium transition-colors ${
                m === mode ? 'text-white' : 'text-[#130F25]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <a
          href={APP_URL}
          className="mt-7 inline-flex items-center gap-2 text-lg font-medium text-[#130F25] underline decoration-[#FF6B00] decoration-2 underline-offset-[6px] hover:decoration-current"
        >
          See the whole app
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </a>
        <p className="mt-6 max-w-[19rem] text-sm leading-snug text-[#5f5a4f] text-pretty">
          The concept isn’t Tide’s app. Carter Joinery and its customers are made up.
        </p>
      </div>

      <div className="tide-today-phones">
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        {arrived && (
          <iframe
            ref={frame}
            src={PHONES_URL}
            title="Two live phones, Admin and Cash flow"
            onLoad={() => setReady(true)}
            style={{ opacity: ready ? 1 : 0 }}
          />
        )}
      </div>
    </div>
  );
}
