import { typography } from '../../design/typography';
import { buttonFontFamily, buttonStyles } from '../../lib/button-styles';
import { trackEvent } from '../../lib/analytics';
import { useFitScale } from '../../lib/use-fit-scale';

const DECK_URL = '/strike/';
/** `clean` hides the prototype's own toolbar and event log */
const PROTOTYPE_URL = '/strike/proto/index.html?clean=1';

/* Every figure comes from the deck at /strike/ */
const STATS = [
  { value: '8 of 19', label: 'European apps show prices before the ID check. Strike doesn’t.' },
  { value: '+$350k', label: 'a year in first-year fees if funding doubles, by my estimate' }
];

const STORY = [
  {
    label: 'Problem',
    text: 'Strike has a strong brand and low fees, but new users in Europe hit an ID check before they see a single price. Then they have to copy an IBAN to add money.'
  },
  {
    label: 'Acquisition',
    text: 'Let people look around first, and ask for ID when money moves. I designed it as a web test, which takes about two weeks to build and leaves the app alone.'
  },
  {
    label: 'Activation',
    text: 'Add Apple Pay and pay by bank for the first deposit, then one approval that buys €20 of bitcoin every Monday.'
  }
];

function StrikePhone() {
  const scale = useFitScale();
  return (
    <div style={{ width: 375 * scale, height: 812 * scale }}>
      <div
        className="flex h-[812px] w-[375px] flex-col overflow-hidden rounded-[54px] border-[10px] border-[#130F25] bg-black shadow-2xl"
        style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}
      >
        <div className="flex h-11 shrink-0 items-center px-8 pt-1 text-[15px] font-semibold text-white" aria-hidden="true">
          9:41
        </div>
        <iframe src={PROTOTYPE_URL} title="Prototype of a new first visit to Strike" loading="lazy" className="w-full flex-1 border-0 bg-black" />
      </div>
    </div>
  );
}

/** Strike on /growth: same layout as the other cases, with the working prototype on the right. */
export function StrikeWork() {
  const heading = (
    <>
      <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#5f5a4f]" style={{ fontFamily: 'Aeonik Extended' }}>
        Strike · Acquisition + Activation
      </p>
      <h2 className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
        Know your customer, or kill your customer?
      </h2>
      <p className="mt-4 text-xs leading-relaxed text-[#3F3A2F]" style={{ fontFamily: 'Aeonik Mono' }}>
        Self-initiated pitch, 2026
      </p>
    </>
  );

  return (
    <section id="strike" aria-label="Strike: a pitch for a better first visit" className="w-full scroll-mt-16 overflow-x-clip bg-section-alt py-20 sm:py-24">
      <div
        className="flex w-full max-w-[1280px] flex-col items-center gap-8 px-4 sm:px-6 md:flex-row md:items-start md:gap-12 lg:gap-16 lg:px-8"
        style={{ marginLeft: 'max(0px, calc((100vw - 1280px) / 2))' }}
      >
        <div className="w-full md:hidden">{heading}</div>
        <div className="md:order-2 md:flex md:flex-1 md:justify-center">
          <StrikePhone />
        </div>

        <div className="w-full md:w-[min(512px,40vw)] md:shrink-0">
          <div className="hidden md:block">{heading}</div>
          <dl className="grid grid-cols-2 gap-2 md:mt-5">
            {STATS.map((s) => (
              <div key={s.value} className="flex flex-col-reverse justify-end rounded-xl bg-[#EDEAE4] px-3 py-3 sm:px-4">
                <dt className="mt-1 text-sm leading-snug text-[#3F3A2F]">{s.label}</dt>
                <dd className="text-base font-bold leading-tight text-[#130F25] sm:text-xl" style={{ fontFamily: 'Aeonik Extended' }}>
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 rounded-xl bg-[#EDEAE4] px-4 py-3 text-sm leading-relaxed text-[#3F3A2F]">
            <span className="font-bold text-[#130F25]">Try it: </span>
            Tap Get started, then Add money. My prototype, not Strike’s live app.
          </p>
          <div className={`${typography.subheader.className} mt-6 space-y-4`} style={typography.subheader.style}>
            {STORY.map((s) => (
              <p key={s.label}>
                <strong className="font-semibold text-[#130F25]">{s.label}:</strong> {s.text}
              </p>
            ))}
          </div>
          <a
            href={DECK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('case_card_click', { destination: DECK_URL })}
            className={`${buttonStyles.primary} mt-10`}
            style={buttonFontFamily.primary}
          >
            Read the pitch
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
