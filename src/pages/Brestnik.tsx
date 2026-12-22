import { useState, type ReactNode } from 'react';
import { Mail } from 'lucide-react';
import { Footer } from '../components/Footer';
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

const num = (n: number) => n.toLocaleString('en-GB');
const netArea = (id: LayoutId) => `${num(figures[id].net)} m²`;

/** Newest first: the page leads with where the design is now. */
const LAYOUTS: { id: LayoutId; name: string; kind: string; note: string; img: string; width: number; height: number }[] = [
  { id: 'latest-12', name: 'Latest: 12 homes', kind: '2 blocks of 6 apartments, with room to turn', note: 'In the first 12-apartment version, cars had to reverse out of the lane. Here they can turn around at the end of it. The back block is narrower to make room, and works like the front one: three apartments on top of each other, each on one level with its own front door and stairs. This is the ground floor. The top apartments have their terraces on the roof, below.', img: 'latest-12.svg', width: 1522, height: 704 },
  { id: 'blocks-12', name: 'First 12 homes', kind: '2 blocks of 6 apartments', note: 'The most space inside of the two block versions, but no room for a car to turn. Each apartment has its own front door and stairs, and at least 50 m² outside: a garden, or the whole roof on the top floor.', img: 'blocks-12.svg', width: 1522, height: 704 },
  ...(
    [
      ['mix-16', '16 homes', '5 small blocks and a house', 'The most homes, and the smallest ones. Green space and parking are both at the limit.'],
      ['mix-13-own', '13 with own stairs', '4 small blocks and a house', 'Every apartment has its own front door. No shared hallways.'],
      ['mix-13', '13 homes', '4 small blocks and a house', 'Two-floor apartments sit above a garden flat. Green space only just passes.'],
      ['mix-11', '11 with 2 houses', '3 small blocks and 2 houses', 'Every apartment gets its own stairs, and there is still green space to spare.'],
      ['mix-10', '10 with 4 houses', '2 small blocks and 4 houses', 'A mix of apartments and houses. The houses get the smallest gardens.'],
      ['houses-7', '7 houses', 'Each 7.2 m wide', 'One more house than the row of 6. Each one is narrower and its garden is smaller.'],
      ['houses-6', '6 houses', 'Each 8.4 m wide', 'Where I started: the widest rooms and the most garden, but the fewest homes.']
    ] as [LayoutId, string, string, string][]
  ).map(([id, name, kind, note]) => ({ id, name, kind, note, img: `layout-${id}.svg`, width: 2150, height: 1008 }))
];

/** The figures under a plan. */
function Figures({ id }: { id: LayoutId }) {
  const f = figures[id];
  const items = [
    ['Homes', String(f.homes)],
    ['Built area (РЗП)', `${num(f.gross)} m²`],
    ['Net area (полезна площ)', netArea(id)],
    ['Green space', `${f.green.toFixed(1)}%`],
    ['Parking places', String(f.parking)]
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t-[3px] border-black p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-5">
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
const pill = (on: boolean) => `min-h-11 cursor-pointer rounded-full border-2 border-black px-4 text-base font-medium ${on ? 'bg-[#130F25] text-white' : 'bg-white text-[#130F25] hover:bg-[#EDEAE4]'}`;

function LayoutPicker() {
  const [id, setId] = useState<LayoutId>('latest-12');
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
            className={pill(x.id === id)}
          >
            {x.name}
          </button>
        ))}
      </div>
      <Drawing img={l.img} width={l.width} height={l.height} alt={`Site plan: ${l.name}, ${l.kind}`}>
        <p className="px-5 pb-5 text-base leading-relaxed text-[#3F3A2F] sm:px-6">
          <strong className="text-[#130F25]">{l.kind}.</strong> {l.note}
        </p>
        <Figures id={id} />
      </Drawing>
    </>
  );
}

const FLOORS = [
  { id: 'ground', name: 'Ground floor', note: 'Two apartments with three bedrooms each, open to their gardens. The door next to theirs leads up to the top apartment. The middle one comes in from the side, through its own garden, to a small entrance, a store and its stairs.' },
  { id: 'middle', name: 'Middle floor', note: 'Three bedrooms, with the living room on the garden side. Its stairs come up inside, from the door in its own garden. They were outside at first, but building rules don’t allow that as the only way in.' },
  { id: 'top', name: 'Top floor', note: 'Three bedrooms again, a long store, and a second flight of stairs up to the roof.' },
  { id: 'roof', name: 'Roof', note: 'Each top apartment has its own terrace, with its own stairs.' }
] as const;

