import { TIDE_CHAPTERS } from '../case-studies/tide/chapters';
import { TideFilm } from '../case-studies/tide/TideFilm';
import { TideQuestions } from '../case-studies/tide/TideQuestions';
import { Footer } from '../components/Footer';
import { MarqueeBanner } from '../components/MarqueeBanner';
import { TideChapterCard } from '../components/TideChapterCard';
import { InteractiveTimeline } from '../components/generated/InteractiveTimeline';
import { RevenueOnTimeline } from '../components/tide/RevenueOnTimeline';
import { MADE_BY_STEP } from '../components/tide/accounting';
import { typography } from '../design/typography';
import { trackOutboundLink } from '../lib/analytics';
import { usePageMeta } from '../lib/use-page-meta';

const PAGE_TITLE = 'Tide case study — Nasko Terziev Jr.';
const PAGE_DESCRIPTION =
  'Less admin for small businesses: Tide’s Admin tab tracks invoices and bills, sets tax aside and predicts cash flow. It was earning £18–20M a year when I left, and sign-up went from 0.95% to 22.2%.';

const DECK_URL =
  'https://www.figma.com/deck/WHp2vVBQjWi6DVV7nMN3nP/Case-Study-Tide-2026?node-id=1-42&viewport=-131%2C-125%2C0.61&t=fkPOhRt4sryJwaZg-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1';

const FACTS = [
  { figure: '3 years', label: 'Staff Designer, June\u00a02023 to June\u00a02026' },
  { figure: '1 → 6', label: 'designers on my team' },
  { figure: '5–6', label: 'engineering teams, 3\u00a0product\u00a0managers' },
  { figure: '1.5M+', label: 'small businesses it shipped to' }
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
          <div className="max-w-6xl mx-auto flex flex-col px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
            <h2 id="shipped-heading" className={typography.h1.className} style={typography.h1.style}>
              Journey & milestones
            </h2>
            {/* On phones the picture comes first, and the figures after it */}
            <dl className="tide-facts max-md:order-1">
              {FACTS.map((f) => (
                <div key={f.figure}>
                  <dt>{f.label}</dt>
                  <dd style={{ fontFamily: 'Aeonik Extended' }}>{f.figure}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="mt-2 text-base text-[#3F3A2F] md:mt-12">
                <span className="font-medium text-[#130F25]">Revenue a year.</span> Accounting alone at first, the whole Admin tab in 2026.
              </p>
              <InteractiveTimeline fullScreen={false} above={(active) => <RevenueOnTimeline active={active} />} amounts={MADE_BY_STEP} />
            </div>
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
