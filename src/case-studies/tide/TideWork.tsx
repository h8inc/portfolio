import { lazy, Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CaseSection } from '../../components/CaseBlocks';
import { StatTiles } from '../../components/StatTiles';
import { ScreenGallery } from '../../components/primitives/ScreenGallery';
import { typography } from '../../design/typography';
import { buttonFontFamily, buttonStyles } from '../../lib/button-styles';
import { ACQUIRE_RESULTS, StatPanel, StrategySteps } from './acquire-parts';
import { FREEMIUM_SCREENS, INSIGHTS_SCREENS, TAX_SCREENS } from './screens';

const AdminEvolution = lazy(() => import('../tide-admin/AdminEvolution'));

/*
 * The Tide work itself, shown both in the chapter and on the lens page (/design, /growth).
 * With `lens` the first gallery also introduces the case, because there is no chapter hero above it.
 */

export function TideBuildWork({ lens = false }: { lens?: boolean }) {
  return (
    <>
      <section id="screens" className="w-full scroll-mt-16 bg-white pt-12 sm:pt-16 pb-14 sm:pb-20 overflow-x-clip">
        <ScreenGallery
          items={INSIGHTS_SCREENS}
          mobileScreensFirst
          sectionEyebrow={lens ? 'Tide · Staff Designer, 2023–2026' : undefined}
          sectionTitle={lens ? 'An accounting product, from nothing to £12M a year' : '“Am I making money?”'}
          sectionDescription={
            lens ? (
              <p>
                It started as one bookkeeping feature. I turned it into a product that tells small business owners if
                they’re making money, and what tax they’ll owe.
              </p>
            ) : (
              <p>
                That was the first of three questions owners kept asking. Where is my money going, and will I have enough
                for my bills? No competitor answered them fully, so they became the brief.
              </p>
            )
          }
          sectionStats={
            lens ? (
              <StatTiles
                stats={[
                  { value: '£0 → £12M', label: 'accounting revenue a year' },
                  { value: '14% → 8%', label: 'churn, helped by insights' }
                ]}
              />
            ) : undefined
          }
          sectionCTA={
            lens
              ? { label: 'See how I built it', href: '/tide/build', show: true }
              : { label: 'Try the cash flow prototype', href: 'https://tide-mocks.netlify.app/cash-flow', show: true }
          }
        />
      </section>
      <section className="w-full bg-[#FAF7F0] py-14 sm:py-20 overflow-x-clip">
        <ScreenGallery
          items={TAX_SCREENS}
          mobileScreensFirst
          sectionTitle="“How much tax will I owe?”"
          sectionDescription={
            <p>
              Many owners only found out when the bill came, often too late to afford it. We showed a running estimate, put
              the money aside automatically, and explained filing in plain English.
            </p>
          }
          sectionStats={
            <StatTiles
              stats={[
                { value: '£4M', label: 'a year from tax, and 20% of sign-ups' },
                { value: '92%', label: 'of tax customers stayed' },
                { value: '87%', label: 'felt more in control of their taxes' }
              ]}
            />
          }
        />
      </section>
    </>
  );
}

export function TideGrowWork({ lens = false }: { lens?: boolean }) {
  return (
    <>
      <section id="screens" className="w-full scroll-mt-16 bg-white pt-12 sm:pt-16 pb-14 sm:pb-20 overflow-x-clip">
        <ScreenGallery
          items={FREEMIUM_SCREENS}
          mobileScreensFirst
          sectionEyebrow={lens ? 'Tide · Freemium' : undefined}
          sectionTitle={lens ? 'Sign-up from 0.95% to 22.2%' : 'What people now get for free'}
          sectionDescription={
            <p>
              We used to ask six questions before showing anything useful. Now every member sees a real number about their
              business first, and pays for the detail.
            </p>
          }
          sectionStats={
            <StatTiles
              stats={[
                { value: '10%', label: 'of free accounting users became paying customers' },
                { value: '£18–20M', label: 'a year from the whole Admin tab when I left' }
              ]}
            />
          }
          sectionCTA={lens ? { label: 'See how it grew', href: '/tide/grow', show: true } : undefined}
        />
      </section>
      <section aria-label="Working prototype of the Admin tab, 2023 to 2026" className="w-full overflow-x-clip bg-[#FAF7F0] py-14 sm:py-20">
        <p className={`${typography.subheader.className} mx-auto mb-8 sm:mb-12 max-w-xl px-4 text-center text-pretty`} style={typography.subheader.style}>
          Try it yourself. Start with 2023, tap Explore Accounting, then step through the years.
        </p>
        <Suspense fallback={<div className="min-h-[1300px] md:min-h-[812px]" />}>
          <AdminEvolution />
        </Suspense>
      </section>
    </>
  );
}

/** Company Formation on /growth. There are no screens for it yet, so results lead. */
export function TideAcquireWork() {
  return (
    <CaseSection
      id="tide-formation"
      title="Company Formation: 76% more companies a month"
      background="bg-white"
      intro={
        <p>
          Tide’s biggest source of new customers. I made the journey shorter and mobile first, let founders stop and come
          back, and gave rejected companies a second try.
        </p>
      }
    >
      <div className="-mx-6 sm:-mx-8 md:-mr-8 md:ml-0">
        <StatPanel results={ACQUIRE_RESULTS} />
      </div>
      <StrategySteps />
      <Link to="/tide/acquire" className={`${buttonStyles.primary} mt-10`} style={buttonFontFamily.primary}>
        See the full story
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </CaseSection>
  );
}
