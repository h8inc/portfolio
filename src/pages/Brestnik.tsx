import { useState, type ReactNode } from 'react';
import { FileText, Mail, Plane } from 'lucide-react';
import { BrestnikMap } from '../components/BrestnikMap';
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

/** Net area of an average home, to the nearest ten. */
const tens = (id: 'v12' | 'v14') => Math.round(figures[id].net / figures[id].homes / 10) * 10;

/* Copy and pictures of the first two sections. Pictures live in public/assets/brestnik; the first one is shown at full width. */
const CONCEPT = {
  title: 'The concept',
  text: 'A house is out of reach for most families. An apartment leaves them without their own space outdoors. This is the in-between: more space and your own place outside, without breaking the bank.',
  points: [
    // One idea each: outside, the way in, inside, the place. Sizes are the ones on the plans of versions 12 to 14: gardens of 50 to 115 m², roof terraces of 98 and 122 m²
    { name: 'A garden or a roof terrace', text: 'Ground and middle floor homes have a private garden of 50 to 115 m², easy to look after, with space for the kids and the dog. Top floor homes have a private roof terrace instead, about 100 to 120 m².' },
    { name: 'No wasted space', text: 'No shared stairwells. Every home has its own entrance, and the staircase is part of the home. Make it a gallery, a wine cellar or storage.' },
    { name: 'Space for the whole family', text: `About ${tens('v12')} to ${tens('v14')} m² inside, on average, with three or four bedrooms. Room for a long table, a quiet corner and kids who keep growing.` },
    // Drive times are the map's own, without traffic: winery 2 min, supermarket and bus stop 3, pharmacy and school 4, kindergarten 5, hospital 8, centre 16; the 5 min walk to the supermarket is the owner's
    { name: 'Nature at your front door', text: 'Orchards outside, the Rhodopes behind, in one of the up-and-coming places around Plovdiv. Shops, a school and a hospital are under 10 minutes by car, the city centre about 15.' }
  ]
};
const LOOK = {
  title: 'Your own place outside.\n50 m² or more.',
  text: 'On the ground and middle floors, that’s morning coffee in your own garden. On the top floor, it’s dinner on your own roof, with the mountains in view.',
  note: 'Renders of the concept. The final design may change.',
  pictures: [
    { img: 'view-street.webp', alt: 'The two buildings from the road on a spring evening: earth-coloured brick, a pale stone wall over the front doors, tall dark window frames, a clipped laurel hedge, and white cherry blossom close to the camera' },
    { img: 'view-roof.webp', alt: 'A stone table set for six on a roof terrace, under a planted pergola with string lights, with the village and the Rhodopes behind' },
    { img: 'view-garden.webp', alt: 'Morning coffee on a stone terrace in a private garden with lavender and a laurel hedge, under a cherry tree in fruit, looking out to orchards and the mountains' },
    { img: 'view-jacuzzi.webp', alt: 'A jacuzzi lit from inside on a roof terrace at dusk, with two glasses on its edge, beside a table under a pergola with string lights, and the lights of the village below the Rhodopes' },
    { img: 'view-dusk.webp', alt: 'The garden side at dusk, with lamps on beside the balconies and poppies, St John’s wort and ryegrass in the field in front' },
    { img: 'view-orchard.webp', alt: 'The balconies of the second building across a meadow of ryegrass and poppies, with a cherry tree in white blossom close to the camera' },
    { img: 'view-air.webp', alt: 'The two buildings from above with their roof gardens, among cherry orchards in blossom and a flowering meadow, with the village and the mountains behind' },
    { img: 'view-jasmine.webp', alt: 'The side wall seen through a cherry tree in fruit on a June morning: brick with a bay of pale stone from the ground to the roof, and white star jasmine climbing a black trellis up to the top floor' }
  ]
};

