import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { playFilm } from '../../lib/film';
import { TALL, WIDE } from './reels';
import { ShippedSwitch, type Version } from './ShippedSwitch';

/** The day the film was made on. The phone that takes over from it has to show the same figures. */
const PHONE_URL = '/tide-today/film-phone.html?day=2027-01-04';
/** The whole app: full screen on a phone, every screen side by side on anything bigger. */
const APP_URL = '/tide-today/';

/** When each line of words is there, as a share of the scroll */
const LINES = { first: [0, 0.12], second: [0.22, 0.4], third: [0.48, 0.66], last: [0.8, 1] } as const;
type Line = keyof typeof LINES;

const head = { fontFamily: 'Aeonik Extended' } as const;

/** Opens the Tide page: a film of one screen that you move by scrolling. It ends on the working screen, with what shipped behind the switch. */
export function TideFilm() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const phone = useRef<HTMLIFrameElement>(null);
  const still = !!useReducedMotion();
  const [line, setLine] = useState<Line | null>('first');
  const [near, setNear] = useState(still);
  const [ended, setEnded] = useState(still);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Version>('Today');

  useEffect(() => {
    if (!section.current || !stage.current || !canvas.current) return;
    return playFilm(section.current, stage.current, canvas.current, {
      wide: WIDE,
      tall: TALL,
      ends: 0.84,
      // On a wide window the phone moves right, out of the headline's way
      focus: shape => [0.62 - 0.22 * Math.min(1, Math.max(0, (shape - 1) / 0.5)), 0.5],
      still,
      onMove: (scrolled, over) => {
        setLine((Object.keys(LINES) as Line[]).find(k => scrolled >= LINES[k][0] && scrolled <= LINES[k][1]) ?? null);
        // By now it can't wait for a quiet moment any longer
        if (scrolled > 0.84) setNear(true);
        setEnded(over);
      },
      // Starting a whole app takes the page a moment, and in the middle of the film you'd feel it
      onCalm: () => setNear(true),
    });
  }, [still]);

  useEffect(() => {
    if (ready) phone.current?.contentWindow?.postMessage({ shipped: mode === 'What shipped' }, window.location.origin);
  }, [mode, ready]);

  const say = (name: Line) => ({ 'data-say': name, 'data-on': still || line === name });
  /** Tabbing to the switch takes you to where it is */
  const goToEnd = () => {
    if (!still && line !== 'last') section.current?.scrollIntoView({ block: 'end' });
  };

  return (
    <section ref={section} aria-labelledby="today-heading" className="tide-film" data-still={still} data-ended={ended && ready}>
      <div ref={stage} className="tide-film-stage content-card-shell">
        <picture>
          <source media="(max-aspect-ratio: 62/100)" srcSet={TALL.path} />
          <img
            // The browser asks for this one before it has read the line above
            src={matchMedia('(max-aspect-ratio: 62/100)').matches ? TALL.path : WIDE.path}
            alt="A phone on a green table in window light. The six bars of its profit chart stand up from the screen like little buildings."
            fetchPriority="high"
          />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />

        <div {...say('first')}>
          <p className="tide-film-label" style={head}>
            Tide 2023–2026
          </p>
          <h1 id="today-heading" style={head}>
            Less admin for <br />
            small businesses
          </h1>
          <p>
            Tide’s Admin tab tracks invoices and bills, sets tax aside and predicts cash flow. It was earning{' '}
            <span className="whitespace-nowrap">£18–20M</span> a year when I left.
          </p>
        </div>
        <div {...say('second')}>
          <h2 style={head}>£2,879 profit in December</h2>
          <p>About three times what November made.</p>
        </div>
        <div {...say('third')}>
          <h2 style={head}>Sales up, costs down</h2>
          <p>£640 more sold and £1,274 less spent. In a bad month, profit turns red.</p>
        </div>
        <div {...say('last')} onFocus={goToEnd}>
          <h2 style={head}>{mode === 'Today' ? 'It’s live, tap a bar' : 'This is what shipped'}</h2>
          <ShippedSwitch version={mode} onChange={setMode} />
          <a href={APP_URL}>
            See the whole app
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>

        {near && (
          <iframe ref={phone} src={PHONE_URL} title="The Insights screen, working" onLoad={() => setReady(true)} />
        )}
      </div>
    </section>
  );
}