/** The back building of the latest version, one floor at a time. */
function BackBuilding() {
  const [id, setId] = useState<(typeof FLOORS)[number]['id']>('ground');
  const f = FLOORS.find((x) => x.id === id)!;
  return (
    <>
      <h3 className="mb-4 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
        The back building, 6 apartments
      </h3>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose a floor">
        {FLOORS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={pill(x.id === id)}>
            {x.name}
          </button>
        ))}
      </div>
      <Drawing img={`back-${id}.svg`} width={1102} height={960} alt={`Floor plan of the back building, ${f.name.toLowerCase()}. ${f.note}`} minWidth="min-w-[860px]">
        <p className="px-5 pb-5 text-base leading-relaxed text-[#3F3A2F] sm:px-6">{f.note}</p>
      </Drawing>
    </>
  );
}

const VIEWS = [
  { img: 'view-doors.webp', alt: 'Four front doors side by side in the evening, under a timber-clad wall, each with a path to it', label: 'Front doors' },
  { img: 'view-garden.webp', alt: 'A ground-floor terrace with a table, under the balconies of the apartments above', label: 'Garden' },
  { img: 'view-roof.webp', alt: 'Evening on a roof terrace, with a table under a planted timber pergola and the hills behind', label: 'Roof terrace' }
];

const STAGES = [
  { name: 'Land', state: 'Bought' },
  { name: 'Rezoning', state: 'In progress' },
  { name: 'Layout', state: 'Latest version: 12 homes' },
  { name: 'Build', state: 'Next' }
];

const TOURS = [
  { id: 'map', name: '3D map' },
  { id: 'walk', name: '360° walk-around' }
] as const;
// A little shorter than the window, so there is always some page left to scroll with
const tourFrame = 'h-[88svh] min-h-[560px] w-full border-0 bg-[#111]';

/** Move the buttons inside the frame down, clear of the site menu that floats over it. */
function clearMenu(tour: HTMLIFrameElement) {
  const style = tour.contentDocument?.createElement('style');
  if (!style) return;
  style.textContent = '#top, #opt, .top { margin-top: 72px }';
  tour.contentDocument?.head.append(style);
}

/** The map zooms on scroll once it has been dragged. At full width that would hold the page still, so only a pinch gets through. */
function keepPageScrolling(map: HTMLIFrameElement) {
  map.contentWindow?.addEventListener('wheel', (e) => !e.ctrlKey && e.stopPropagation(), { capture: true });
}

