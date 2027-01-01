import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { typography } from '../design/typography';
import { trackEvent } from '../lib/analytics';

const headFont = { fontFamily: 'Aeonik Extended' } as const;

type Background = 'bg-white' | 'bg-[#FAF7F0]';

/** Section with the standard case-study width, heading and rhythm. */
export function CaseSection({ id, title, intro, background, children }: {
  id: string;
  title: string;
  intro?: ReactNode;
  background: Background;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className={`w-full ${background} py-16 sm:py-24`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id={`${id}-heading`} className={`${typography.h2.className} max-w-3xl text-balance`} style={typography.h2.style}>
          {title}
        </h2>
        {intro && (
          <div className={`${typography.subheader.className} mt-5 max-w-3xl space-y-4 text-pretty`} style={typography.subheader.style}>
            {intro}
          </div>
        )}
        {children && <div className="mt-8 sm:mt-10">{children}</div>}
      </div>
    </section>
  );
}

/** Numbered decisions: what I did on the left, how on the right. */
export function DecisionList({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ol>
      {items.map((d, i) => (
        <li
          key={d.title}
          className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-12 gap-y-3 border-t border-[#3F3A2F]/20 py-7 sm:py-8"
        >
          <h3 className="flex gap-4 text-lg sm:text-xl font-bold leading-snug text-[#130F25]" style={headFont}>
            <span className="text-[#C2410C]" aria-hidden="true">
              {i + 1}
            </span>
            {d.title}
          </h3>
          <p className="text-base sm:text-lg leading-relaxed text-[#3F3A2F] text-pretty">{d.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function ResultGrid({ results }: { results: { value: string; label: string }[] }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
      {results.map((r) => (
        <div key={r.label} className="flex flex-col-reverse justify-end rounded-2xl bg-[#EDEAE4] p-6 sm:p-8">
          <dt className="mt-2 text-base text-[#3F3A2F]">{r.label}</dt>
          <dd className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-[#130F25]" style={headFont}>
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export type CaseCardProps = {
  /** A path on this site, or a full URL, which opens in a new tab */
  href: string;
  /** Company and chapter, e.g. "Tide · Grow" */
  label: string;
  title: string;
  stat: string;
  statLabel: string;
  summary: string;
  /** Screen shown at the top of the card. Without one, the number takes its place. */
  image?: string;
  /** The picture fills the top of the card, for landscape images rather than phone screens */
  cover?: boolean;
  /** Colour behind the phone */
  panel?: string;
  /** Screen that shipped, next to `image`, which is then how it would look today. Both get a label. */
  shippedImage?: string;
};

/** What shipped and how I'd do it today, both named, so nobody takes one for the other. */
function PhonePair({ shipped, today }: { shipped: string; today: string }) {
  return (
    <span className="flex w-full justify-center gap-4 px-6">
      {[
        { src: shipped, name: 'Shipped' },
        { src: today, name: 'Today' },
      ].map(x => (
        <span key={x.name} className="relative mt-6 h-[210px] w-[44%] max-w-[168px]">
          <img
            src={x.src}
            alt=""
            loading="lazy"
            className="h-auto w-full rounded-[1.25rem] border-[3px] border-[#130F25] transition-transform duration-300 group-hover:-translate-y-2"
          />
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border-2 border-black bg-white px-3 py-0.5 text-sm font-medium text-[#130F25]">
            {x.name}
          </span>
        </span>
      ))}
    </span>
  );
}

/** The one card used everywhere a page points to a case. The whole card is the link. */
export function CaseCard({ href, label, title, stat, statLabel, summary, image, cover, panel = '#EDEAE4', shippedImage }: CaseCardProps) {
  const className =
    'group flex h-full flex-col overflow-hidden rounded-[1.75rem] border-[3px] border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/50';
  const onClick = () => trackEvent('case_card_click', { destination: href });
  const content = (
    <>
      <span className="flex h-56 shrink-0 items-start justify-center overflow-hidden border-b-[3px] border-black" style={{ background: panel }}>
        {image && shippedImage ? (
          <PhonePair shipped={shippedImage} today={image} />
        ) : image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className={
              cover || image.endsWith('.gif')
                ? 'h-full w-full object-cover object-top'
                : 'mt-6 h-auto w-[60%] max-w-[220px] rounded-[1.5rem] border-[3px] border-[#130F25] transition-transform duration-300 group-hover:-translate-y-2'
            }
          />
        ) : (
          <span className="m-auto text-6xl font-bold text-[#130F25]" style={headFont}>
            {stat}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col p-6 sm:p-7">
      <span className="text-sm text-[#5f5a4f]">{label}</span>
      <span className="mt-1 text-xl font-bold leading-tight text-[#130F25] text-balance" style={headFont}>
        {title}
      </span>
      <span className="mt-3 text-base leading-relaxed text-[#3F3A2F]">{summary}</span>
      <span className="mt-auto flex items-end justify-between gap-4 pt-6">
        <span>
          {image && (
            <span className="block whitespace-nowrap text-xl sm:text-2xl font-bold text-[#130F25]" style={headFont}>
              {stat}
            </span>
          )}
          <span className="mt-1 block text-sm text-[#3F3A2F]">{statLabel}</span>
        </span>
        <ArrowRight className="mb-1 h-6 w-6 shrink-0 text-[#130F25] transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
      </span>
    </>
  );
  return href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={className}>
      {content}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  ) : (
    <Link to={href} onClick={onClick} className={className}>
      {content}
    </Link>
  );
}
