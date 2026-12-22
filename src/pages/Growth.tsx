import { Link } from 'react-router-dom';
import { Linkedin, Mail } from 'lucide-react';
import { typography } from '../design/typography';
import { buttonFontFamily, buttonStyles } from '../lib/button-styles';
import { trackEvent, trackOutboundLink } from '../lib/analytics';
import { useHashScroll } from '../lib/use-hash-scroll';
import { usePageMeta } from '../lib/use-page-meta';
import { Footer } from '../components/Footer';
import { LensHero } from '../components/LensHero';
import { SHOW_ACQUIRE } from '../case-studies/tide/chapters';
import { TideAcquireWork, TideGrowWork } from '../case-studies/tide/TideWork';
import { StrikeWork } from '../case-studies/strike/StrikeWork';
import { PortfolioSection } from '../components/PortfolioSection';
import { ScreenGallery } from '../components/primitives/ScreenGallery';

const PAGE_TITLE = 'Growth design results — Nasko Terziev';
const PAGE_DESCRIPTION =
  'Growth and monetisation design results: £18–20M ARR from Tide’s Admin tab, accounting sign-ups 0.95% → 22.2%, and 3x more sales calls at Hotjar.';

const EMAIL_URL = 'mailto:hello@atanasterziev.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/atanas-terziev-jr/';
const HOTJAR_CASE_STUDY_URL =
  'https://www.figma.com/deck/aimHvh0b9PwMqSX9rhJ02U/Hotjar---onboarding-case-study?node-id=1-6122&viewport=-131%2C-117%2C0.61&t=kBoKTW2atWn6vELS-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1';

const eyebrowClass = 'text-xs uppercase tracking-[0.35em] text-[#5f5a4f] mb-4';
const eyebrowStyle = { fontFamily: 'Aeonik Extended' } as const;

type Stat = { value: string; label: string };

type GalleryScreen = {
  id: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  noBorder?: boolean;
};

type CaseStudy = {
  id: string;
  company: string;
  title: string;
  stage: string;
  /** Role / team scope */
  team?: string;
  problem: string;
  /** One paragraph, or labelled paragraphs when the work spans funnel stages */
  solution: string | { label: string; text: string }[];
  results: Stat[];
  screens?: GalleryScreen[];
  /** Single wide desktop screenshot instead of a phone-screen gallery */
  wideScreen?: boolean;
  cta?: { label: string; href: string };
};

const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'hotjar-onboarding',
    company: 'Hotjar',
    title: 'Pricing page + personalised onboarding',
    stage: 'Acquisition + Activation',
    team: 'Freelance growth designer, 2022',
    problem:
      '51K sign-ups at 0.97% to paid; the onboarding forced an SDK install before showing value, but the ICP buyer (PM/designer) wasn’t the person who installs it.',
    solution: [
      {
        label: 'Acquisition',
        text: 'I ran experiments with the pricing page, which accounted for 20% of sign-ups.'
      },
      {
        label: 'Activation',
        text: 'After 20 interviews, a 500+ customer survey and funnel analysis, I tested and removed friction points in sign-up and onboarding that weren’t relevant to all personas, including an experiment removing the SDK step for products that don’t need it. Then I designed a personalised onboarding flow for our target customers, product teams in small and medium tech companies, with a white-glove sales booking for ICPs in the Get Started guide, and shipped a reusable onboarding component library.'
      }
    ],
    results: [
      { value: '7.1% → 21%', label: 'of ICPs speaking with sales (3x qualified pipeline)' },
      { value: '+10%', label: 'activation across the user base' }
    ],
    screens: [
      {
        id: 'hotjar',
        imageSrc: encodeURI('/assets/hotjar-cover.gif'),
        imageAlt: 'Hotjar pricing page redesign',
        noBorder: true
      }
    ],
    wideScreen: true,
    cta: { label: 'Case Study', href: HOTJAR_CASE_STUDY_URL }
  }
];

const HOW_I_WORK = [
  {
    title: 'Diagnose with data before designing',
    body: 'Revenue is the target, so I look across the whole funnel for the metric that moves it. At Tide: 71 days longer retention for users who downloaded statements in their first 14 days; 2.3x weekly return for insight users. Used to win buy-in for in-house infrastructure.'
  },
  {
    title: 'Ship in steps and measure each one',
    body: 'At Tide, every freemium release had its own sign-up rate and revenue figure, so we knew what each one added.'
  },
  {
    title: 'Build close to the code',
    body: 'Action surfaces shipped in 2 weeks with 1 engineer, then adopted by other teams.'
  }
];

