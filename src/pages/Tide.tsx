import { lazy, Suspense, useMemo, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, Mail, X } from 'lucide-react';
import { Footer } from '../components/Footer';
import { MarqueeBanner } from '../components/MarqueeBanner';
import { ScreenGallery } from '../components/primitives/ScreenGallery';
import { TidePerformanceChart } from '../components/tide/TidePerformanceChart';
import { typography } from '../design/typography';
import { trackEvent, trackOutboundLink } from '../lib/analytics';
import { buttonFontFamily, buttonStyles } from '../lib/button-styles';
import { usePageMeta } from '../lib/use-page-meta';

const AdminEvolution = lazy(() => import('../case-studies/tide-admin/AdminEvolution'));

const PAGE_TITLE = 'Tide case study: show value first — Nasko Terziev';
const PAGE_DESCRIPTION =
  'How Tide’s accounting sign-up rate went from 0.95% to 22.2%, and accounting revenue from £0 to £12M a year, by showing value before asking questions.';

const EMAIL_URL = 'mailto:hello@atanasterziev.com';
const DECK_URL =
  'https://www.figma.com/deck/WHp2vVBQjWi6DVV7nMN3nP/Case-Study-Tide-2026?node-id=1-42&viewport=-131%2C-125%2C0.61&t=fkPOhRt4sryJwaZg-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1';

const headFont = { fontFamily: 'Aeonik Extended' } as const;

const FACTS = [
  { term: 'Role', detail: 'Staff Designer, 2023 → 2026' },
  { term: 'Team', detail: 'Started as my team’s only designer, left with a team of 6' },
  { term: 'Worked with', detail: '5–6 engineering teams, 3 product managers' },
  { term: 'Shipped to', detail: '1.5M+ small businesses' }
];

type FlowStep = { text: string; kind: 'question' | 'value' | 'choice' };

const FLOW_BEFORE: FlowStep[] = [
  { text: 'Business details', kind: 'question' },
  { text: 'VAT registration', kind: 'question' },
  { text: 'Accounting period', kind: 'question' },
  { text: 'Connect to HMRC', kind: 'question' },
  { text: 'Import past transactions', kind: 'question' },
  { text: 'Choose a plan', kind: 'question' },
  { text: 'See your accounts', kind: 'value' }
];

const FLOW_AFTER: FlowStep[] = [
  { text: 'See your bookkeeping score', kind: 'value' },
  { text: 'See your profit and tax estimate', kind: 'value' },
  { text: 'Fix what’s missing, watch the score move', kind: 'value' },
  { text: 'Start a trial for the full detail', kind: 'choice' },
  { text: 'Confirm your details', kind: 'question' }
];

const DECISIONS = [
  {
    title: 'Made the case for giving some of it away',
    body: 'I persuaded the VP and the Head of Engineering to go freemium. Usage data did the arguing: people who used insights came back 2.3x more each week, and people who downloaded a statement in their first 14 days stayed 71 days longer.'
  },
  {
    title: 'Got the useful parts out from behind the setup',
    body: 'Insights and tax estimates lived in a third party’s backend, so nobody saw them without finishing its setup. I co-led the work to separate them. That is what let us show every member a real number for free.'
  },
  {
    title: 'Moved the questions to where they make sense',
    body: 'A free bookkeeping score replaced the locked cards. It turned accounting into a short list of things to fix. Business and VAT details came later, once a member had seen what the answers were for.'
  },
  {
    title: 'Rebuilt the Admin tab around jobs',
    body: 'Overdue bills, tax deadlines and unpaid invoices came to the top, with one-tap actions beside them. I tested it with 120 people before we built it. This release took sign-up from 3.8% to 22.2%.'
  }
];

const RESULTS = [
  { value: '0.95% → 22.2%', label: 'accounting sign-up rate' },
  { value: '£0 → £12M', label: 'accounting revenue a year (ARR)' },
  { value: '10%', label: 'of free accounting users became paying customers' },
  { value: '14% → 8%', label: 'churn, which the insights work contributed to' }
];

