import { TIDE_CHAPTERS } from '../case-studies/tide/chapters';
import { TideFilm } from '../case-studies/tide/TideFilm';
import { TideQuestions } from '../case-studies/tide/TideQuestions';
import { Footer } from '../components/Footer';
import { MarqueeBanner } from '../components/MarqueeBanner';
import { TideChapterCard } from '../components/TideChapterCard';
import { InteractiveTimeline } from '../components/generated/InteractiveTimeline';
import { RevenueOnTimeline } from '../components/tide/RevenueOnTimeline';
import { TideHeroChart } from '../components/tide/TideHeroChart';
import { typography } from '../design/typography';
import { trackOutboundLink } from '../lib/analytics';
import { usePageMeta } from '../lib/use-page-meta';

const PAGE_TITLE = 'Tide case study — Nasko Terziev Jr.';
const PAGE_DESCRIPTION =
  'One tab for a small business’s key jobs: get paid, pay the bills, set tax aside. Tide’s Admin was earning £18–20M a year when I left, and sign-up went from 0.95% to 22.2%.';

const DECK_URL =
  'https://www.figma.com/deck/WHp2vVBQjWi6DVV7nMN3nP/Case-Study-Tide-2026?node-id=1-42&viewport=-131%2C-125%2C0.61&t=fkPOhRt4sryJwaZg-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1';

const FACTS = [
  { term: 'Role', detail: 'Staff Designer, June\u00a02023\u00a0→\u00a0June\u00a02026' },
  { term: 'Team', detail: 'Started as my team’s only designer, left with a team of 6' },
  { term: 'Worked with', detail: '5–6 engineering teams, 3\u00a0product\u00a0managers' },
  { term: 'Shipped to', detail: '1.5M+ small businesses' }
];

/** Tide hub: the film of how I'd do it today, the three years with their revenue on the timeline, the owners' questions, then the chapters. */
function Tide() {
  // NOTE: GradientBackground is rendered at App level to avoid transform issues during slide animation
  usePageMeta(PAGE_TITLE, PAGE_DESCRIPTION);

  return (
    <>
      <main className="tide-page">
        <TideFilm />

        <section aria-labelledby="shipped-heading" className="relative z-[1] mt-6 w-full bg-[#FAF7F0] pb-6">
          <div className="overflow-hidden border-y-[3px] sm:border-y-4 border-black bg-white py-3 sm:py-4">
            <MarqueeBanner
              speed={40}
              gradient={false}
              items={[
                <img src="/assets/tide-logo-white-noreg-1.svg" alt="Tide" className="h-3 sm:h-4" />,
                <span className="font-bold tracking-wider" style={{ fontFamily: 'Aeonik Extended' }}>Accounting</span>,
                <img src="/assets/tide-logo-white-noreg-1.svg" alt="Tide" className="h-3 sm:h-4" />,
                <span className="font-bold tracking-wider" style={{ fontFamily: 'Aeonik Extended' }}>Invoices</span>,
                <span className="font-bold tracking-wider" style={{ fontFamily: 'Aeonik Extended' }}>Tax</span>,
                <span className="font-bold tracking-wider" style={{ fontFamily: 'Aeonik Extended' }}>Payroll</span>,
                <img src="/assets/tide-logo-white-noreg-1.svg" alt="Tide" className="h-3 sm:h-4" />,
                <span className="font-bold tracking-wider" style={{ fontFamily: 'Aeonik Extended' }}>Financial Insights & Planning</span>,
                <span className="font-bold tracking-wider" style={{ fontFamily: 'Aeonik Extended' }}>Secretary</span>,
              ]}
            />
          </div>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16">
            <p className="mb-4 text-xs uppercase tracking-[0.24em] text-[#5f5a4f]" style={{ fontFamily: 'Aeonik Extended' }}>
              What shipped
            </p>
            <h2 id="shipped-heading" className={`${typography.h1.className} max-w-3xl text-balance`} style={typography.h1.style}>
              Three years, from first feature to <span className="whitespace-nowrap">£18–20M</span> a year
            </h2>
            <p className={`${typography.subheader.className} mt-4 max-w-3xl text-pretty`} style={typography.subheader.style}>
              I built an accounting product, grew it into a tab of seven, then ran the journey that brings new businesses in.
            </p>
            <dl className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5">
              {FACTS.map((f) => (
                <div key={f.term}>
                  <dt className="text-sm text-[#5f5a4f]">{f.term}</dt>
                  <dd className="mt-1 text-base font-medium leading-snug text-[#130F25]">{f.detail}</dd>
                </div>
              ))}
            </dl>

            <h2 className={`${typography.h2.className} mt-14 sm:mt-16`} style={typography.h2.style}>
              Journey & milestones
            </h2>
            <p className="mt-3 text-base font-medium text-[#130F25]">Accounting revenue a year</p>
            <div className="-mx-4 sm:-mx-6 md:hidden">
              <TideHeroChart />
            </div>
            <InteractiveTimeline fullScreen={false} above={(active) => <RevenueOnTimeline active={active} />} />
          </div>
        </section>

        <TideQuestions />

        <section aria-labelledby="chapters-heading" className="w-full bg-[#FAF7F0] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="chapters-heading" className={typography.h2.className} style={typography.h2.style}>
              The work
            </h2>
            <div className={`mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 ${TIDE_CHAPTERS.length > 2 ? 'lg:grid-cols-3' : ''} gap-5 lg:gap-6`}>
              {TIDE_CHAPTERS.map((c) => (
                <TideChapterCard key={c.id} id={c.id} />
              ))}
            </div>
            <p className="mt-10 text-base text-[#3F3A2F]">
              Prefer slides?{' '}
              <a
                href={DECK_URL}
                onClick={() => trackOutboundLink(DECK_URL, 'Tide case study deck')}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#130F25] underline underline-offset-4"
              >
                See the full deck
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Tide;