function ResultMetric({ value, label }: Stat) {
  return (
    <div className="bg-[#EDEAE4] rounded-xl px-3 sm:px-4 py-3">
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block text-base sm:text-xl whitespace-nowrap font-bold text-[#130F25] leading-tight" style={{ fontFamily: 'Aeonik Extended' }}>
          {value}
        </span>
        <span className="block text-sm text-[#3F3A2F] mt-1 leading-snug" aria-hidden="true">
          {label}
        </span>
      </dd>
    </div>
  );
}

/** Left-column content: numbers first, then problem and solution in the /tide "Problem / Solution" voice. */
function CaseDescription({ study, showResults = true }: { study: CaseStudy; showResults?: boolean }) {
  return (
    <div>
      {study.team && (
        <p className="text-xs text-[#3F3A2F] mb-5 leading-relaxed" style={{ fontFamily: 'Aeonik Mono' }}>
          {study.team}
        </p>
      )}
      {showResults && (
        <dl className="grid grid-cols-2 gap-2 mb-6">
          {study.results.map((r) => (
            <ResultMetric key={r.value + r.label} {...r} />
          ))}
        </dl>
      )}
      <p className="mb-4">
        <strong className="font-semibold text-[#130F25]">Problem:</strong> {study.problem}
      </p>
      {typeof study.solution === 'string' ? (
        <p>
          <strong className="font-semibold text-[#130F25]">Solution:</strong> {study.solution}
        </p>
      ) : (
        study.solution.map((part, i) => (
          <p key={part.label} className={i > 0 ? 'mt-4' : undefined}>
            <strong className="font-semibold text-[#130F25]">{part.label}:</strong> {part.text}
          </p>
        ))
      )}
    </div>
  );
}

function CaseSection({ study, background }: { study: CaseStudy; background: 'bg-white' | 'bg-section-alt' }) {
  const eyebrow = `${study.company} · ${study.stage}`;

  if (study.screens?.length) {
    return (
      <section id={study.id} className={`w-full scroll-mt-16 ${background} py-20 sm:py-24 overflow-x-clip`}>
        <ScreenGallery
          items={study.screens}
          sectionEyebrow={eyebrow}
          sectionTitle={study.title}
          sectionDescription={<CaseDescription study={study} />}
          sectionCTA={study.cta ? { ...study.cta, show: true } : undefined}
          singleItemWider={study.wideScreen}
          hideItemText={study.wideScreen}
          mockContainerBackground={background}
        />
      </section>
    );
  }

  // No screenshots in the repo yet: numbers take the right-hand column instead
  return (
    <section className={`w-full ${background} py-20 sm:py-24 overflow-x-clip`}>
      <PortfolioSection
        eyebrow={eyebrow}
        title={study.title}
        description={<CaseDescription study={study} showResults={false} />}
        cta={study.cta ? { ...study.cta, show: true } : undefined}
      >
        <dl className="grid grid-cols-1 gap-3 sm:gap-4 max-w-md">
          {study.results.map((r) => (
            <div key={r.value + r.label} className="bg-[#EDEAE4] rounded-xl sm:rounded-2xl p-5 sm:p-6">
              <dt className="sr-only">{r.label}</dt>
              <dd>
                <span className="block text-2xl sm:text-3xl font-bold text-[#130F25] leading-tight" style={{ fontFamily: 'Aeonik Extended' }}>
                  {r.value}
                </span>
                <span className="block text-sm text-[#3F3A2F] mt-2 leading-snug" aria-hidden="true">
                  {r.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </PortfolioSection>
    </section>
  );
}

function Growth() {
  // NOTE: GradientBackground is rendered at App level to avoid transform issues during slide animation
  useHashScroll();
  usePageMeta(PAGE_TITLE, PAGE_DESCRIPTION);

  return (
    <>
      <main>
        <LensHero rising title="Up and to the right" intro="I help businesses make more money." />
        <TideGrowWork lens />
        {SHOW_ACQUIRE && <TideAcquireWork />}

        {/* CASE STUDIES */}
        <StrikeWork />
        <CaseSection study={CASE_STUDIES[0]} background="bg-white" />

        {/* HOW I WORK */}
        <section aria-labelledby="how-heading" className="w-full bg-section-alt py-16 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className={eyebrowClass} style={eyebrowStyle}>
              Approach
            </p>
            <h2 id="how-heading" className={`${typography.h2.className} mb-10 sm:mb-12`} style={typography.h2.style}>
              How I work
            </h2>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {HOW_I_WORK.map((item, i) => (
                <li key={item.title} className="bg-white rounded-2xl p-6 sm:p-8">
                  <p className="text-sm text-[#5f5a4f] mb-3" style={{ fontFamily: 'Aeonik Mono' }} aria-hidden="true">
                    0{i + 1}
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold text-[#130F25] mb-3 leading-tight" style={{ fontFamily: 'Aeonik Extended' }}>
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#3F3A2F] leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section aria-labelledby="cta-heading" className="w-full bg-white py-16 sm:py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 id="cta-heading" className={`${typography.h2.className} mb-4`} style={typography.h2.style}>
              Hiring for growth or monetisation design?
            </h2>
            <p className={`${typography.subheader.className} mb-8`} style={typography.subheader.style}>
              See the whole Tide story or get in touch.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/tide"
                onClick={() => trackEvent('growth_cta_click', { destination: 'tide' })}
                className={buttonStyles.primary}
                style={buttonFontFamily.primary}
              >
                Tide case study
              </Link>
              <a
                href={EMAIL_URL}
                onClick={() => trackOutboundLink(EMAIL_URL, 'Email')}
                className={buttonStyles.primary}
                style={buttonFontFamily.primary}
              >
                <Mail className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                Email me
              </a>
              <a
                href={LINKEDIN_URL}
                onClick={() => trackOutboundLink(LINKEDIN_URL, 'LinkedIn')}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles.primary}
                style={buttonFontFamily.primary}
              >
                <Linkedin className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                LinkedIn
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Growth;
