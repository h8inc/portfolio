import { useState, type ReactNode } from 'react';
import { Mail } from 'lucide-react';
import { Footer } from '../components/Footer';
import { LensHero } from '../components/LensHero';
import figures from '../data/brestnik-figures.json';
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
function Drawing({ img, width, height, alt, minWidth = 'min-w-[760px]', children }: { img: string; width: number; height: number; alt: string; minWidth?: string; children?: ReactNode }) {
  return (
    <div className={frame}>
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Plan, scrolls sideways on a small screen">
        <img src={`${IMG}/${img}`} width={width} height={height} loading="lazy" alt={alt} className={`h-auto w-full p-4 sm:p-6 ${minWidth}`} />
      </div>
      {children}
    </div>
  );
}

type LayoutId = keyof typeof figures;
type Range = number[];

const num = (n: number) => n.toLocaleString('en-GB');
/** Thousands of euros, as "€2.0–2.2M" or "€180–200k" */
const euros = ([lo, hi]: Range) => {
  if (lo < 0) return `−€${-lo}k to ${hi < 0 ? '−' : '+'}€${Math.abs(hi)}k`;
  if (lo === hi) return `€${lo}k`;
  return hi >= 1000 ? `€${(lo / 1000).toFixed(2)}–${(hi / 1000).toFixed(2)}M` : `€${lo}–${hi}k`;
};
const perHome = (id: LayoutId) => euros(figures[id].sales.map((v) => Math.round(v / figures[id].homes)));

const LAYOUTS: { id: LayoutId; name: string; kind: string; note: string }[] = [
  { id: 'houses-6', name: '6 houses', kind: 'Each 8.4 m wide', note: 'The widest rooms and the most garden, but the fewest homes to sell.' },
  { id: 'houses-7', name: '7 houses', kind: 'Each 7.2 m wide', note: 'One more house on the same plot. Each one is narrower and its garden is smaller.' },
  { id: 'mix-10', name: '10 homes', kind: '2 small blocks and 4 houses', note: 'A mix of cheaper apartments and houses. The houses get the smallest gardens.' },
  { id: 'mix-11', name: '11 homes', kind: '3 small blocks and 2 houses', note: 'Every apartment gets its own stairs, and there is still green space to spare.' },
  { id: 'mix-13', name: '13 homes', kind: '4 small blocks and a house', note: 'Two-floor apartments sit above a garden flat. Green space only just passes.' },
  { id: 'mix-13-own', name: '13 with own stairs', kind: '4 small blocks and a house', note: 'The same row, but every apartment has its own front door. No shared hallways to pay for.' },
  { id: 'mix-16', name: '16 homes', kind: '5 small blocks and a house', note: 'The most homes, and the smallest ones. Green space and parking are both at the limit.' }
];

const COMPARE: { id: LayoutId; name: string }[] = [
  ...LAYOUTS.map(({ id, name }) => ({ id, name })),
  { id: 'blocks-12', name: '12 apartments' },
  { id: 'latest-11', name: 'Latest: 11 homes' }
];

