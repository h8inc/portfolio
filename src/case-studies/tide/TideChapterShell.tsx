import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Footer } from '../../components/Footer';
import { TideHeroChart } from '../../components/tide/TideHeroChart';
import { typography } from '../../design/typography';
import { buttonFontFamily, buttonStyles } from '../../lib/button-styles';
import { usePageMeta } from '../../lib/use-page-meta';
import { ACQUIRE_RESULTS, StatPanel } from './acquire-parts';
import { TIDE_CHAPTERS } from './chapters';

const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.25 } } as const;

/**
 * Stays on screen while you move between chapters: only the content inside the card and
 * below it changes, so Build, Grow and Acquire behave like tabs.
 */
export default function TideChapterShell() {
  const { pathname } = useLocation();
  const index = Math.max(0, TIDE_CHAPTERS.findIndex((c) => c.href === pathname));
  const chapter = TIDE_CHAPTERS[index];
  const next = TIDE_CHAPTERS[index + 1];
  usePageMeta(`Tide, ${chapter.name}: ${chapter.title} — Nasko Terziev Jr.`, chapter.description);

  return (
    <>
      <main>
        <section className="w-full px-4 sm:px-6 lg:px-8 pt-7 pb-5 sm:pb-10">
          <div className="mx-auto w-full max-w-6xl overflow-hidden bg-[#FAF7F0] rounded-[2.5rem] sm:rounded-[3rem] content-card-shell">
            <nav aria-label="Tide chapters" className="flex items-center justify-center gap-x-5 sm:gap-x-7 bg-white px-4 text-sm sm:text-base">
              <Link to="/tide" className="inline-flex items-center gap-1.5 py-3.5 text-[#3F3A2F] hover:text-[#130F25]">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Tide
              </Link>
              {TIDE_CHAPTERS.map((c) => {
                const active = c.id === chapter.id;
                return (
                  <Link
                    key={c.id}
                    to={c.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-3.5 font-medium transition-colors after:absolute after:inset-x-0 after:bottom-2 after:h-[3px] after:origin-left after:bg-orange-500 after:transition-transform after:duration-300 ${
                      active ? 'text-[#130F25] after:scale-x-100' : 'text-[#3F3A2F] after:scale-x-0 hover:text-[#130F25] hover:after:scale-x-100'
                    }`}
                  >
                    {c.name}
                  </Link>
                );
              })}
            </nav>
            {/* No screens here: the work starts right below the card */}
            <motion.div key={chapter.id} {...FADE}>
              <div className="px-4 pt-5 text-center sm:px-10 sm:pt-9">
                <h1 className={`${typography.h1.className} text-balance max-sm:text-[1.625rem] max-sm:leading-[1.15]`} style={typography.h1.style}>
                  {chapter.title}
                </h1>
                <p className={`${typography.subheader.className} mx-auto mt-2 max-w-2xl text-pretty sm:mt-3`} style={typography.subheader.style}>
                  {chapter.introShort ? (
                    <>
                      <span className="sm:hidden">{chapter.introShort}</span>
                      <span className="max-sm:hidden">{chapter.intro}</span>
                    </>
                  ) : (
                    chapter.intro
                  )}
                </p>
              </div>
              {/* The chart plots Admin revenue and accounting sign-up, so it isn't on Company Formation */}
              {chapter.id === 'acquire' ? <StatPanel results={ACQUIRE_RESULTS} /> : <TideHeroChart lowOnPhones />}
            </motion.div>
          </div>
        </section>

        <motion.div key={chapter.id} {...FADE}>
          <Outlet />
        </motion.div>

        <nav aria-label="Next" className="w-full bg-section-alt py-14 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <p className="text-base text-[#3F3A2F]">{next ? `Next: ${next.name}` : 'That’s the last chapter'}</p>
            <p className={`${typography.h2.className} mt-2 text-balance`} style={typography.h2.style}>
              {next ? next.title : 'See more growth work'}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to={next ? next.href : '/growth'} className={buttonStyles.primary} style={buttonFontFamily.primary}>
                {next ? `Read ${next.name}` : 'Growth work'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/tide" className={buttonStyles.secondary} style={buttonFontFamily.secondary}>
                Back to Tide
              </Link>
            </div>
          </div>
        </nav>
      </main>
      <Footer backgroundClass="bg-white" />
    </>
  );
}
