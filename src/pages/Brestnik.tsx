import type { ReactNode } from 'react';
import { Mail } from 'lucide-react';
import { Footer } from '../components/Footer';
import { LensHero } from '../components/LensHero';
import { typography } from '../design/typography';
import { buttonFontFamily, buttonStyles } from '../lib/button-styles';
import { trackOutboundLink } from '../lib/analytics';
import { usePageMeta } from '../lib/use-page-meta';

const headFont = { fontFamily: 'Aeonik Extended' } as const;
const IMG = '/assets/brestnik';
const INVEST_URL = 'mailto:hello@atanasterziev.com?subject=Investing%20in%20Brestnik';
const frame = 'overflow-hidden rounded-[1.75rem] border-[3px] border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]';

/** One step of the study: a line or two of text, then the drawing. */
function Step({ n, title, text, wide = false, tone, children }: {
  n: number;
  title: string;
  text: string;
  /** Drawing under the text at full width, for detailed drawings */
  wide?: boolean;
  tone: 'bg-white' | 'bg-[#FAF7F0]';
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`step-${n}`} className={`w-full ${tone} py-12 sm:py-16`}>
      <div className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${wide ? '' : 'grid items-center gap-x-12 gap-y-7 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'}`}>
        <div className={wide ? 'mb-8 max-w-2xl' : ''}>
          <h2 id={`step-${n}`} className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
            <span className="mr-3 text-[#C2410C]" style={{ fontFamily: 'inherit' }}>
              {n}
            </span>
            {title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">{text}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

/** A detailed plan: full width, and scrolls sideways where the screen is too small to read it. */
function Drawing({ img, width, height, alt, minWidth = 'min-w-[760px]' }: { img: string; width: number; height: number; alt: string; minWidth?: string }) {
  return (
    <div className={frame}>
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Plan, scrolls sideways on a small screen">
        <img src={`${IMG}/${img}`} width={width} height={height} loading="lazy" alt={alt} className={`h-auto w-full p-4 sm:p-6 ${minWidth}`} />
      </div>
    </div>
  );
}

const OPTIONS = [
  { homes: '13 homes', img: 'option-13.svg', kind: '4 small blocks and a house', green: '40.1%', parking: '16', note: 'Most homes, but green space only just passes.' },
  { homes: '7 houses', img: 'option-7.svg', kind: '7.2 m wide', green: '45.7%', parking: '10', note: 'One more house, but each is narrower.' },
  { homes: '6 houses', img: 'option-6.svg', kind: '8.4 m wide', green: '51.2%', parking: '10', note: 'Fewer to sell, with wider rooms and more garden.' }
];

const VIEWS = [
  { img: 'door.webp', alt: 'Front doors along the lane, with timber cladding and hedges', label: 'Front door' },
  { img: 'garden.webp', alt: 'Back of the house seen from its garden', label: 'Garden' },
  { img: 'roof.webp', alt: 'Roof terrace under a pergola, facing the mountains', label: 'Roof terrace' }
];

const STAGES = [
  { name: 'Land', state: 'Bought' },
  { name: 'Rezoning', state: 'In progress' },
  { name: 'Layout', state: 'Latest version: 11 homes' },
  { name: 'Build', state: 'Next' }
];

export default function Brestnik() {
  usePageMeta(
    'Brestnik: from farmland to homes — Nasko Terziev',
    'I bought farmland near Plovdiv, Bulgaria, and I’m developing it into homes: rezoning, constraints, site layouts and floor plans.'
  );
  return (
    <>
      <main>
        <LensHero title="From farmland to homes" intro="I bought the land and I’m the developer. This is the study: what can be built here, and what should be?" />

        <div className="w-full bg-white pt-8 sm:pt-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className={frame}>
              <iframe
                src="/brestnik-tour/?embed"
                title="360° walk around the designs"
                allow="fullscreen"
                className="block h-[70vh] max-h-[640px] min-h-[500px] w-full border-0 bg-[#111]"
              />
            </div>
          </div>
        </div>

        <Step n={1} title="An empty plot" text="1,800 m² of farmland near Plovdiv. Nobody can build on farmland, so I’m taking it through rezoning." tone="bg-white">
          <img src={`${IMG}/plot.svg`} width={886} height={390} loading="lazy" alt="The empty plot, 62.7 by 28.7 metres, next to a road" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={2} title="What the rules leave" text="Take away the strip for the road, the distances to the neighbours and a lane to drive in on. What’s left is where homes can go. At least 40% of the plot also has to stay green." tone="bg-[#FAF7F0]">
          <img src={`${IMG}/limits.svg`} width={886} height={390} loading="lazy" alt="The same plot with the road strip, boundary distances and lane marked, leaving one area to build in" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={3} title="Where the sun falls" text="A long row can shade its own gardens. So the gardens face away from the lane, and in the model each one gets at least 6 hours of direct sun on the shortest day of the year." tone="bg-white">
          <img src={`${IMG}/sun.svg`} width={860} height={716} loading="lazy" alt="Shadows of the row at 9:00 and 13:00 in December, March and June" className={`h-auto w-full p-3 sm:p-5 ${frame}`} />
        </Step>

        <Step n={4} title="Same plot, three answers" text="More homes means more to sell, but also more cars and less garden. These are the first three layouts I compared." wide tone="bg-[#FAF7F0]">
          <ul className="grid gap-5 md:grid-cols-3 lg:gap-6">
            {OPTIONS.map((o) => (
              <li key={o.homes} className={`flex flex-col ${frame}`}>
                <img src={`${IMG}/${o.img}`} width={886} height={390} loading="lazy" alt={`Site plan with ${o.homes}`} className="h-auto w-full border-b-[3px] border-black" />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="text-xl font-bold text-[#130F25]" style={headFont}>
                    {o.homes}
                  </h3>
                  <p className="text-sm text-[#5f5a4f]">{o.kind}</p>
                  <p className="mt-3 text-base leading-relaxed text-[#3F3A2F]">{o.note}</p>
                  <dl className="mt-auto flex gap-8 pt-5">
                    <div className="flex flex-col-reverse">
                      <dt className="text-sm text-[#3F3A2F]">green</dt>
                      <dd className="text-lg font-bold text-[#130F25]" style={headFont}>{o.green}</dd>
                    </div>
                    <div className="flex flex-col-reverse">
                      <dt className="text-sm text-[#3F3A2F]">parking places</dt>
                      <dd className="text-lg font-bold text-[#130F25]" style={headFont}>{o.parking}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        </Step>

        <Step n={5} title="Down to the rooms" text="A layout only works if the homes do. This is the 8.4 m house: living space opens to the garden, three bedrooms upstairs, and a terrace on the roof." wide tone="bg-white">
          <Drawing img="floor-plans.svg" width={1150} height={672} alt="Floor plans of the ground floor, upper floor and roof terrace, with room names and sizes" minWidth="min-w-[860px]" />
          <ul className="mt-6 grid gap-5 sm:grid-cols-3 lg:gap-6">
            {VIEWS.map((v) => (
              <li key={v.img}>
                <img src={`${IMG}/${v.img}`} width={1600} height={900} loading="lazy" alt={v.alt} className={`h-auto w-full ${frame}`} />
                <p className="mt-3 text-sm text-[#5f5a4f]">{v.label}</p>
              </li>
            ))}
          </ul>
        </Step>

        <Step n={6} title="Own door, own garden" text="Then I turned the row into two blocks of apartments. Each one has its own front door and stairs, and at least 50 m² outside: a garden, or the whole roof on the top floor." wide tone="bg-[#FAF7F0]">
          <Drawing img="blocks-12.svg" width={1522} height={704} alt="Site plan with two blocks of 6 apartments and 8 private gardens of 50 to 69 square metres" />
          <div className="mt-6">
            <Drawing img="apartment-plans.svg" width={1790} height={714} alt="Floor plans of the three apartments in a section and the roof terrace, with room names and sizes" minWidth="min-w-[1240px]" />
          </div>
        </Step>

        <Step n={7} title="The latest version" text="With 12 apartments, cars had to reverse out of the lane. Making room to turn costs parking, and every home needs a parking place, so now there are 11 homes. The front block stays. The back one becomes 2 homes with big gardens and 3 above them with roof terraces." wide tone="bg-white">
          <Drawing img="latest-11.svg" width={1522} height={704} alt="Latest site plan: a front block with 6 apartments, a back building with 5 homes and space to turn a car around" />
        </Step>

        <Step n={8} title="Where it stands" text="I’m still working on the 11 homes while the rezoning runs. None of these layouts is an approved project yet." tone="bg-[#FAF7F0]">
          <ol className={`divide-y-2 divide-black/10 px-5 sm:px-7 ${frame}`}>
            {STAGES.map((s) => (
              <li key={s.name} className="flex items-baseline justify-between gap-4 py-4 sm:py-5">
                <span className="text-lg font-bold text-[#130F25]" style={headFont}>
                  {s.name}
                </span>
                <span className="text-base text-[#3F3A2F]">{s.state}</span>
              </li>
            ))}
          </ol>
        </Step>

        <section aria-labelledby="invest-heading" className="w-full bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-2xl px-4 text-center">
            <h2 id="invest-heading" className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
              Want to build this with me?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">
              I’m looking for investors. Send me an email and I’ll take you through the land, the plans and what comes next.
            </p>
            <a href={INVEST_URL} onClick={() => trackOutboundLink(INVEST_URL, 'Brestnik investors')} className={`mt-7 ${buttonStyles.primary}`} style={buttonFontFamily.primary}>
              <Mail className="h-4 w-4" aria-hidden="true" />
              Talk about investing
            </a>
          </div>
        </section>
      </main>
      <Footer backgroundClass="bg-white" />
    </>
  );
}