/** One step of the study: a line or two of text, then the drawing. */
function Step({ n, title, text, wide = false, tone, children }: {
  n: number;
  /** A line break in the title is kept */
  title: string;
  text?: string;
  /** Drawing under the text at full width, for detailed drawings */
  wide?: boolean;
  tone: 'bg-white' | 'bg-[#FAF7F0]';
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`step-${n}`} className={`w-full ${tone} py-12 sm:py-16`}>
      <div className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${wide ? '' : 'grid items-center gap-x-12 gap-y-7 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'}`}>
        <div className={wide ? 'mb-8 max-w-2xl' : ''}>
          <h2 id={`step-${n}`} className={`${typography.h2.className} whitespace-pre-line text-balance`} style={typography.h2.style}>
            <span className="mr-3 text-[#C2410C]" style={{ fontFamily: 'inherit' }}>
              {n}
            </span>
            {title}
          </h2>
          {text && <p className="mt-3 text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">{text}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

/** A detailed plan: full width, and scrolls sideways where the screen is too small to read it. */
function Plan({ img, width, height, alt, minWidth = 'min-w-[760px]' }: { img: string; width: number; height: number; alt: string; minWidth?: string }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Plan, scrolls sideways on a small screen">
      <img src={`${IMG}/${img}`} width={width} height={height} loading="lazy" alt={alt} className={`h-auto w-full p-4 sm:p-6 ${minWidth}`} />
    </div>
  );
}

function Drawing({ children, ...plan }: Parameters<typeof Plan>[0] & { children?: ReactNode }) {
  return (
    <div className={frame}>
      <Plan {...plan} />
      {children}
    </div>
  );
}

type LayoutId = keyof typeof figures;

const num = (n: number) => n.toLocaleString('en-GB');
const netArea = (id: LayoutId) => `${num(figures[id].net)} m²`;

type Layout = { id: LayoutId; name: string; kind: string; note: string; img: string; width: number; height: number };

/** Section 6. The front building is the one by the road, on the left of the site plan. */
const LATEST: Layout[] = [
  { id: 'v12', name: 'Version 12', kind: '2 blocks of 6 apartments, with room to turn', note: 'The back building is a little narrower than the front one, so cars can turn around at the end of the lane. The apartments sit three on top of each other, each on one level with its own front door and stairs.', img: 'layout-v12.svg', width: 1522, height: 704 },
  { id: 'v13', name: 'Version 13', kind: 'Version 12, with a two-floor wing', note: 'The back building gets a wing towards the front block. The ground and middle apartments on that side gain a fourth bedroom, and the top one a terrace outside its living room. Green space only just passes.', img: 'layout-v13.svg', width: 1522, height: 704 },
  { id: 'v14', name: 'Version 14', kind: '2 equal blocks', note: 'The front block twice, so all 12 homes are big. It has the most space inside of the three, but no room for a car to turn. Cars would have to reverse out of the lane, and the municipality would have to agree to that.', img: 'layout-v14.svg', width: 1522, height: 704 }
];

/** Also in section 6: older, but with a plan of every floor. */
const TWINS: Layout = { id: 'mix-10', name: '2 buildings + 4 houses', kind: '2 twin buildings and 4 town houses', note: 'The twin buildings stand by the road. Each has an apartment with a garden on the ground floor, and two maisonettes above it with their own entrances. The four town houses are next to them in the same row, each with its own garden.', img: 'layout-mix-10.svg', width: 2150, height: 1008 };

/** Section 7: the other layouts, as site plans only. */
const EARLIER: Layout[] = [
  { id: 'blocks-12', name: 'First 12 homes', kind: '2 blocks of 6 apartments', note: 'As big as version 14, with more space spent on hallways. There is no room for a car to turn here either. Each apartment has its own front door and stairs, and at least 50 m² outside: a garden, or the whole roof on the top floor.', img: 'blocks-12.svg', width: 1522, height: 704 },
  ...(
    [
      ['mix-16', '16 homes', '5 small blocks and a house', 'The most homes, and the smallest ones. Green space and parking are both at the limit.'],
      ['mix-13-own', '13 with own stairs', '4 small blocks and a house', 'Every apartment has its own front door. No shared hallways.'],
      ['mix-13', '13 homes', '4 small blocks and a house', 'Two-floor apartments sit above a garden flat. Green space only just passes.'],
      ['mix-11', '11 with 2 houses', '3 small blocks and 2 houses', 'Every apartment gets its own stairs, and there is still green space to spare.'],
      ['houses-7', '7 houses', 'Each 7.2 m wide', 'One more house than the row of 6. Each one is narrower and its garden is smaller.'],
      ['houses-6', '6 houses', 'Each 8.4 m wide', 'Where I started: the widest rooms and the most garden, but the fewest homes.']
    ] as [LayoutId, string, string, string][]
  ).map(([id, name, kind, note]) => ({ id, name, kind, note, img: `layout-${id}.svg`, width: 2150, height: 1008 }))
];

/** Every drawing of versions 12 to 14 in one file, for people here who read plans in Bulgarian. */
function DrawingsPdf() {
  return (
    <a href={`${IMG}/versions-12-14-bg.pdf`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 text-base font-medium text-[#130F25] underline">
      <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
      Versions 12 to 14, all drawings in Bulgarian (PDF)
    </a>
  );
}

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

const pill = (on: boolean) => `min-h-11 cursor-pointer rounded-full border-2 border-black px-4 text-base font-medium ${on ? 'bg-[#130F25] text-white' : 'bg-white text-[#130F25] hover:bg-[#EDEAE4]'}`;

const FLOORS = [
  { id: 'plot', name: 'Whole plot' },
  { id: 'ground', name: 'Ground floor' },
  { id: 'middle', name: 'Middle floor' },
  { id: 'top', name: 'Top floor' },
  { id: 'roof', name: 'Roof' }
] as const;
type Floor = Exclude<(typeof FLOORS)[number]['id'], 'plot'>;
type Building = { name: string; img: string; width?: number; height: number; notes: Record<Exclude<Floor, 'roof'>, string> & { roof?: string } };

const FRONT: Building = {
  name: 'Front building', img: 'front-new', height: 1100,
  notes: {
    ground: 'Two apartments with three bedrooms each, open to their gardens. The other doors lead up to the middle and top apartments. The middle ones have a winter garden by their front door.',
    middle: 'Two apartments with three bedrooms, a study and two bathrooms each, and a balcony over the garden.',
    top: 'Two apartments with four bedrooms, a study and two bathrooms each, a balcony, and stairs up to the roof.',
    roof: 'A private terrace for each top apartment, with its own stairs.'
  }
};
/** The buildings of each version, the one by the road first. */
const BUILDINGS: Record<'v12' | 'v13' | 'v14' | 'mix-10', Building[]> = {
  v12: [FRONT, {
    name: 'Back building', img: 'back-v12', height: 960,
    notes: {
      ground: 'Two apartments with three bedrooms each, open to their gardens. The doors in the middle lead up to the top apartments, and the ones on the sides to the middle apartments.',
      middle: 'Two apartments with three bedrooms each. The living room gets light from two sides.',
      top: 'Two apartments with three bedrooms and a study each, and stairs up to the roof.',
      roof: 'A private terrace for each top apartment, with its own stairs.'
    }
  }],
  v13: [FRONT, {
    name: 'Back building, with the wing', img: 'back-v13', height: 960,
    notes: {
      ground: 'The wing is on the left. It gives the ground apartment there a fourth bedroom, and the middle one a winter garden by its front door.',
      middle: 'In the wing, the middle apartment gets a fourth bedroom, a study and a bigger living room.',
      top: 'The wing stops one floor lower, so the top apartment has a terrace outside its living room and a green roof next to it.',
      roof: 'A private terrace for each top apartment, with its own stairs. The roof of the wing is one floor below.'
    }
  }],
  v14: [{ ...FRONT, name: 'Both buildings, they are the same' }],
  'mix-10': [{
    name: 'The 2 twin buildings', img: 'mix-10-twins', width: 706, height: 716,
    notes: {
      ground: 'An apartment with three bedrooms in each building, open to its garden. The doors on the sides (M1 and M2) lead up to the two maisonettes.',
      middle: 'The living floor of the maisonettes: kitchen and dining on one side, living room on the garden side.',
      top: 'The bedroom floor of the maisonettes: three bedrooms and two bathrooms each. The stairs go on up to a roof terrace.'
    }
  }, {
    name: 'The 4 town houses', img: 'mix-10-houses', width: 987, height: 716,
    notes: {
      ground: 'One open living space from the hall to the garden, with a study by the front door.',
      middle: 'Three bedrooms and two bathrooms each. This is the upper floor of the houses.',
      top: 'The houses have two floors, so this is their roof: a winter garden and a terrace with a pergola.'
    }
  }]
};

/** Pick a version, then the whole plot or one floor of all its buildings. */
function FloorPlans() {
  const [id, setId] = useState<keyof typeof BUILDINGS>('v12');
  const [picked, setFloor] = useState<(typeof FLOORS)[number]['id']>('plot');
  const l = [...LATEST, TWINS].find((x) => x.id === id)!;
  const older = id === TWINS.id;
  // the older version has its roofs on the same drawing as the top floor
  const floor = older && picked === 'roof' ? 'top' : picked;
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose a version">
        {[...LATEST, TWINS].map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id as keyof typeof BUILDINGS)} className={pill(x.id === id)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className={frame}>
        <div className="flex flex-wrap gap-x-6 border-b-[3px] border-black px-5 sm:px-6" role="group" aria-label={`Choose what to see of ${l.name}`}>
          {FLOORS.filter((x) => !older || x.id !== 'roof').map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === floor}
              onClick={() => setFloor(x.id)}
              className={`min-h-12 cursor-pointer border-b-4 pt-1 text-base font-medium ${x.id === floor ? 'border-[#FF6B00] text-[#130F25]' : 'border-transparent text-[#5f5a4f] hover:text-[#130F25]'}`}
            >
              {older && x.id === 'top' ? 'Top floor and roofs' : x.name}
            </button>
          ))}
        </div>
        {floor === 'plot' ? (
          <>
            <Plan img={l.img} width={l.width} height={l.height} alt={`Site plan: ${l.name}, ${l.kind}`} />
            <p className="px-5 pb-5 text-base leading-relaxed text-[#3F3A2F] sm:px-6">
              <strong className="text-[#130F25]">{l.kind}.</strong> {l.note}
            </p>
          </>
        ) : (
          <div className="divide-y-2 divide-black/10">
            {BUILDINGS[id].map((b) => (
              <div key={b.img}>
                <div className="px-5 pt-6 sm:px-6">
                  <h3 className="text-lg font-bold text-[#130F25] sm:text-xl" style={headFont}>
                    {b.name}
                  </h3>
                  <p className="mt-1 text-base leading-relaxed text-[#3F3A2F]">{b.notes[floor]}</p>
                </div>
                <Plan img={`${b.img}-${floor}.svg`} width={b.width ?? 1270} height={b.height} alt={`Floor plan: ${l.name}, ${b.name.toLowerCase()}, ${floor === 'roof' ? 'roof' : `${floor} floor`}`} minWidth={b.width === 706 ? 'min-w-[720px]' : 'min-w-[980px]'} />
              </div>
            ))}
          </div>
        )}
        <Figures id={id} />
      </div>
      {!older && (
        <div className="mt-4">
          <DrawingsPdf />
        </div>
      )}
    </>
  );
}

/** The other layouts, one site plan at a time. */
function EarlierPlans() {
  const [id, setId] = useState<LayoutId>('blocks-12');
  const l = EARLIER.find((x) => x.id === id)!;
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose an earlier layout">
        {EARLIER.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={pill(x.id === id)}>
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

const credit = 'font-medium text-[#130F25] underline';

/** Up to the map, and off from Plovdiv once it is in view. */
function flyOver() {
  const map = document.getElementById('map');
  if (!map) return;
  new IntersectionObserver((seen, o) => {
    if (!seen.some((e) => e.isIntersecting)) return;
    o.disconnect();
    map.querySelector<HTMLIFrameElement>('iframe[data-active]')?.contentDocument?.querySelector<HTMLButtonElement>('#top button[data-m=drive]')?.click();
  }, { threshold: 0.75 }).observe(map);
  map.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function InvestButton({ where }: { where: 'middle' | 'bottom' }) {
  return (
    <a href={INVEST_URL} onClick={() => trackOutboundLink(INVEST_URL, `Brestnik investors, ${where}`)} className={`mt-5 ${buttonStyles.primary}`} style={buttonFontFamily.primary}>
      <Mail className="h-4 w-4" aria-hidden="true" />
      Talk about investing
    </a>
  );
}

/** After the pictures: where the project is, and the ask. */
function InvestStrip() {
  return (
    <section aria-labelledby="invest-middle" className="w-full bg-[#FAF7F0] py-10 sm:py-14">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-x-10 gap-y-2 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <h2 id="invest-middle" className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
            Want to build this with me?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">Land bought. Rezoning in progress. 12 homes next.</p>
        </div>
        <div className="shrink-0">
          <InvestButton where="middle" />
        </div>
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
        <BrestnikMap />

        <Step n={1} title={CONCEPT.title} text={CONCEPT.text} wide tone="bg-[#FAF7F0]">
          <ul className="grid gap-x-12 gap-y-7 sm:grid-cols-2">
            {CONCEPT.points.map((p) => (
              <li key={p.name}>
                <h3 className="text-lg font-bold text-[#130F25] sm:text-xl" style={headFont}>
                  {p.name}
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">{p.text}</p>
              </li>
            ))}
          </ul>
        </Step>

        <Step n={2} title={LOOK.title} text={LOOK.text} wide tone="bg-white">
          <button type="button" onClick={flyOver} className={`mb-8 ${buttonStyles.secondary}`} style={buttonFontFamily.secondary}>
            <Plane className="h-4 w-4" aria-hidden="true" />
            Fly over it
          </button>
          <div className="grid gap-5 md:grid-cols-2">
            {LOOK.pictures.map((v, i) => (
              <img key={v.img} src={`${IMG}/${v.img}`} width={1920} height={1080} loading="lazy" alt={v.alt} className={`aspect-video h-auto w-full object-cover ${i % 3 === 0 || (i % 3 === 1 && i === LOOK.pictures.length - 1) ? 'md:col-span-2' : ''} ${frame}`} />
            ))}
          </div>
          <p className="mt-5 text-sm text-[#5f5a4f]">{LOOK.note}</p>
        </Step>

        <InvestStrip />

        <Step n={3} title="An empty plot" text="1,800 m² of farmland near Plovdiv. Nobody can build on farmland, so I’m taking it through rezoning. The road to it is a municipal project, in planning right now. The map and the pictures show it already paved." tone="bg-white">
          <img src={`${IMG}/plot.svg`} width={886} height={390} loading="lazy" alt="The empty plot, 62.7 by 28.7 metres, next to a road" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={4} title="What the rules leave" text="Take away the strip for the road, the distances to the neighbours and a lane to drive in on. What’s left is where homes can go. At least 40% of the plot also has to stay green." tone="bg-[#FAF7F0]">
          <img src={`${IMG}/limits.svg`} width={886} height={390} loading="lazy" alt="The same plot with the road strip, boundary distances and lane marked, leaving one area to build in" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={5} title="Where the sun falls" text="This is version 12, one of the three latest, with a block in front and a building behind. The gap between them lets the sun reach the homes at the back, and from midday on it comes in from the garden side." wide tone="bg-white">
          <Drawing img="sun.svg" width={1707} height={1093} alt="Sun and shade around the two buildings of version 12 at 9:00, 13:00 and 17:00 in December, March and June. At 13:00 the garden side is in the sun on all three dates, and at 17:00 it is in the sun in March and June." />
        </Step>

        <Step n={6} title="The plans, floor by floor" text="Versions 12, 13 and 14 are the latest. The older one has 2 twin buildings and 4 town houses. Pick one, then a floor." wide tone="bg-[#FAF7F0]">
          <FloorPlans />
        </Step>

        <Step n={7} title="What else I tried" text="Seven more layouts for the same plot, from 6 houses to 16 homes." wide tone="bg-white">
          <EarlierPlans />
        </Step>

        <Step n={8} title="What the plot can hold" text="The zone I’m applying for allows up to about 2,080 m² of built area here. This is how much of it each layout uses, and how much is left inside the homes." wide tone="bg-[#FAF7F0]">
          <div className={frame}>
            <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="All layouts compared, scrolls sideways on a small screen">
              <table className="w-full min-w-[760px] text-left text-base text-[#3F3A2F]">
                <caption className="px-5 pt-5 text-left text-xl font-bold text-[#130F25] sm:px-7 sm:pt-7" style={headFont}>
                  All eleven layouts
                </caption>
                <thead>
                  <tr className="border-b-2 border-black text-sm text-[#5f5a4f]">
                    {['Layout', 'Homes', 'Built area (РЗП)', 'Net area (полезна площ)', 'Net area per home', 'Green', 'Parking'].map((h, i) => (
                      <th key={h} scope="col" className={`px-3 py-3 font-medium first:pl-5 last:pr-5 sm:first:pl-7 sm:last:pr-7 ${i ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10">
                  {[...LATEST, TWINS, ...EARLIER].map(({ id, name }) => {
                    const f = figures[id];
                    const cells = [f.homes, `${num(f.gross)} m²`, netArea(id), `${Math.round(f.net / f.homes)} m²`, `${f.green.toFixed(1)}%`, f.parking];
                    return (
                      <tr key={id} className={LATEST.some((x) => x.id === id) ? 'bg-[#FFE9DB]' : ''}>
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
            Measured from my own plans, December 2026. Net area is the floor space inside the homes, including each home’s own stairs, without walls, terraces and gardens. “Per home” is an average. None of these layouts is an approved project yet.
          </p>
        </Step>

        <section aria-labelledby="invest-heading" className="w-full bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-2xl px-4 text-center">
            <h2 id="invest-heading" className={`${typography.h2.className} text-balance`} style={typography.h2.style}>
              Want to build this with me?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">
              I’m looking for investors. Send me an email and I’ll take you through the land, the plans and what comes next.
            </p>
            <InvestButton where="bottom" />
          </div>
        </section>
        <div className="w-full bg-white">
          <details className="mx-auto max-w-2xl px-4 pb-8 text-sm leading-relaxed text-[#3F3A2F]">
            <summary className="w-fit cursor-pointer underline">Map credits</summary>
            <p className="mt-2">
              The white houses are planned by others, and some of the homes and building sites nearby are illustrative.{' '}
              Roads, places and city buildings: © <a href="https://www.openstreetmap.org/copyright" className={credit}>OpenStreetMap contributors</a>. Buildings around the plot: the public cadastre of АГКК. Terrain: Mapzen Terrain Tiles. Skies: Poly Haven, textures: ambientCG (CC0). Cars, simplified and repainted:{' '}
              <a href="https://sketchfab.com/3d-models/d76ad5a0495443eda24a9052565ef9a8" className={credit}>Opel Astra</a> by comrade1280,{' '}
              <a href="https://sketchfab.com/3d-models/3e5e14fdb1f94f25a5b572caf518f55d" className={credit}>Peugeot 3008</a> by David_Holiday,{' '}
              <a href="https://sketchfab.com/3d-models/f15205a444fb42f7a2ebf6765a36026a" className={credit}>Kia Sportage</a> by farhad.Guli,{' '}
              <a href="https://sketchfab.com/3d-models/2f6aea1435bd4ad093146c019c8e0fb6" className={credit}>Audi A4 Avant</a> by Tomasoo and{' '}
              <a href="https://sketchfab.com/3d-models/30bc2e09de66426bb67be72c95fa2476" className={credit}>Dacia Duster</a> by razor24,{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/" className={credit}>CC BY 4.0</a>. Cherry trees made from flowering twigs scanned by{' '}
              <a href="https://sketchfab.com/3d-models/f5e6f5a985ea4fc2a14ee0b4b37572b5" className={credit}>ffishAsia and floraZia</a> (CC0) and bark from a{' '}
              <a href="https://sketchfab.com/3d-models/3ce18e309be947ab936b10cd15a553ee" className={credit}>wild cherry trunk</a> by sebastianzander (CC BY 4.0); grass, dandelions and two trees by Poly Haven (CC0). The planting is illustrative, and everything is in flower at once.
            </p>
          </details>
        </div>
      </main>
      <Footer backgroundClass="bg-white" />
    </>
  );
}