const INSIGHTS_SCREENS = [
  {
    id: 'insights-subscribed',
    eyebrow: 'Financial insights',
    title: 'Subscribed state experience',
    description: 'Full access to detailed insights and analysis for subscribed members.',
    imageSrc: encodeURI('/assets/Insights-subscribed.png'),
    imageAlt: 'Financial insights subscribed state'
  },
  {
    id: 'insights',
    eyebrow: 'Financial insights',
    title: 'Smart analysis',
    description: 'Smart analysis and categorization that surfaces trends and helps members make better financial decisions.',
    imageSrc: encodeURI('/assets/Future-Insights-after-slice-5.png'),
    imageAlt: 'Financial insights and spending analysis'
  },
  {
    id: 'cashflow',
    eyebrow: 'Cash flow',
    title: 'Track and forecast with confidence',
    description: 'Visual timeline showing money in, money out, and projected balances so members can plan ahead and avoid surprises.',
    imageSrc: encodeURI('/assets/Cash flow - current month.png'),
    imageAlt: 'Cash flow tracker with projected balances'
  },
  {
    id: 'transactions',
    eyebrow: 'Transactions',
    title: 'Projected transactions view',
    description: 'Comprehensive view of projected transactions and financial activity.',
    imageSrc: encodeURI('/assets/Transactions/Populated/projected.png'),
    imageAlt: 'Projected transactions view'
  },
  {
    id: 'bookkeeping',
    eyebrow: 'Bookkeeping score',
    title: 'Keep records clean and compliant',
    description: 'Automated categorization and health scoring that guides members toward tax-ready books without manual effort.',
    imageSrc: encodeURI('/assets/Bookkeeping - Slice 4.png'),
    imageAlt: 'Bookkeeping score and smart categorization'
  }
];

const TAX_SCREENS = [
  {
    id: 'activation',
    eyebrow: 'Tax Product',
    title: 'Tax deadlines and estimates',
    description: 'Automated estimates and VAT management helps businesses prepare for tax obligations.',
    imageSrc: encodeURI('/assets/Registered Business - VAT registered - Connected (subscribed).png'),
    imageAlt: 'Registered business VAT estimates view'
  },
  {
    id: 'tax',
    eyebrow: 'Tax savings on autopilot',
    title: 'Predict and plan ahead',
    description: 'Tax savings account that saves on behalf of businesses and bears interest on the balance.',
    imageSrc: encodeURI('/assets/Tax Account timeline.png'),
    imageAlt: 'Tax account timeline and actions'
  },
  {
    id: 'filing-to-hmrc',
    eyebrow: 'Tax estimate',
    title: 'Filing to HMRC',
    description: 'Calculation of tax estimate based on trading activity data. Forecast models into the future based last period.',
    imageSrc: encodeURI('/assets/Filing to HMRC.png'),
    imageAlt: 'Filing to HMRC interface'
  },
  {
    id: 'payment-received',
    eyebrow: 'Saving for tax season',
    title: 'Payment received',
    description: 'The tax account enables users to add funds manually or automatically.',
    imageSrc: encodeURI('/assets/Payment received.png'),
    imageAlt: 'Payment received confirmation'
  },
  {
    id: 'filing-complete',
    eyebrow: 'Tax completion',
    title: 'Filing complete',
    description: 'Confirmation and receipt of completed tax filings and submissions.',
    imageSrc: encodeURI('/assets/Filing comeplete.png'),
    imageAlt: 'Filing complete confirmation'
  }
];

/** Yearly revenue and sign-up series behind the hero chart (mid-2023 through today). */
function useTideSeries() {
  // Tide ARR trajectory (mid-2023 through today)
  const { tideData, activationMilestones } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const arrMilestones = [
      { date: new Date('2023-06-01'), value: 0 }, // joining point
      { date: new Date('2024-06-01'), value: 900_000 }, // Q2 2024: first freemium release
      { date: new Date('2024-09-01'), value: 2_000_000 }, // Q3 2024: decoupled insights + tax
      { date: new Date('2025-04-01'), value: 4_000_000 },
      { date: new Date('2025-07-01'), value: 8_000_000 }, // Q2 2025: Admin IA redesign
      { date: today, value: 12_000_000 }
    ];

    const activationMilestones = [
      { date: new Date('2023-06-01'), value: 0.95 },
      { date: new Date('2024-06-01'), value: 1.6 },
      { date: new Date('2024-09-01'), value: 3.8 },
      { date: new Date('2025-04-01'), value: 3.8 },
      { date: new Date('2025-07-01'), value: 22.2 },
      { date: today, value: 22.2 }
    ];

    const approxWeekMs = 7 * 24 * 60 * 60 * 1000;
    const points: Array<{ date: Date; value: number }> = [];

    for (let i = 0; i < arrMilestones.length - 1; i++) {
      const start = arrMilestones[i];
      const end = arrMilestones[i + 1];
      const duration = end.date.getTime() - start.date.getTime();
      const steps = Math.max(2, Math.round(duration / approxWeekMs));

      for (let step = 0; step < steps; step++) {
        if (i > 0 && step === 0) continue; // avoid duplicate points at segment seams
        const t = step / (steps - 1);
        const date = new Date(start.date.getTime() + duration * t);
        const value = start.value + (end.value - start.value) * t;
        points.push({ date, value });
      }
    }

    const lastMilestone = arrMilestones[arrMilestones.length - 1];
    if (
      !points.length ||
      points[points.length - 1].date.getTime() !== lastMilestone.date.getTime()
    ) {
      points.push(lastMilestone);
    }

    return {
      tideData: points,
      activationMilestones
    };
  }, []);

  return { tideData, activationMilestones };
}