/** The figures under a plan. */
function Figures({ id }: { id: LayoutId }) {
  const f = figures[id];
  const items = [
    ['Homes', String(f.homes)],
    ['Built area (РЗП)', `${num(f.gross)} m²`],
    ['Net area (полезна площ)', f.net ? `${num(f.net)} m²` : 'Not measured yet'],
    ['Green space', `${f.green.toFixed(1)}%`],
    ['Parking places', String(f.parking)],
    ['Sales estimate', euros(f.sales)]
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t-[3px] border-black p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-6">
      {items.map(([k, v]) => (
        <div key={k} className="flex flex-col-reverse justify-end">
          <dt className="text-sm text-[#5f5a4f]">{k}</dt>
          <dd className="text-lg font-bold text-[#130F25]" style={headFont}>
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** One plan at a time, with its figures. */
function LayoutPicker() {
  const [id, setId] = useState<LayoutId>('houses-6');
  const l = LAYOUTS.find((x) => x.id === id)!;
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose a layout">
        {LAYOUTS.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === id}
            onClick={() => setId(x.id)}
            className={`min-h-11 cursor-pointer rounded-full border-2 border-black px-4 text-base font-medium ${x.id === id ? 'bg-[#130F25] text-white' : 'bg-white text-[#130F25] hover:bg-[#EDEAE4]'}`}
          >
            {x.name}
          </button>
        ))}
      </div>
      <Drawing img={`layout-${id}.svg`} width={2150} height={1008} alt={`Site plan: ${l.name}, ${l.kind}`}>
        <p className="px-5 pb-5 text-base leading-relaxed text-[#3F3A2F] sm:px-6">
          <strong className="text-[#130F25]">{l.kind}.</strong> {l.note}
        </p>
        <Figures id={id} />
      </Drawing>
    </>
  );
}

const latest = figures['latest-11'];

const VALUE = [
  { name: 'Farmland', value: [60, 105], note: 'What plots like this are advertised for today' },
  { name: 'Plot you can build on', value: [100, 175], note: 'After rezoning. It can be sold at this point.' },
  { name: '11 homes, sold', value: latest.sales, note: 'Before the cost of building them' }
];

const SUM = [
  { name: 'Selling 11 homes', value: euros(latest.sales) },
  { name: 'Building, at €750 per m²', value: `−€${(latest.build / 1000).toFixed(2)}M` },
  { name: 'Design, permits, utilities, roof terraces', value: `−€${latest.fixed[0]}–${latest.fixed[1]}k` },
  { name: 'Cost of selling, 2.5%', value: `−${euros(latest.selling)}` }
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

        <Step n={3} title="Where the sun falls" text="A long row can shade its own gardens. So the gardens face away from the lane: they’re in shade in the morning, and get the sun from midday on. In the model each one gets at least 6 hours of direct sun, even on the shortest day. This is the row of 6 houses." wide tone="bg-white">
          <Drawing img="sun.svg" width={1707} height={1093} alt="Sun and shade on the plot at 9:00, 13:00 and 17:00 in December, March and June. At 13:00 the gardens are in the sun on all three dates, and at 17:00 they are in the sun in March and June." />
        </Step>

        <Step n={4} title="Same plot, seven answers" text="More homes means more to sell, but also more cars and less garden. Pick a layout to see its plan and its numbers." wide tone="bg-[#FAF7F0]">
          <LayoutPicker />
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
          <Drawing img="blocks-12.svg" width={1522} height={704} alt="Site plan with two blocks of 6 apartments and 8 private gardens of 50 to 69 square metres">
            <Figures id="blocks-12" />
          </Drawing>
          <div className="mt-6">
            <Drawing img="apartment-plans.svg" width={1790} height={714} alt="Floor plans of the three apartments in a section and the roof terrace, with room names and sizes" minWidth="min-w-[1240px]" />
          </div>
        </Step>

        <Step n={7} title="The latest version" text="With 12 apartments, cars had to reverse out of the lane. Making room to turn costs parking, and every home needs a parking place, so now there are 11 homes. The front block stays. The back one becomes 2 homes with big gardens and 3 above them with roof terraces." wide tone="bg-white">
          <Drawing img="latest-11.svg" width={1522} height={704} alt="Latest site plan: a front block with 6 apartments, a back building with 5 homes and space to turn a car around">
            <Figures id="latest-11" />
          </Drawing>
        </Step>

        <Step n={8} title="What it could be worth" text="Rezoning turns farmland into a plot you can build on, and building turns that into homes to sell. So there are two ways out: sell the plot once it’s rezoned, or build and sell the homes." wide tone="bg-[#FAF7F0]">
          <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
            <div className={`p-5 sm:p-7 ${frame}`}>
              <h3 className="text-xl font-bold text-[#130F25]" style={headFont}>Value at each step</h3>
              <ul className="mt-5 space-y-6">
                {VALUE.map((v) => (
                  <li key={v.name}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-base font-bold text-[#130F25]">{v.name}</span>
                      <span className="text-lg font-bold text-[#130F25]" style={headFont}>{euros(v.value)}</span>
                    </div>
                    <div className="mt-2 h-4 rounded-full bg-[#EDEAE4]" aria-hidden="true">
                      <div className="h-full min-w-4 rounded-full bg-[#FF6B00]" style={{ width: `${(v.value[1] / latest.sales[1]) * 100}%` }} />
                    </div>
                    <p className="mt-2 text-sm text-[#5f5a4f]">{v.note}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`flex flex-col p-5 sm:p-7 ${frame}`}>
              <h3 className="text-xl font-bold text-[#130F25]" style={headFont}>What’s left after building</h3>
              <dl className="mt-3 divide-y-2 divide-black/10">
                {SUM.map((r) => (
                  <div key={r.name} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-base text-[#3F3A2F]">{r.name}</dt>
                    <dd className="whitespace-nowrap text-base font-bold text-[#130F25]">{r.value}</dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <dt className="text-lg font-bold text-[#130F25]">Left, before tax and land</dt>
                  <dd className="whitespace-nowrap text-xl font-bold text-[#C2410C]" style={headFont}>{euros(latest.left)}</dd>
                </div>
              </dl>
              <p className="mt-auto pt-3 text-sm leading-relaxed text-[#3F3A2F]">
                This assumes the advertised prices don’t include 20% VAT, and most adverts don’t say. If they do, the result is {euros(latest.leftIfVatInside)}. That, and real quotes from builders, are the next two things to settle.
              </p>
            </div>
          </div>

          <div className={`mt-6 ${frame}`}>
            <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="All layouts compared, scrolls sideways on a small screen">
              <table className="w-full min-w-[920px] text-left text-base text-[#3F3A2F]">
                <caption className="px-5 pt-5 text-left text-xl font-bold text-[#130F25] sm:px-7 sm:pt-7" style={headFont}>
                  All nine layouts
                </caption>
                <thead>
                  <tr className="border-b-2 border-black text-sm text-[#5f5a4f]">
                    {['Layout', 'Built area (РЗП)', 'Net area', 'Green', 'Parking', 'Sales estimate', 'Per home', 'Left after costs'].map((h, i) => (
                      <th key={h} scope="col" className={`px-3 py-3 font-medium first:pl-5 last:pr-5 sm:first:pl-7 sm:last:pr-7 ${i ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10">
                  {COMPARE.map(({ id, name }) => {
                    const f = figures[id];
                    const cells = [`${num(f.gross)} m²`, f.net ? `${num(f.net)} m²` : '—', `${f.green.toFixed(1)}%`, f.parking, euros(f.sales), perHome(id), euros(f.left)];
                    return (
                      <tr key={id} className={id === 'latest-11' ? 'bg-[#FFE9DB]' : ''}>
                        <th scope="row" className="whitespace-nowrap px-3 py-3 pl-5 font-bold text-[#130F25] sm:pl-7">{name}</th>
                        {cells.map((c, i) => (
                          <td key={i} className="whitespace-nowrap px-3 py-3 text-right tabular-nums last:pr-5 sm:last:pr-7">{c}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#5f5a4f]">
            My own estimates from December 2026, not a valuation or an offer. Sales use advertised prices for new homes in the villages around Plovdiv, less 2–10%. “Left after costs” is before VAT, tax and the land, with the same allowance for design and utilities in every layout.
          </p>
        </Step>

        <Step n={9} title="Where it stands" text="I’m still working on the 11 homes while the rezoning runs. None of these layouts is an approved project yet." tone="bg-white">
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

        <section aria-labelledby="invest-heading" className="w-full bg-[#FAF7F0] py-16 sm:py-24">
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
      <Footer backgroundClass="bg-[#FAF7F0]" />
    </>
  );
}
