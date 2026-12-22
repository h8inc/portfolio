import { Fragment } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { typography } from '../design/typography';

const LINE = 'M0 93 C 40 92, 68 92, 80 86 S 95 50, 100 10';

/** Growth line behind the title: stays low under the words, then climbs on the right. */
function RisingLine() {
  const reduce = useReducedMotion();
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${LINE} L100 100 L0 100 Z`} fill="#FF6B00" fillOpacity={0.1} />
      <motion.path
        d={LINE}
        fill="none"
        stroke="#FF6B00"
        strokeWidth={3}
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      />
    </svg>
  );
}

/** Bumpy on the way, like real growth: small dips, then a jump on the last word. */
const BUMPS = [
  { y: '0.1em', rotate: -5 },
  { y: '0.24em', rotate: 4 },
  { y: '-0.02em', rotate: -3 },
  { y: '0.16em', rotate: 5 },
  { y: '-0.2em', rotate: -8 }
];

function BumpyTitle({ title }: { title: string }) {
  const reduce = useReducedMotion();
  return title.split(' ').map((word, i) => (
    <Fragment key={i}>
      <motion.span
        className="inline-block"
        style={{ fontFamily: 'inherit' }}
        initial={reduce ? false : { y: '0.24em', rotate: 0 }}
        animate={BUMPS[i % BUMPS.length]}
        transition={{ type: 'spring', stiffness: 420, damping: 11, delay: 0.35 + i * 0.09 }}
      >
        {word}
      </motion.span>{' '}
    </Fragment>
  ));
}

/** Opening of a lens page (/design, /growth). Kept short on purpose, so the first case is on screen right away. */
export function LensHero({ title, intro, rising = false }: { title: string; intro: string; rising?: boolean }) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 pt-7 pb-6 sm:pb-8">
      <div className={`relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] bg-[#FAF7F0] content-card-shell px-5 sm:px-10 pt-5 sm:pt-7 text-center ${rising ? 'pb-9 sm:pb-10' : 'pb-5 sm:pb-7'}`}>
        {rising && <RisingLine />}
        <h1 className={`${typography.h1.className} relative text-balance ${rising ? 'pt-3' : ''}`} style={rising ? { ...typography.h1.style, lineHeight: 1.2 } : typography.h1.style}>
          {rising ? <BumpyTitle title={title} /> : title}
        </h1>
        <p className={`${typography.subheader.className} relative mx-auto mt-2 text-balance ${rising ? 'max-w-[14rem] sm:max-w-2xl' : 'max-w-2xl'}`} style={typography.subheader.style}>
          {intro}
        </p>
      </div>
    </section>
  );
}