/** Edge to edge, starting under the site menu (68px is the room the site leaves for it). The map opens on its own and stays loaded behind the walk-around, so switching back is instant. */
function Explore() {
  const [tour, setTour] = useState<(typeof TOURS)[number]['id']>('map');
  return (
    <section aria-label="Look around" className="-mt-[68px] w-full bg-white">
      <iframe src="/brestnik-map/?embed&lang=en" title="3D map of the homes and the area around them" allow="fullscreen" onLoad={(e) => { clearMenu(e.currentTarget); keepPageScrolling(e.currentTarget); }} className={`${tourFrame} ${tour === 'map' ? 'block' : 'hidden'}`} />
      {tour === 'walk' && <iframe src="/brestnik-tour/?embed" title="360° walk around the homes" allow="fullscreen" onLoad={(e) => clearMenu(e.currentTarget)} className={`block ${tourFrame}`} />}
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-5 sm:px-6 md:flex-row md:items-start md:justify-between md:gap-10 lg:px-8">
        <div className="flex shrink-0 flex-wrap gap-2 md:order-last" role="group" aria-label="Choose how to look around">
          {TOURS.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === tour} onClick={() => setTour(x.id)} className={pill(x.id === tour)}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-[#3F3A2F] text-pretty">
          {tour === 'map' ? (
            <>
              Fly in from central Plovdiv, walk the plot or look from the air. The white houses are planned by others, and some of the homes and building sites nearby are illustrative.{' '}
              <a href="/brestnik-map/?lang=en" target="_blank" rel="noreferrer" className="font-medium text-[#130F25] underline">
                Open it full screen
              </a>
            </>
          ) : (
            'Stand in five spots around the homes and look in any direction.'
          )}
        </p>
      </div>
    </section>
  );
}

export default function Brestnik() {
  usePageMeta(
    'Brestnik: from farmland to homes — Nasko Terziev',
    'I bought farmland near Plovdiv, Bulgaria, and I’m developing it into homes: rezoning, constraints, site layouts and floor plans.'
  );
  return (
    <>
      <main>
        <h1 className="sr-only">From farmland to homes</h1>
        <Explore />

        <Step n={1} title="An empty plot" text="I bought 1,800 m² of farmland near Plovdiv, and I’m the developer. Nobody can build on farmland, so I’m taking it through rezoning." tone="bg-white">
          <img src={`${IMG}/plot.svg`} width={886} height={390} loading="lazy" alt="The empty plot, 62.7 by 28.7 metres, next to a road" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={2} title="What the rules leave" text="Take away the strip for the road, the distances to the neighbours and a lane to drive in on. What’s left is where homes can go. At least 40% of the plot also has to stay green." tone="bg-[#FAF7F0]">
          <img src={`${IMG}/limits.svg`} width={886} height={390} loading="lazy" alt="The same plot with the road strip, boundary distances and lane marked, leaving one area to build in" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={3} title="Where the sun falls" text="This is the latest version, with a block in front and a building behind. The gap between them lets the sun reach the homes at the back, and from midday on it comes in from the garden side." wide tone="bg-white">
          <Drawing img="sun.svg" width={1707} height={1093} alt="Sun and shade around the two buildings of the latest version at 9:00, 13:00 and 17:00 in December, March and June. At 13:00 the garden side is in the sun on all three dates, and at 17:00 it is in the sun in March and June." />
          <h3 className="mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            So where should the living rooms go?
          </h3>
          <p className="mb-6 mt-2 max-w-2xl text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">
            On the garden side, and at the far corner where there is one. Bedrooms can face the lane and get the morning sun. I laid out all six apartments in the back building this way.
          </p>
          <img src={`${IMG}/living.svg`} width={760} height={640} loading="lazy" className={`h-auto w-full max-w-3xl p-3 sm:p-8 ${frame}`} alt="One building from above. The lane side gets about 2 and a half hours of sun in December, the garden side 6 hours and the far end about 9. Living rooms go on the garden side and bedrooms on the lane side." />
        </Step>

        <Step n={4} title="Same plot, nine answers" text="This is the latest version. Pick any other layout to see what I tried before it, and its numbers." wide tone="bg-[#FAF7F0]">
          <LayoutPicker />
          <h3 className="mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            In the latest version, every home has a garden or a roof
          </h3>
          <p className="mb-6 mt-2 max-w-2xl text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">
            Each one is at least 50 m² and belongs to one home only. Ground and middle floor apartments have a garden. In the back building, the middle ones go in through theirs, to their own stairs inside. Top floor apartments have the roof.
          </p>
          <Drawing img="gardens.svg" width={1522} height={704} alt="The plot from above with 12 private outdoor spaces: four gardens around each building, and two terraces on each roof." />
        </Step>

        <Step n={5} title="Down to the rooms" text="A layout only works if the homes do. First the back building of the latest version, with every living room on the garden side. Then the apartments in the front block, and the 8.4 m house I started with." wide tone="bg-white">
          <BackBuilding />
          <h3 className="mb-4 mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            The front block
          </h3>
          <Drawing img="apartment-plans.svg" width={1790} height={714} alt="Floor plans of the three apartments in a section and the roof terrace, with room names and sizes" minWidth="min-w-[1240px]" />
          <ul className="mt-6 grid gap-5 sm:grid-cols-3 lg:gap-6">
            {VIEWS.map((v) => (
              <li key={v.img}>
                <img src={`${IMG}/${v.img}`} width={1600} height={900} loading="lazy" alt={v.alt} className={`h-auto w-full ${frame}`} />
                <p className="mt-3 text-sm text-[#5f5a4f]">{v.label}</p>
              </li>
            ))}
          </ul>
          <h3 className="mb-4 mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            The house I started with
          </h3>
          <div>
            <Drawing img="floor-plans.svg" width={1150} height={672} alt="Floor plans of the house: ground floor, upper floor and roof terrace, with room names and sizes" minWidth="min-w-[860px]" />
          </div>
        </Step>

        <Step n={6} title="What the plot can hold" text="The zone I’m applying for allows up to about 2,080 m² of built area here. This is how much of it each layout uses, and how much is left inside the homes." wide tone="bg-[#FAF7F0]">
          <div className={frame}>
            <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="All layouts compared, scrolls sideways on a small screen">
              <table className="w-full min-w-[760px] text-left text-base text-[#3F3A2F]">
                <caption className="px-5 pt-5 text-left text-xl font-bold text-[#130F25] sm:px-7 sm:pt-7" style={headFont}>
                  All nine layouts
                </caption>
                <thead>
                  <tr className="border-b-2 border-black text-sm text-[#5f5a4f]">
                    {['Layout', 'Homes', 'Built area (РЗП)', 'Net area (полезна площ)', 'Net area per home', 'Green', 'Parking'].map((h, i) => (
                      <th key={h} scope="col" className={`px-3 py-3 font-medium first:pl-5 last:pr-5 sm:first:pl-7 sm:last:pr-7 ${i ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10">
                  {LAYOUTS.map(({ id, name }) => {
                    const f = figures[id];
                    const cells = [f.homes, `${num(f.gross)} m²`, netArea(id), `${Math.round(f.net / f.homes)} m²`, `${f.green.toFixed(1)}%`, f.parking];
                    return (
                      <tr key={id} className={id === 'latest-12' ? 'bg-[#FFE9DB]' : ''}>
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
            Measured from my own plans, December 2026. Net area is the floor space inside the homes, without walls, terraces and gardens. “Per home” is an average.
          </p>
        </Step>

        <Step n={7} title="Where it stands" text="I’m still working on the 12 homes while the rezoning runs. None of these layouts is an approved project yet." tone="bg-white">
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
