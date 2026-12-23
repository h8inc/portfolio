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

/* Copy and pictures of the first two sections. Pictures live in public/assets/brestnik; the first one is shown at full width. */
const CONCEPT = {
  title: 'The concept',
  text: 'A house is out of reach for most families. An apartment leaves them without their own space outdoors. This is the in-between: more space and your own place outside, without breaking the bank.',
  points: [
    // One idea each: outside, the way in, inside, the place. Sizes are the ones on gardens.svg: 8 gardens of 50 to 115 m², 4 terraces of 89 to 122 m²
    { name: 'A garden or a roof terrace', text: 'Ground and middle floor homes have a private garden of 50 to 115 m², easy to look after, with space for the kids and the dog. Top floor homes have a private roof terrace instead, about 90 to 120 m².' },
    { name: 'No wasted space', text: 'No shared stairwells. Every home has its own entrance, and the staircase is part of the home. Make it a gallery, a wine cellar or storage.' },
    { name: 'Space for the whole family', text: `About ${Math.round(figures['latest-12'].net / figures['latest-12'].homes)} m² inside, on average, with two or three bedrooms. Room for a long table, a quiet corner and kids who keep growing.` },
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

/** Where the design is now, the three ways to take it further, then what came before. */
const LAYOUTS: { id: LayoutId; name: string; kind: string; note: string; img: string; width: number; height: number }[] = [
  { id: 'latest-12', name: 'Latest: 12 homes', kind: '2 blocks of 6 apartments, with room to turn', note: 'In the first 12-apartment version, cars had to reverse out of the lane. Here they can turn around at the end of it. The back block is narrower to make room, and works like the front one: three apartments on top of each other, each on one level with its own front door and stairs. This is the ground floor. The top apartments have their terraces on the roof, below.', img: 'latest-12.svg', width: 1522, height: 704 },
  { id: 'v12', name: 'Version 12', kind: '12 homes, with a wider back building', note: 'The front block moves 1.5 m closer to the road, and the back building grows by the same amount. New floor plans give the rooms what the hallways used to take. Cars can still turn around at the end of the lane.', img: 'layout-v12.svg', width: 1522, height: 704 },
  { id: 'v13', name: 'Version 13', kind: 'Version 12, with a two-floor wing', note: 'The back building gets a wing towards the front block. The ground and middle apartments on that side gain a fourth bedroom, and the top one a terrace outside its living room. Green space only just passes.', img: 'layout-v13.svg', width: 1522, height: 704 },
  { id: 'v14', name: 'Version 14', kind: '2 equal blocks, with the new floor plans', note: 'The front block twice, so all 12 homes are big. It has the most space inside of the three new versions, but no room for a car to turn. Cars would have to reverse out of the lane, and the municipality would have to agree to that.', img: 'layout-v14.svg', width: 1522, height: 704 },
  { id: 'blocks-12', name: 'First 12 homes', kind: '2 blocks of 6 apartments', note: 'As big as version 14, with the earlier floor plans. There is no room for a car to turn here either. Each apartment has its own front door and stairs, and at least 50 m² outside: a garden, or the whole roof on the top floor.', img: 'blocks-12.svg', width: 1522, height: 704 },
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
        {/^v1\d$/.test(id) && (
          <div className="-mt-3 px-5 pb-4 sm:px-6">
            <DrawingsPdf />
          </div>
        )}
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

const NEW_FLOORS = ['ground', 'middle', 'top', 'roof'] as const;
const NEW_FLOOR_NAMES = { ground: 'Ground floor', middle: 'Middle floor', top: 'Top floor', roof: 'Roof' };

/** The buildings of versions 12 to 14. The front block is the same in all three. */
const NEW_PLANS = [
  {
    id: 'back-v12', name: 'Version 12, back', height: 960,
    notes: {
      ground: 'Two apartments with three bedrooms each, open to their gardens. The doors in the middle lead up to the top apartments, and the ones on the sides to the middle apartments.',
      middle: 'Three bedrooms each. The stairs have a landing halfway up, and the living room gets light from two sides.',
      top: 'Three bedrooms and a study each, with stairs up to the roof.',
      roof: 'Each top apartment has its own terrace, with its own stairs.'
    }
  },
  {
    id: 'back-v13', name: 'Version 13, back', height: 960,
    notes: {
      ground: 'The wing is on the left. It gives the ground apartment there a fourth bedroom, and the middle one a winter garden by its front door.',
      middle: 'In the wing, the middle apartment gets a fourth bedroom, a study and a bigger living room.',
      top: 'The wing stops one floor lower, so the top apartment has a terrace outside its living room and a green roof next to it.',
      roof: 'The same two roof terraces as in version 12. The roof of the wing is one floor below.'
    }
  },
  {
    id: 'front-new', name: 'Front block, all three', height: 1100,
    notes: {
      ground: 'The same block in versions 12, 13 and 14. In version 14, the building at the back is this one too. The ground apartments have three bedrooms, and the middle ones a winter garden by their front door.',
      middle: 'Three bedrooms, a study and two bathrooms each, with a balcony over the garden.',
      top: 'Four bedrooms, a study and two bathrooms each, with a balcony and stairs up to the roof.',
      roof: 'Each top apartment has its own terrace, with its own stairs.'
    }
  }
] as const;

function NewPlans() {
  const [id, setId] = useState<(typeof NEW_PLANS)[number]['id']>('back-v12');
  const [floor, setFloor] = useState<(typeof NEW_FLOORS)[number]>('ground');
  const b = NEW_PLANS.find((x) => x.id === id)!;
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Choose a building">
        {NEW_PLANS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={pill(x.id === id)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose a floor in this building">
        {NEW_FLOORS.map((x) => (
          <button key={x} type="button" aria-pressed={x === floor} onClick={() => setFloor(x)} className={pill(x === floor)}>
            {NEW_FLOOR_NAMES[x]}
          </button>
        ))}
      </div>
      <Drawing img={`${id}-${floor}.svg`} width={1270} height={b.height} alt={`Floor plan. ${b.name}, ${NEW_FLOOR_NAMES[floor].toLowerCase()}. ${b.notes[floor]}`} minWidth="min-w-[980px]">
        <p className="px-5 pb-5 text-base leading-relaxed text-[#3F3A2F] sm:px-6">{b.notes[floor]}</p>
        <div className="-mt-3 px-5 pb-4 sm:px-6">
          <DrawingsPdf />
        </div>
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

        <Step n={5} title="Where the sun falls" text="This is the latest version, with a block in front and a building behind. The gap between them lets the sun reach the homes at the back, and from midday on it comes in from the garden side." wide tone="bg-white">
          <Drawing img="sun.svg" width={1707} height={1093} alt="Sun and shade around the two buildings of the latest version at 9:00, 13:00 and 17:00 in December, March and June. At 13:00 the garden side is in the sun on all three dates, and at 17:00 it is in the sun in March and June." />
        </Step>

        <Step n={6} title="Same plot, twelve answers" text="This is the latest version. Versions 12, 13 and 14 are where it could go next: more space inside, and less of it spent on hallways. The others are what I tried before." wide tone="bg-[#FAF7F0]">
          <LayoutPicker />
          <h3 className="mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            In the latest version, every home has a garden or a roof
          </h3>
          <p className="mb-6 mt-2 max-w-2xl text-base leading-relaxed text-[#3F3A2F] text-pretty sm:text-lg">
            Each one is at least 50 m² and belongs to one home only. Ground and middle floor apartments have a garden. In the back building, the middle ones go in through theirs, to their own stairs inside. Top floor apartments have the roof.
          </p>
          <Drawing img="gardens.svg" width={1522} height={704} alt="The plot from above with 12 private outdoor spaces: four gardens around each building, and two terraces on each roof." />
        </Step>

        <Step n={7} title="Down to the rooms" text="A layout only works if the homes do. First the back building of the latest version, with every living room on the garden side. Then the apartments in the front block, the new plans for versions 12 to 14, and the 8.4 m house I started with." wide tone="bg-white">
          <BackBuilding />
          <h3 className="mb-4 mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            The front block
          </h3>
          <Drawing img="apartment-plans.svg" width={1790} height={714} alt="Floor plans of the three apartments in a section and the roof terrace, with room names and sizes" minWidth="min-w-[1240px]" />
          <h3 className="mb-4 mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            Versions 12, 13 and 14
          </h3>
          <NewPlans />
          <h3 className="mb-4 mt-12 text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            The house I started with
          </h3>
          <div>
            <Drawing img="floor-plans.svg" width={1150} height={672} alt="Floor plans of the house: ground floor, upper floor and roof terrace, with room names and sizes" minWidth="min-w-[860px]" />
          </div>
        </Step>

        <Step n={8} title="What the plot can hold" text="The zone I’m applying for allows up to about 2,080 m² of built area here. This is how much of it each layout uses, and how much is left inside the homes." wide tone="bg-[#FAF7F0]">
          <div className={frame}>
            <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="All layouts compared, scrolls sideways on a small screen">
              <table className="w-full min-w-[760px] text-left text-base text-[#3F3A2F]">
                <caption className="px-5 pt-5 text-left text-xl font-bold text-[#130F25] sm:px-7 sm:pt-7" style={headFont}>
                  All twelve layouts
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
