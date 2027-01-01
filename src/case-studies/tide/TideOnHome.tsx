import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { typography } from '../../design/typography';
import { buttonFontFamily, buttonStyles } from '../../lib/button-styles';
import { playFilm } from '../../lib/film';
import { useNear } from '../../lib/use-near';
import { QuestionCards } from './QuestionCards';

/** The first part of the film from /tide */
const REEL = { path: '/tide-today/film/wide/0001.webp', count: 71, width: 1728, height: 960, fill: 0.74 };
/** Where the phone can be read and the bars still stand up, for people who asked for less motion */
const STILL = '/tide-today/film/wide/0045.webp';
const nothing = () => {};

/** Tide on the home page: the phone from the film turns as the card passes by, then the five questions behind the product. */
export function TideOnHome() {
  const card = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useNear(card, 700);
  const still = !!useReducedMotion();

  useEffect(() => {
    if (!near || still || !card.current || !stage.current || !canvas.current) return;
    return playFilm(card.current, stage.current, canvas.current, {
      wide: REEL,
      tall: REEL,
      ends: 1,
      // Next to the words the phone stays right. Under them it has the whole width.
      focus: () => (window.innerWidth >= 860 ? [0.4, 0.34] : [0.64, 0.52]),
      still: false,
      // Under the words, the phone comes into view later than the card does
      passing: () => (window.innerWidth >= 860 ? 0.25 : 0.55),
      onMove: nothing,
    });
  }, [near, still]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div ref={card} className="home-tide">
        <div ref={stage} className="home-tide-stage">
          <img src={still ? STILL : REEL.path} alt="A phone on a green table in window light. The six bars of its profit chart stand up from the screen like little buildings." />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="home-tide-words">
          <p className="home-tide-label" style={{ fontFamily: 'Aeonik Extended' }}>
            Tide · Build
          </p>
          <h3 style={{ fontFamily: 'Aeonik Extended' }}>An accounting product, from nothing to £12M&nbsp;a&nbsp;year</h3>
          <p>
            Tide is a UK business bank for 1.5M+ small businesses. I turned one bookkeeping feature into a full product. This is how I’d do it
            today.
          </p>
          <Link to="/tide" className={buttonStyles.primary} style={buttonFontFamily.primary}>
            See the Tide story
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <h3 className={`${typography.h2.className} mt-14 sm:mt-20 text-balance`} style={typography.h2.style}>
        What owners kept asking
      </h3>
      <p className={`${typography.subheader.className} mt-3 max-w-2xl text-pretty`} style={typography.subheader.style}>
        Five questions became the brief. The screens are my 2026 concept, made after I left Tide.
      </p>
      <div className="mt-7 sm:mt-9">
        <QuestionCards heading="h4" />
      </div>
    </div>
  );
}
