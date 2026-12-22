import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { SHOW_ACQUIRE } from '../case-studies/tide/chapters';
import { Footer } from '../components/Footer';
import { TideChapterCard } from '../components/TideChapterCard';
import { TopBar } from '../components/TopBar';
import { CaseCard } from '../components/CaseBlocks';
import { HandwrittenTitle } from '../components/HandwrittenTitle';
import { GradientBackground } from '../components/generated/GradientBackground';
import ProfileWidget from '../components/generated/ProfileWidget';
import { ScreenGallery } from '../components/primitives/ScreenGallery';
import { typography } from '../design/typography';
import { trackOutboundLink } from '../lib/analytics';
import { buttonFontFamily, buttonStyles } from '../lib/button-styles';

const EMAIL_URL = 'mailto:hello@atanasterziev.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/atanas-terziev-jr/';

const headFont = { fontFamily: 'Aeonik Extended' } as const;

const TIDE_SCREENS = [
  {
    id: 'accounting-os',
    eyebrow: 'Admin OS',
    title: 'All admin in one place',
    description: 'A system of products designed to help small businesses owners navigate their administrative tasks with ease.',
    imageSrc: encodeURI('/assets/✅ Admin - no tasks comeplete.png'),
    imageAlt: 'Admin services home with task checklist'
  },
  {
    id: 'insights-free',
    eyebrow: 'Financial insights',
    title: 'Free state experience',
    description: 'Answering frequently asked questions like "Am I profitable?" and "Will I have enough money?"',
    imageSrc: encodeURI('/assets/Insights-free state.png'),
    imageAlt: 'Financial insights free state'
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
    id: 'insights',
    eyebrow: 'Understanding patterns',
    title: 'Understand spending patterns',
    description: 'Smart analysis and categorization that surfaces trends and helps members make better financial decisions.',
    imageSrc: encodeURI('/assets/Future-Insights-after-slice-5.png'),
    imageAlt: 'Financial insights and spending analysis'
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
    id: 'transactions',
    eyebrow: 'Transactions',
    title: 'Projected transactions view',
    description: 'Comprehensive view of projected transactions and financial activity.',
    imageSrc: encodeURI('/assets/Transactions/Populated/projected.png'),
    imageAlt: 'Projected transactions view'
  },
  {
    id: 'registered-business',
    eyebrow: 'Tax management',
    title: 'VAT registered and connected',
    description: 'Tax estimates and reminders for upcoming tax deadlines that are updated automatically.',
    imageSrc: encodeURI('/assets/Registered Business - VAT registered - Connected (subscribed).png'),
    imageAlt: 'Registered Business VAT registered connected subscribed'
  }
];

const OTHER_WORK = [
  { href: '/design#trading-widget', name: 'Extended', what: 'A trading widget, designed and coded', role: 'Design + front-end, 2025' },
  { href: '/design#tide-ai', name: 'Tide AI', what: 'Internal AI search, used by about 350 people a day', role: 'PM, designer, front-end, 2025' },
  { href: '/design#calliper', name: 'Calliper', what: 'Business data in plain English, later acquired', role: 'Designer, 2022-2023' },
  { href: '/design#insurify', name: 'Insurify', what: 'A clearer quote flow, with sales up 20%', role: 'Design Lead, 2021' }
];

function MoreLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 text-base sm:text-lg font-semibold text-[#130F25] underline underline-offset-[6px]">
      {children}
      <ArrowRight className="h-5 w-5" aria-hidden="true" />
    </Link>
  );
}

