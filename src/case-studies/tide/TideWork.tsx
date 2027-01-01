import { lazy, Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CaseSection } from '../../components/CaseBlocks';
import { StatTiles } from '../../components/StatTiles';
import { ScreenGallery } from '../../components/primitives/ScreenGallery';
import { typography } from '../../design/typography';
import { buttonFontFamily, buttonStyles } from '../../lib/button-styles';
import { ACQUIRE_RESULTS, StatPanel, StrategySteps } from './acquire-parts';
import { OwnerQuestions } from './OwnerQuestions';
import { ALSO_SHIPPED_SCREENS, FREEMIUM_SCREENS } from './screens';

const AdminEvolution = lazy(() => import('../tide-admin/AdminEvolution'));

/*
 * The Tide work itself, shown both in the chapter and on the lens page (/design, /growth).
 * With `lens` it also introduces the case, because there is no chapter hero above it.
 */

export function TideBuildWork({ lens = false }: { lens?: boolean }) {
  return (
    <section id="screens" className={`w-full scroll-mt-16 bg-white ${lens ? 'pt-10' : 'pt-5'} sm:pt-14 pb-14 sm:pb-20 overflow-x-clip`}>
      {lens && (
        <div className="mx-auto mb-9 grid max-w-6xl gap-x-12 gap-y-6 px-4 sm:mb-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end lg:px-8">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#5f5a4f]" style={{ fontFamily: 'Aeonik Extended' }}>
              Tide · Staff Designer, 2023–2026
            </p>
            <h2 className={`${typography.h2.className} max-w-2xl text-balance`} style={typography.h2.style}>
              An accounting product, from nothing to £12M&nbsp;a&nbsp;year
            </h2>
            <p className={`${typography.subheader.className} mt-4 max-w-2xl text-pretty`} style={typography.subheader.style}>
              It started as one bookkeeping feature. After 50+ interviews, five questions became the brief.
            </p>
          </div>
          <Link to="/tide/build" className={`${buttonStyles.primary} justify-self-start`} style={buttonFontFamily.primary}>
            See how I built it
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
      <OwnerQuestions heading={lens ? 'h3' : 'h2'} />
    </section>
  );
}

/** The screens that shipped and aren't next to a question, at the end of the Build chapter. */
export function TideAlsoShipped() {
  return (
    <section className="w-full bg-white py-14 sm:py-20 overflow-x-clip">
      <ScreenGallery
        items={ALSO_SHIPPED_SCREENS}
        mobileScreensFirst
        sectionTitle="What else shipped"
        sectionDescription={<p>Clean books, projected payments, and tax you can save for and file.</p>}
      />
    </section>
  );
}

const FREEMIUM_STATS = [
  { value: '10%', label: 'of free accounting users became paying customers' },
  { value: '£18–20M', label: 'a year from the whole Admin tab when I left' }
];

/** The working prototype is the case. On /growth it follows the same layout as the other cases: text left, work right. */
export function TideGrowWork({ lens = false }: { lens?: boolean }) {
  return (
    <section
      id="screens"
      aria-label="Working prototype of Tide’s Admin tab, 2023 to 2026"
      className="w-full scroll-mt-16 overflow-x-clip bg-white pt-10 pb-20 sm:pt-14 sm:pb-24"
    >
      <Suspense fallback={<div className="min-h-[1300px] md:min-h-[812px]" />}>
        {lens ? (
          <AdminEvolution
            today
            eyebrow="Tide · Activation + Monetisation"
            title="Sign-up from 0.95% to 22.2%"
            role="Staff Designer, 2023–2026"
            stats={
              <dl className="grid grid-cols-2 gap-2">
                {FREEMIUM_STATS.map((f) => (
                  <div key={f.value} className="flex flex-col-reverse justify-end rounded-xl bg-[#EDEAE4] px-3 py-3 sm:px-4">
                    <dt className="mt-1 text-sm leading-snug text-[#3F3A2F]">{f.label}</dt>
                    <dd className="text-base font-bold leading-tight text-[#130F25] sm:text-xl" style={{ fontFamily: 'Aeonik Extended' }}>
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            }
            intro="We used to ask questions first. Now people see something useful first. Use the phone to try each version."
            footer={
              <Link to="/tide/grow" className="inline-flex items-center gap-2 text-base font-semibold text-[#130F25] underline underline-offset-[6px]">
                The decisions behind it
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            }
          />
        ) : (
          <AdminEvolution today />
        )}
      </Suspense>
    </section>
  );
}

/** Free and paid screens side by side, further down the Grow chapter. */
export function TideFreeScreens() {
  return (
    <section className="w-full bg-white py-14 sm:py-20 overflow-x-clip">
      <ScreenGallery
        items={FREEMIUM_SCREENS}
        mobileScreensFirst
        sectionTitle="What people now get for free"
        sectionDescription={<p>Every member sees a real number about their business first, and pays for the detail.</p>}
        sectionStats={<StatTiles stats={FREEMIUM_STATS} />}
      />
    </section>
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