function FlowCard({ year, title, steps, footnote }: { year: string; title: string; steps: FlowStep[]; footnote: ReactNode }) {
  return (
    <div className="flex flex-col rounded-[1.75rem] border-[3px] border-black bg-white p-5 sm:p-7">
      <p className="text-sm text-[#5f5a4f]">{year}</p>
      <h3 className="mt-1 text-xl sm:text-2xl font-bold leading-tight text-[#130F25]" style={headFont}>
        {title}
      </h3>
      <ol className="mt-6 space-y-2">
        {steps.map((step, i) => (
          <li
            key={step.text}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base text-[#130F25] ${
              step.kind === 'value' ? 'border-2 border-black bg-[#FFB38F] font-semibold' : 'border-2 border-transparent bg-[#EDEAE4]'
            }`}
          >
            <span className="w-4 shrink-0 tabular-nums text-sm" aria-hidden="true">
              {i + 1}
            </span>
            <span className="flex-1">{step.text}</span>
            {step.kind !== 'choice' && (
              <span className="text-xs font-normal text-[#3F3A2F]">{step.kind === 'value' ? 'You get' : 'We ask'}</span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-auto pt-6 text-base leading-relaxed text-[#3F3A2F]">{footnote}</p>
    </div>
  );
}

function Tide() {
  // NOTE: GradientBackground is rendered at App level to avoid transform issues during slide animation
  const navigate = useNavigate();
  const { tideData, activationMilestones } = useTideSeries();
  usePageMeta(PAGE_TITLE, PAGE_DESCRIPTION);

  return (
    <div>
      {/* Sticky, not fixed: the overlay is transformed, so a fixed button would scroll away with the page */}
      <div className="sticky top-4 sm:top-6 z-50 h-0 flex justify-end px-4 sm:px-6">
        <button
          onClick={() => navigate('/')}
          className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center bg-white/90 hover:bg-white rounded-full shadow-lg transition-all hover:scale-110"
          aria-label="Close and return to home"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" strokeWidth={2.5} />
        </button>
      </div>

      <main>
        {/* HERO ON GRADIENT BACKGROUND */}
        <section className="w-full px-4 sm:px-6 lg:px-8 pt-20 pb-12 sm:pb-16">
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
              <h1 className={`${typography.h1.className} text-balance`} style={typography.h1.style}>
                Show the value first, ask the questions later
              </h1>
              <p className={`${typography.subheader.className} mt-4 max-w-2xl mx-auto text-pretty`} style={typography.subheader.style}>
                Tide’s accounting tool asked small-business owners six things before it showed them one. I helped turn that
                around, and sign-up went from 0.95% to 22.2%.
              </p>
            </div>
            <div className="mt-6 h-60 w-full">
              <TidePerformanceChart data={tideData} activationMilestones={activationMilestones} />
            </div>
          </div>
        </section>

        {/* PROBLEM */}
        <section aria-labelledby="problem-heading" className="w-full bg-[#FAF7F0] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5 border-b border-[#3F3A2F]/20 pb-10">
              {FACTS.map((f) => (
                <div key={f.term}>
                  <dt className="text-sm text-[#5f5a4f]">{f.term}</dt>
                  <dd className="mt-1 text-base font-medium leading-snug text-[#130F25]">{f.detail}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-12 sm:mt-16 max-w-3xl">
              <h2 id="problem-heading" className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
                We asked people to do accounting before we helped them with it
              </h2>
              <div className={`${typography.subheader.className} mt-5 space-y-4 text-pretty`} style={typography.subheader.style}>
                <p>
                  Tide’s Admin tab had 40K visits a week, and under 1% of them led to an accounting sign-up. The setup was
                  a third party’s, six steps long, and 93% of the people who started it never finished.
                </p>
                <p>
                  In 40+ interviews I heard the same three questions: am I making money, where is it going, and will I have
                  enough for my bills? 42% of owners had little or no financial literacy when they started out. We met them
                  with a form.
                </p>
              </div>
            </div>

            <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-8">
              <FlowCard
                year="2023"
                title="Questions first"
                steps={FLOW_BEFORE}
                footnote="Six questions before anything useful. 0.95% signed up."
              />
              <FlowCard
                year="After the redesign"
                title="Value first"
                steps={FLOW_AFTER}
                footnote="The details are still needed. Now people know why they’re giving them. 22.2% signed up."
              />
            </div>
          </div>
        </section>

        {/* PROTOTYPE */}
        <section aria-label="Working prototype of the Admin tab, 2023 to 2026" className="w-full overflow-x-clip bg-white py-16 sm:py-24">
          <p className={`${typography.subheader.className} mx-auto mb-10 sm:mb-14 max-w-xl px-4 text-center text-pretty`} style={typography.subheader.style}>
            This is a working prototype. Start with 2023, tap Explore Accounting, then step through the years.
            <ArrowDown className="mx-auto mt-4 h-5 w-5" aria-hidden="true" />
          </p>
          <Suspense fallback={<div className="min-h-[1300px] md:min-h-[812px]" />}>
            <AdminEvolution />
          </Suspense>
        </section>

        {/* DECISIONS */}
        <section aria-labelledby="decisions-heading" className="w-full bg-[#FAF7F0] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="decisions-heading" className={typography.h2.className} style={typography.h2.style}>
              What I did
            </h2>
            <ol className="mt-8 sm:mt-10">
              {DECISIONS.map((d, i) => (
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
          </div>
        </section>

        {/* RESULTS */}
        <section aria-labelledby="results-heading" className="w-full bg-white py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="results-heading" className={typography.h2.className} style={typography.h2.style}>
              What changed
            </h2>
            <dl className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
              {RESULTS.map((r) => (
                <div key={r.label} className="flex flex-col-reverse justify-end rounded-2xl bg-[#EDEAE4] p-6 sm:p-8">
                  <dt className="mt-2 text-base text-[#3F3A2F]">{r.label}</dt>
                  <dd className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-[#130F25]" style={headFont}>
                    {r.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className={`${typography.subheader.className} mt-8 max-w-3xl text-pretty`} style={typography.subheader.style}>
              Across all of Tide’s Admin products, that grew to £20M a year.
            </p>
          </div>
        </section>

        {/* THE FREE TOOLS */}
        <section className="w-full bg-[#FAF7F0] py-16 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={INSIGHTS_SCREENS}
            sectionTitle="Insights: am I making money?"
            sectionDescription={
              <p>
                Profit, spending and cash flow, answered in plain words. Everyone gets the headline number for free. The
                breakdown and the forecast come with a subscription.
              </p>
            }
            sectionCTA={{ label: 'Try the cash flow prototype', href: 'https://tide-mocks.netlify.app/cash-flow', show: true }}
          />
        </section>

        <section className="w-full bg-white py-16 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={TAX_SCREENS}
            sectionTitle="Tax: how much will I owe?"
            sectionDescription={
              <div className="space-y-4">
                <p>
                  Many owners only found out what they owed when HMRC sent the bill, often too late to afford it. So we
                  showed a running estimate, put money aside automatically, and explained filing in plain English.
                </p>
                <p>
                  It brought in 20% of sign-ups and £4M a year, and kept 92% of its customers. 87% said they felt more in
                  control of their taxes.
                </p>
              </div>
            }
          />
        </section>

        {/* TAKEAWAY */}
        <section aria-labelledby="takeaway-heading" className="w-full bg-[#FAF7F0] py-16 sm:py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 id="takeaway-heading" className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
              Regulated products still have to ask. They don’t have to ask first.
            </h2>
            <p className={`${typography.subheader.className} mt-5 text-pretty`} style={typography.subheader.style}>
              Tax, legal and identity questions are part of any finance product. I look for what a person can get before each
              one, and move the question to the moment its answer pays off.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/growth"
                onClick={() => trackEvent('tide_cta_click', { destination: 'growth' })}
                className={buttonStyles.primary}
                style={buttonFontFamily.primary}
              >
                More growth work
              </Link>
              <a
                href={DECK_URL}
                onClick={() => trackOutboundLink(DECK_URL, 'Tide case study deck')}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles.secondary}
                style={buttonFontFamily.secondary}
              >
                See the full deck
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href={EMAIL_URL}
                onClick={() => trackOutboundLink(EMAIL_URL, 'Email')}
                className={buttonStyles.secondary}
                style={buttonFontFamily.secondary}
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                Email me
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer backgroundClass="bg-white" />
    </div>
  );
}

export default Tide;
