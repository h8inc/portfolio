import { TIDE_CHAPTERS } from '../case-studies/tide/chapters';
import { TideToday } from '../case-studies/tide/TideToday';
import { Footer } from '../components/Footer';
import { MarqueeBanner } from '../components/MarqueeBanner';
import { TideChapterCard } from '../components/TideChapterCard';
import { InteractiveTimeline } from '../components/generated/InteractiveTimeline';
import { TideHeroChart } from '../components/tide/TideHeroChart';
import { typography } from '../design/typography';
import { trackOutboundLink } from '../lib/analytics';
import { usePageMeta } from '../lib/use-page-meta';

const PAGE_TITLE = 'Tide case study — Nasko Terziev Jr.';
const PAGE_DESCRIPTION =
  'How I’d do Tide today, as a working app. Then what I shipped there in three years: sign-up from 0.95% to 22.2%, and an Admin tab earning £18–20M a year.';

const DECK_URL =
  'https://www.figma.com/deck/WHp2vVBQjWi6DVV7nMN3nP/Case-Study-Tide-2026?node-id=1-42&viewport=-131%2C-125%2C0.61&t=fkPOhRt4sryJwaZg-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1';

const FACTS = [
  { term: 'Role', detail: 'Staff Designer, June 2023 → June 2026' },
  { term: 'Team', detail: 'Started as my team’s only designer, left with a team of 6' },
  { term: 'Worked with', detail: '5–6 engineering teams, 3 product managers' },
  { term: 'Shipped to', detail: '1.5M+ small businesses' }
];

/** Tide hub: how I'd do it today, what shipped with its total impact, the timeline as the map, then the chapters. */
function Tide() {
  // NOTE: GradientBackground is rendered at App level to avoid transform issues during slide animation
  usePageMeta(PAGE_TITLE, PAGE_DESCRIPTION);

  return (
    <>
      <main>
        <section aria-labelledby="today-heading" className="w-full px-4 sm:px-6 lg:px-8 pt-6">
          <TideToday />
        </section>

        <section aria-labelledby="shipped-heading" className="w-full px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 sm:pb-16">
          <div className="mx-auto w-full max-w-4xl overflow-hidden bg-[#FAF7F0] rounded-[2.5rem] sm:rounded-[3rem] content-card-shell">
            <div className="bg-white py-3 sm:py-4 overflow-hidden">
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
            <div className="px-6 sm:px-10 pt-8 sm:pt-10 text-center">
              <p className="mb-4 text-xs uppercase tracking-[0.24em] text-[#5f5a4f]" style={{ fontFamily: 'Aeonik Extended' }}>
                Tide · Shipped, 2023–2026
              </p>
              <h2 id="shipped-heading" className={`${typography.h1.className} text-balance`} style={typography.h1.style}>
                Three years, from first feature to <span className="whitespace-nowrap">£18–20M</span> a year
              </h2>
              <p className={`${typography.subheader.className} mt-4 max-w-2xl mx-auto text-pretty`} style={typography.subheader.style}>
                At Tide I built an accounting product, grew it into a tab of seven, then ran the journey that brings new
                businesses in. The chart shows accounting alone.
              </p>
            </div>
            <TideHeroChart />
          </div>
        </section>

        <section aria-label="My role and timeline at Tide" className="w-full bg-[#FAF7F0] pt-14 sm:pt-16 pb-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5">
              {FACTS.map((f) => (
                <div key={f.term}>
                  <dt className="text-sm text-[#5f5a4f]">{f.term}</dt>
                  <dd className="mt-1 text-base font-medium leading-snug text-[#130F25]">{f.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-6 max-w-7xl mx-auto px-0 sm:px-6 lg:px-8">
            <InteractiveTimeline fullScreen={false} title="Journey & milestones" />
          </div>
        </section>

        <section aria-labelledby="chapters-heading" className="w-full bg-white py-16 sm:py-24">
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