function Home() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  // The headline links and deep links (naskoterziev.com/#tide-feature-gallery, used by the Strike deck) scroll to a section.
  useEffect(() => {
    if (pathname !== '/' || !hash) return;
    const timer = window.setTimeout(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    return () => window.clearTimeout(timer);
    // key: a second click on the same link scrolls there again
  }, [pathname, hash, key]);

  return (
    <GradientBackground>
      <TopBar />
      <main>
        <section className="w-full px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pb-20">
          <ProfileWidget />
        </section>

        {/* DESIGN: from 0 to 1 */}
        <section id="design" aria-labelledby="design-heading" className="w-full scroll-mt-16 bg-white py-16 sm:py-24 overflow-x-clip">
          <div className="mx-auto mb-12 max-w-7xl px-4 sm:px-6 lg:px-8">
            <HandwrittenTitle id="design-heading">Building from 0</HandwrittenTitle>
          </div>
          <div id="tide-feature-gallery" className="scroll-mt-24">
            <ScreenGallery
              items={TIDE_SCREENS}
              sectionEyebrow="Tide · Build"
              sectionTitle="An accounting product, from nothing to £12M a year"
              sectionDescription="Tide is a UK business bank serving 1.5M+ small businesses. I turned a single bookkeeping feature into a full product that tells owners if they’re making money and what tax they’ll owe."
              sectionCTA={{ label: 'See how I built it', href: '/tide/build', show: true }}
            />
          </div>
          <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap gap-x-8 gap-y-4">
            <MoreLink to="/tide">The whole Tide story</MoreLink>
            <MoreLink to="/design">All design work</MoreLink>
          </div>
        </section>

        {/* GROWTH */}
        <section id="growth" aria-labelledby="growth-heading" className="w-full scroll-mt-16 bg-[#FAF7F0] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <HandwrittenTitle id="growth-heading">Make it grow</HandwrittenTitle>
            <div className={`mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 ${SHOW_ACQUIRE ? '' : 'lg:grid-cols-3'} lg:gap-6`}>
              <TideChapterCard id="grow" />
              {SHOW_ACQUIRE && <TideChapterCard id="acquire" />}
              <CaseCard
                href="/growth#strike"
                label="Strike · Pitch and prototype"
                title="Know your customer, or kill your customer?"
                summary="Show people the product first, and ask for ID when money moves. With a working prototype."
                stat="8 of 19"
                statLabel="European apps already show prices before the ID check"
                image="/assets/strike-guest-home.webp"
              />
              <CaseCard
                href="/growth#hotjar-onboarding"
                label="Hotjar"
                title="An onboarding that fits the buyer"
                summary="Pricing page tests, then a personalised onboarding for product teams."
                stat="7.1% → 21%"
                statLabel="of target customers booked a sales call"
                image="/assets/hotjar-cover.gif"
              />
            </div>
            <div className="mt-10">
              <MoreLink to="/growth">All growth work</MoreLink>
            </div>
          </div>
        </section>

        {/* MY OWN PROJECTS */}
        <section id="own" aria-labelledby="own-heading" className="w-full scroll-mt-16 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <HandwrittenTitle id="own-heading">My own projects</HandwrittenTitle>
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              <CaseCard
                href="/design#opaa"
                label="Opaa"
                title="Order and pay at the table"
                summary="Scan a QR code, order, pay and leave, without waiting for a waiter. I designed it and wrote the code."
                stat="2 weeks"
                statLabel="from idea to working prototype"
                image="/assets/opaa-card.webp"
                cover
              />
              <CaseCard
                href="/brestnik"
                label="Brestnik · Real estate development"
                title="From farmland to homes"
                summary="I bought the land and I’m developing it: rezoning, constraints, site layouts, then floor plans."
                stat="1,800 m²"
                statLabel="of land near Plovdiv, Bulgaria"
                image="/assets/brestnik/view-meadow.webp"
                cover
              />
              <CaseCard
                href="https://naskoterziev.com/portfolio-health/"
                label="Concept"
                title="Is my portfolio healthy?"
                summary="One score for a whole investment portfolio, with suggestions on what to fix. A working prototype."
                stat="76%"
                statLabel="health score for the example portfolio"
                image="/assets/portfolio-health.webp"
              />
            </div>
          </div>
        </section>

        {/* OTHER WORK */}
        <section aria-labelledby="other-heading" className="w-full bg-[#FAF7F0] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="other-heading" className={typography.h2.className} style={typography.h2.style}>
              Other work
            </h2>
            <ul className="mt-8 border-b border-[#3F3A2F]/20">
              {OTHER_WORK.map((w) => (
                <li key={w.href} className="border-t border-[#3F3A2F]/20">
                  <Link to={w.href} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 md:grid-cols-[12rem_1fr_16rem_auto]">
                    <span className="text-lg font-bold text-[#130F25] group-hover:underline underline-offset-4" style={headFont}>
                      {w.name}
                    </span>
                    <span className="col-start-1 text-base text-[#3F3A2F] md:col-start-auto">{w.what}</span>
                    <span className="col-start-1 text-sm text-[#5f5a4f] md:col-start-auto">{w.role}</span>
                    <ArrowRight className="col-start-2 row-start-1 h-5 w-5 text-[#130F25] transition-transform group-hover:translate-x-1 md:col-start-auto md:row-start-auto" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CONTACT */}
        <section aria-labelledby="contact-heading" className="w-full bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 id="contact-heading" className={typography.h2.className} style={typography.h2.style}>
              Want to talk?
            </h2>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a href={EMAIL_URL} onClick={() => trackOutboundLink(EMAIL_URL, 'Email')} className={buttonStyles.primary} style={buttonFontFamily.primary}>
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email me
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackOutboundLink(LINKEDIN_URL, 'LinkedIn')} className={buttonStyles.secondary} style={buttonFontFamily.secondary}>
                LinkedIn
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer backgroundClass="bg-white" />
    </GradientBackground>
  );
}

export default Home;
