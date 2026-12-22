import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const EASE = [0.6, 0, 0.3, 1] as const;
/** Room around the clip, so tall letters and the tilt aren't cut */
const HIDDEN = 'inset(-30% 102% -30% -4%)';
const SHOWN = 'inset(-30% -4% -30% -4%)';

/**
 * Section title in marker pen. When it scrolls into view it writes itself, gets underlined,
 * and its edges wrinkle like a hand-drawn cartoon for a moment before settling.
 */
export function HandwrittenTitle({ id, children }: { id: string; children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const show = reduce || inView;
  const [seed, setSeed] = useState(1);
  const words = children.split(' ');
  const writeTime = words.length * 0.28;

  // A few redraws with a different wrinkle each time
  useEffect(() => {
    if (!inView || reduce) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      setSeed((frame % 4) + 1);
      if (frame >= 20) window.clearInterval(timer);
    }, 130);
    return () => window.clearInterval(timer);
  }, [inView, reduce]);

  const filterId = `${id}-wrinkle`;

  return (
    <h2 ref={ref} id={id} className="inline-block -rotate-2 text-[#130F25]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={filterId} x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <span className="block" style={{ filter: `url(#${filterId})` }}>
        <span className="block text-6xl leading-none sm:text-7xl lg:text-8xl" style={{ fontFamily: "'Covered By Your Grace', 'Aeonik Extended', cursive" }}>
          {words.map((word, i) => (
            // The global font rule hits every element, so each span has to inherit the marker font
            <span key={i} style={{ fontFamily: 'inherit' }}>
              <motion.span
                className="inline-block"
                style={{ fontFamily: 'inherit' }}
                initial={false}
                animate={{ clipPath: show ? SHOWN : HIDDEN }}
                transition={reduce ? { duration: 0 } : { duration: 0.32, delay: i * 0.28, ease: 'linear' }}
              >
                {word}
              </motion.span>{' '}
            </span>
          ))}
        </span>
        <motion.svg
          viewBox="0 0 300 16"
          preserveAspectRatio="none"
          className="mt-1 block h-4 w-full"
          aria-hidden="true"
          initial={false}
          animate={{ clipPath: show ? SHOWN : HIDDEN }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, delay: writeTime + 0.1, ease: EASE }}
        >
          <path
            d="M3 9 C 18 2, 28 14, 44 8 S 72 3, 88 9 S 116 13, 132 7 S 162 4, 178 9 S 206 13, 222 7 S 256 4, 297 8"
            fill="none"
            stroke="#FF6B00"
            strokeWidth={4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>
      </span>
    </h2>
  );
}
