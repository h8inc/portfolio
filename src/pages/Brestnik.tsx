import { useState, type ReactNode } from 'react';
import { FileText, Mail, Plane } from 'lucide-react';
import { BrestnikHomes } from '../components/BrestnikHomes';
import { BrestnikMap } from '../components/BrestnikMap';
import { Footer } from '../components/Footer';
import figures from '../data/brestnik-figures.json';
import homes from '../data/brestnik-homes.json';
import { typography } from '../design/typography';
import { buttonFontFamily, buttonStyles } from '../lib/button-styles';
import { trackOutboundLink } from '../lib/analytics';
import { usePageMeta } from '../lib/use-page-meta';
import { emailUrl } from '../lib/contact';

const headFont = { fontFamily: 'Aeonik Extended' } as const;
const IMG = '/assets/brestnik';
const INVEST_URL = emailUrl('Investing in Brestnik');
const frame = 'overflow-hidden rounded-[1.75rem] border-[3px] border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]';

/** Net area of an average home, to the nearest ten. */
const tens = (id: 'v12' | 'v14') => Math.round(figures[id].net / figures[id].homes / 10) * 10;

/* Copy and pictures of the first two sections. Pictures live in public/assets/brestnik; the first one is shown at full width. */
const CONCEPT = {
  title: 'The concept',
  text: 'A house is out of reach for most families. An apartment leaves them without their own space outdoors. This is the in-between: more space and your own place outside, without breaking the bank.',
  points: [
    // One idea each: outside, the way in, inside, the place. Sizes are the ones on the plans of versions 12 to 14: gardens of 50 to 129 m², roof terraces of 98 and 122 m²
    { name: 'A garden or a roof terrace', text: 'Ground and middle floor homes have a private garden of 50 to 130 m², easy to look after, with space for the kids and the dog. Top floor homes have a private roof terrace instead, about 100 to 120 m².' },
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

/** `kind` is what would be built, `tag` is what sets it apart from the others. */
type Layout = { id: LayoutId; tag: string; kind: string; note: string; img: string; width: number; height: number };

/** Section 3: these have a plan of every floor. The first three are the latest, and have every home drawn with its garden. */
const LATEST = ['v12', 'v13', 'v14'];
type LatestId = keyof typeof homes;
const isLatest = (id: LayoutId): id is LatestId => LATEST.includes(id);
const MAIN = [
  { id: 'v12', tag: 'Version 12: cars can turn', kind: '2 apartment buildings', note: 'The back building is a little narrower than the front one, so cars can turn around at the end of the lane. The apartments sit three on top of each other, each on one level with its own front door and stairs.', img: 'layout-v12.svg', width: 1522, height: 704 },
  { id: 'v13', tag: 'Version 13: one has a wing', kind: '2 apartment buildings', note: 'The back building gets a wing towards the front one. The ground and middle apartments on that side gain a fourth bedroom, and the top one a terrace outside its living room. Green space only just passes.', img: 'layout-v13.svg', width: 1522, height: 704 },
  { id: 'v14', tag: 'Version 14: both full size', kind: '2 apartment buildings', note: 'The front building twice, so all 12 homes are big. It has the most space inside of the three, but no room for a car to turn. Cars would have to reverse out of the lane, and the municipality would have to agree to that.', img: 'layout-v14.svg', width: 1522, height: 704 },
  { id: 'mix-10', tag: 'Apartments and houses', kind: '2 buildings + 4 houses', note: 'The twin buildings stand by the road. Each has an apartment with a garden on the ground floor, and two maisonettes above it with their own entrances. The four town houses are next to them in the same row, each with its own garden.', img: 'layout-mix-10.svg', width: 2150, height: 1008 },
  { id: 'houses-7', tag: 'Only houses, 7.2 m wide', kind: '7 town houses', note: 'One more house than the row of 6. Each one is narrower and its garden is smaller.', img: 'layout-houses-7.svg', width: 2150, height: 1008 },
  { id: 'houses-6', tag: 'Only houses, 8.4 m wide', kind: '6 town houses', note: 'Where I started: the widest rooms and the most garden, but the fewest homes.', img: 'layout-houses-6.svg', width: 2150, height: 1008 }
] as const satisfies Layout[];
type MainId = (typeof MAIN)[number]['id'];

/** Section 7: the other layouts, as site plans only. */
const OTHER: Layout[] = [
  { id: 'mix-11', tag: 'Own stairs for everyone', kind: '3 buildings + 2 houses', note: 'Every apartment gets its own stairs, and there is still green space to spare.', img: 'layout-mix-11.svg', width: 2150, height: 1008 },
  { id: 'mix-13', tag: 'Two-floor apartments', kind: '4 buildings + 1 house', note: 'Two-floor apartments sit above a garden flat. Green space only just passes.', img: 'layout-mix-13.svg', width: 2150, height: 1008 },
  { id: 'mix-13-own', tag: 'Own stairs for everyone', kind: '4 buildings + 1 house', note: 'Every apartment has its own front door. No shared hallways.', img: 'layout-mix-13-own.svg', width: 2150, height: 1008 },
  { id: 'mix-16', tag: 'The most homes', kind: '5 buildings + 1 house', note: 'The most homes, and the smallest ones. Green space and parking are both at the limit.', img: 'layout-mix-16.svg', width: 2150, height: 1008 },
  { id: 'blocks-12', tag: 'Before version 12', kind: '2 apartment buildings', note: 'As big as version 14, with more space spent on hallways. There is no room for a car to turn here either. Each apartment has its own front door and stairs, and at least 50 m² outside: a garden, or the whole roof on the top floor.', img: 'blocks-12.svg', width: 1522, height: 704 }
];

/** Every home of versions 12 to 14 with its garden, in one file, for people here who read plans in Bulgarian. */
function DrawingsPdf() {
  return (
    <a href={`${IMG}/versions-12-14-bg.pdf`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 text-base font-medium text-[#130F25] underline">
      <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
      Versions 12 to 14, every home with its garden, in Bulgarian (PDF)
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

/** The layouts to pick from. Each button says what would be built, how many homes that is and how much built area. */
function Picker<T extends Layout>({ label, layouts, id, onPick }: { label: string; layouts: readonly T[]; id: T['id']; onPick: (id: T['id']) => void }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3" role="group" aria-label={label}>
      {layouts.map((x) => {
        const on = x.id === id;
        const f = figures[x.id];
        return (
          <button key={x.id} type="button" aria-pressed={on} onClick={() => onPick(x.id)} className={`flex cursor-pointer flex-col items-start rounded-2xl border-2 border-black px-3 py-3 text-left sm:px-4 ${on ? 'bg-[#130F25] text-white' : 'bg-white text-[#130F25] hover:bg-[#EDEAE4]'}`}>
            <span className={`text-sm ${on ? 'text-white/80' : 'text-[#5f5a4f]'}`}>{x.tag}</span>
            <span className="mt-0.5 text-base font-bold sm:text-lg" style={headFont}>{x.kind}</span>
            <span className="mt-auto flex flex-wrap gap-x-3 pt-2 text-sm font-medium sm:text-base">
              <span className="whitespace-nowrap">{f.homes} homes</span>
              <span className="whitespace-nowrap">РЗП {num(f.gross)} m²</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const FLOORS = [
  { id: 'plot', name: 'Whole plot' },
  { id: 'homes', name: 'Each home' },
  { id: 'ground', name: 'Ground floor' },
  { id: 'middle', name: 'Middle floor' },
  { id: 'top', name: 'Top floor' },
  { id: 'roof', name: 'Roof' }
] as const;
type Floor = Exclude<(typeof FLOORS)[number]['id'], 'plot' | 'homes'>;
type Building = { name: string; img: string; /** the drawing of the roof, when it is not called that */ roof?: string; width?: number; height: number; notes: Partial<Record<Floor, string>> };

const FRONT: Building = {
  name: 'Front building', img: 'front-new', height: 1100,
  notes: {
    ground: 'Two apartments with three bedrooms each, open to their gardens. The other doors lead up to the middle and top apartments. The middle ones have a winter garden by their front door.',
    middle: 'Two apartments with three bedrooms, a study and two bathrooms each. The balcony has a solid parapet with plants, so you look out from it and not down into the garden below.',
    top: 'Two apartments with four bedrooms, a study and two bathrooms each, a balcony, and stairs up to the roof.',
    roof: 'A private terrace for each top apartment, with its own stairs.'
  }
};
/** The buildings of each version, the one by the road first. */
const BUILDINGS: Record<MainId, Building[]> = {
  v12: [FRONT, {
    name: 'Back building', img: 'back-v12', height: 960,
    notes: {
      ground: 'Two apartments with three bedrooms each, open to their gardens. The doors in the middle lead up to the top apartments, and the ones on the sides to the middle apartments.',
      middle: 'Two apartments with three bedrooms each. The living room gets light from two sides, with a big window to the home’s own garden.',
      top: 'Two apartments with three bedrooms and a study each, and stairs up to the roof.',
      roof: 'A private terrace for each top apartment, with its own stairs.'
    }
  }],
  v13: [FRONT, {
    name: 'Back building, with the wing', img: 'back-v13', height: 960,
    notes: {
      ground: 'The wing is on the left. It gives the ground apartment there a fourth bedroom, and the middle one a winter garden by its front door.',
      middle: 'In the wing, the middle apartment gets a fourth bedroom, a study and a bigger living room. Both living rooms have a big window to the home’s own garden.',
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
  }],
  'houses-7': [{
    name: 'Houses 4 to 7', img: 'houses-7', roof: 'houses-7-top', width: 989, height: 744,
    notes: {
      ground: 'One open living space of about 50 m², a study by the front door, and a garden behind. Houses 1 to 3 have the same rooms.',
      middle: 'Three bedrooms and two bathrooms in each house. Houses 1 to 3 have the same rooms.',
      roof: 'A winter garden and a terrace with a pergola on every house.'
    }
  }],
  'houses-6': [{
    name: 'Houses 4 to 6', img: 'houses-6', roof: 'houses-6-top', width: 867, height: 744,
    notes: {
      ground: 'One open living space of about 45 m², a study by the front door, and a garden behind. Houses 1 to 3 have the same rooms.',
      middle: 'Three bedrooms and two bathrooms in each house. Houses 1 to 3 have the same rooms.',
      roof: 'A winter garden and a terrace with a pergola on every house.'
    }
  }]
};

/** The houses have two floors, and next to the twin buildings their roof is on the drawing of the top floor. */
const floorsOf = (id: MainId): { id: (typeof FLOORS)[number]['id']; name: string }[] => {
  if (id === 'mix-10') return FLOORS.filter((x) => x.id !== 'roof' && x.id !== 'homes').map((x) => (x.id === 'top' ? { ...x, name: 'Top floor and roofs' } : x));
  if (id === 'houses-6' || id === 'houses-7') return FLOORS.filter((x) => x.id !== 'top' && x.id !== 'homes').map((x) => (x.id === 'middle' ? { ...x, name: 'Upper floor' } : x));
  return [...FLOORS];
};

const FLOOR_COLOR = { ground: '#A9D18E', middle: '#EBD66B', top: '#DDB9E6' };
const FLOOR_NAME = { ground: 'Ground floor', middle: 'Middle floor', top: 'Top floor' };
type HomeFloor = keyof typeof FLOOR_COLOR;
const homesOf = (id: LatestId, floor: HomeFloor) => homes[id].filter((x) => x.floor === floor);
const outsideRange = (id: LatestId, floor: HomeFloor) => {
  const all = homesOf(id, floor).map((x) => x.outside);
  const [a, b] = [Math.min(...all), Math.max(...all)];
  return a === b ? `${a} m²` : `${a} to ${b} m²`;
};

function Legend({ items }: { items: { color: string; name: string; text?: string }[] }) {
  return (
    <ul className={`grid gap-x-8 gap-y-4 px-5 pb-5 sm:grid-cols-2 sm:px-6 ${items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((x) => (
        <li key={x.name} className="flex gap-3 text-base leading-relaxed text-[#3F3A2F]">
          <span className="mt-1 h-5 w-5 shrink-0 rounded border border-black/20" style={{ backgroundColor: x.color }} aria-hidden="true" />
          <span>
            <strong className="text-[#130F25]">{x.name}</strong>
            {x.text && <span className="block">{x.text}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Whose garden is whose, under the plan of the whole plot. */
function Gardens({ id }: { id: LatestId }) {
  return (
    <Legend
      items={[
        { color: FLOOR_COLOR.ground, name: 'Ground floor homes', text: `A garden of ${outsideRange(id, 'ground')}, outside the living room.` },
        { color: FLOOR_COLOR.middle, name: 'Middle floor homes', text: `A garden of ${outsideRange(id, 'middle')}, by their own front door.` },
        { color: FLOOR_COLOR.top, name: 'Top floor homes', text: `No garden on the ground. They have the whole roof above them, ${outsideRange(id, 'top')}.` }
      ]}
    />
  );
}

const LOOKS = [
  { color: '#E9B07A', name: 'Into its own garden' },
  { color: '#ABABAB', name: 'Over the lane or the shared path' },
  { color: '#1F5F8B', name: 'Over the garden below', text: 'A sill of 1.25 m, or a solid parapet with plants. You look out, not down.' },
  { color: '#9CC3DC', name: 'Frosted glass', text: 'Bathrooms and wardrobes.' }
];

/** What the middle floor can see of the garden under it. */
function Sight({ id }: { id: LatestId }) {
  const most = Math.max(...homes[id].map((x) => x.seen));
  return (
    <div>
      <div className="px-5 pt-6 sm:px-6">
        <h3 className="text-lg font-bold text-[#130F25] sm:text-xl" style={headFont}>
          What you see from the middle floor
        </h3>
        <p className="mt-1 max-w-3xl text-base leading-relaxed text-[#3F3A2F]">
          Standing right at a window or at the parapet, you see at most {most}% of the garden below. With low sills and a glass railing it would be about 80%. The top floor and the other building are not counted.
        </p>
      </div>
      <Plan img="sight-front.svg" width={1190} height={400} alt="Two sections through the balcony of the front building. With a glass railing the garden below is in full view. With a solid parapet with plants the view goes out over it." />
      {id !== 'v14' && <Plan img="sight-back.svg" width={1190} height={400} alt="Two sections through the garden side windows of the back building. With a low sill the garden below is in view. With a sill of 1.25 metres the view goes out over it." />}
    </div>
  );
}

/** One home at a time, drawn together with its garden or its roof terrace. */
function EachHome({ id }: { id: LatestId }) {
  const [no, setNo] = useState(1);
  const h = homes[id].find((x) => x.no === no)!;
  const floor = h.floor as HomeFloor;
  const building = id === 'v14' ? (h.building === 'front' ? 'First building from the road' : 'Second building') : h.building === 'front' ? 'Front building' : 'Back building';
  const outside = `${h.outside} m² ${floor === 'top' ? 'roof terrace' : 'garden'}`;
  const facts = [
    ['Bedrooms', h.study ? `${h.beds} and a study` : String(h.beds)],
    ['Inside', `${h.net} m²`],
    [floor === 'top' ? 'Roof terrace' : 'Garden', `${h.outside} m²`],
    ...(h.balcony ? [['Balcony', '8 m²']] : [])
  ];
  const file = `${IMG}/home-${id}-${no}`;
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 p-5 sm:grid-cols-6 sm:p-6" role="group" aria-label="Choose a home">
        {homes[id].map((x) => (
          <button key={x.no} type="button" aria-pressed={x.no === no} onClick={() => setNo(x.no)} className={`flex min-h-12 cursor-pointer flex-col items-start rounded-xl border-2 border-black px-2 py-2 text-left sm:px-3 ${x.no === no ? 'bg-[#130F25] text-white' : 'bg-white text-[#130F25] hover:bg-[#EDEAE4]'}`}>
            <span className="flex items-center gap-1 whitespace-nowrap text-[13px] font-bold sm:gap-2 sm:text-base" style={headFont}>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full sm:h-3 sm:w-3 border border-black/20" style={{ backgroundColor: FLOOR_COLOR[x.floor as HomeFloor] }} aria-hidden="true" />
              Home {x.no}
            </span>
            <span className={`whitespace-nowrap text-xs sm:text-sm ${x.no === no ? 'text-white/80' : 'text-[#5f5a4f]'}`}>
              {x.outside} m² {x.floor === 'top' ? 'roof' : 'garden'}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 border-t-2 border-black/10 px-5 pt-4 sm:px-6">
        <div>
          <h3 className="text-xl font-bold text-[#130F25] sm:text-2xl" style={headFont}>
            Home {no}, {FLOOR_NAME[floor].toLowerCase()}
          </h3>
          <p className="text-base text-[#5f5a4f]">{building}</p>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-[#5f5a4f]">{k}</dt>
              <dd className="text-lg font-bold text-[#130F25]" style={headFont}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {/* the whole home fits on one screen; a wide plan takes the full row and the text goes under it, a square one leaves room beside it */}
      <div className="flex flex-wrap items-start gap-x-8 gap-y-5 p-5 sm:p-6">
        <div className="max-w-full max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:max-w-none">
          <picture key={`${id}-${no}`}>
            <source media="(max-width: 767px)" srcSet={`${file}-phone.svg`} width={h.phone[0]} height={h.phone[1]} />
            <img src={`${file}.svg`} width={h.width} height={h.height} alt={`Plan of home ${no}, ${FLOOR_NAME[floor].toLowerCase()}, with its ${outside}`} className="h-auto max-w-full max-md:mx-auto max-md:block max-md:w-full max-md:max-w-[440px]" />
          </picture>
        </div>
        <div className="flex min-w-[min(100%,300px)] flex-1 flex-wrap items-start gap-x-10 gap-y-5">
          <div className="min-w-[min(100%,280px)] max-w-2xl flex-1 space-y-3 text-base leading-relaxed text-[#3F3A2F]">
            {floor === 'ground' && <p>You walk out of the living room into the garden. The windows of the home above have high sills on this side, so from there you see at most {h.seen}% of it.</p>}
            {floor === 'middle' && (
              <>
                <p>
                  The garden is by its own front door, down its own stairs.{h.winter ? ' A winter garden next to the door opens to it.' : ''}
                </p>
                <p>
                  The orange windows look into it, and the grey ones over the lane or the shared path. Blue is a {h.balcony ? 'solid parapet or a high sill' : 'high sill'} over the garden of the home below.
                </p>
              </>
            )}
            {floor === 'top' && <p>There is no garden on the ground. The stairs go on up to the roof, and all of it is this home’s terrace.</p>}
            <p className="text-sm text-[#5f5a4f]">
              Only this home uses its {floor === 'top' ? 'roof terrace' : 'garden'}.{h.stairs ? ` Of the ${h.net} m² inside, ${h.stairs} m² are its own stairs.` : ''}
            </p>
            <a href={`${file}.svg`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-medium text-[#130F25] underline underline-offset-4">
              Open the plan on its own
            </a>
          </div>
          {floor === 'middle' && (
            <figure className="w-full max-w-[320px]">
              <figcaption className="text-sm font-medium text-[#130F25]">Downstairs, by the garden</figcaption>
              <img src={`${file}-door.svg`} loading="lazy" alt={`The front door of home ${no} on the ground floor, next to its garden`} className="mt-2 h-auto w-full rounded-xl border-2 border-black" />
            </figure>
          )}
        </div>
      </div>
    </div>
  );
}

/** Pick a layout, then the whole plot, one home, or one floor of all its buildings. */
function FloorPlans() {
  const [id, setId] = useState<MainId>('v12');
  const [picked, setFloor] = useState<(typeof FLOORS)[number]['id']>('plot');
  const l = MAIN.find((x) => x.id === id)!;
  const floors = floorsOf(id);
  // coming from a layout with a floor that this one does not have: its highest floor
  const floor = floors.some((x) => x.id === picked) ? picked : floors[floors.length - 1].id;
  const f = figures[id];
  return (
    <>
      <Picker label="Choose a layout" layouts={MAIN} id={id} onPick={setId} />
      <div className={frame}>
        <div className="flex flex-wrap gap-x-6 border-b-[3px] border-black px-5 sm:px-6" role="group" aria-label={`Choose a floor of ${l.kind}, ${f.homes} homes`}>
          {floors.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === floor}
              onClick={() => setFloor(x.id)}
              className={`min-h-12 cursor-pointer border-b-4 pt-1 text-base font-medium ${x.id === floor ? 'border-[#FF6B00] text-[#130F25]' : 'border-transparent text-[#5f5a4f] hover:text-[#130F25]'}`}
            >
              {x.name}
            </button>
          ))}
        </div>
        {floor === 'plot' ? (
          <>
            <Plan img={l.img} width={l.width} height={l.height} alt={`Site plan: ${l.kind}, ${f.homes} homes`} />
            <p className="px-5 pb-5 text-base leading-relaxed text-[#3F3A2F] sm:px-6">
              <strong className="text-[#130F25]">{l.kind}.</strong> {l.note}
            </p>
            {isLatest(id) && <Gardens id={id} />}
          </>
        ) : floor === 'homes' ? (
          isLatest(id) && <EachHome id={id} />
        ) : (
          <div className="divide-y-2 divide-black/10">
            {floor === 'middle' && isLatest(id) && (
              <div>
                <div className="px-5 pt-6 sm:px-6">
                  <h3 className="text-lg font-bold text-[#130F25] sm:text-xl" style={headFont}>
                    Where the windows look
                  </h3>
                  <p className="mt-1 max-w-3xl text-base leading-relaxed text-[#3F3A2F]">Middle floor homes look into their own garden or over the lane. On the side of the garden below, high sills and a solid parapet turn the view outwards.</p>
                </div>
                <Plan img={`windows-${id}.svg`} width={1522} height={704} alt="The plot with the middle floor of both buildings. Arrows show which windows look into the home’s own garden and which over the lane. Bars mark the high sills and parapets over the gardens of the ground floor homes." />
                <Legend items={LOOKS} />
              </div>
            )}
            {BUILDINGS[id].map((b) => (
              <div key={b.img}>
                <div className="px-5 pt-6 sm:px-6">
                  <h3 className="text-lg font-bold text-[#130F25] sm:text-xl" style={headFont}>
                    {b.name}
                  </h3>
                  <p className="mt-1 text-base leading-relaxed text-[#3F3A2F]">{b.notes[floor]}</p>
                </div>
                <Plan img={`${floor === 'roof' && b.roof ? b.roof : `${b.img}-${floor}`}.svg`} width={b.width ?? 1270} height={b.height} alt={`Floor plan: ${l.kind}, ${b.name.toLowerCase()}, ${floors.find((x) => x.id === floor)!.name.toLowerCase()}`} minWidth={b.width === 706 ? 'min-w-[720px]' : 'min-w-[980px]'} />
              </div>
            ))}
            {floor === 'middle' && isLatest(id) && <Sight id={id} />}
          </div>
        )}
        <Figures id={id} />
      </div>
      {isLatest(id) && (
        <div className="mt-4">
          <DrawingsPdf />
        </div>
      )}
    </>
  );
}

/** The other layouts, one site plan at a time. */
function OtherPlans() {
  const [id, setId] = useState<LayoutId>(OTHER[0].id);
  const l = OTHER.find((x) => x.id === id)!;
  return (
    <>
      <Picker label="Choose another layout" layouts={OTHER} id={id} onPick={setId} />
      <Drawing img={l.img} width={l.width} height={l.height} alt={`Site plan: ${l.kind}, ${figures[id].homes} homes`}>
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
    'Brestnik: from farmland to homes — Nasko Terziev Jr.',
    'I bought farmland near Plovdiv, Bulgaria, and I’m developing it into homes: rezoning, constraints, site layouts and floor plans.'
  );
  return (
    <>
      <main>
        <h1 className="sr-only">From farmland to homes</h1>
        <BrestnikMap />
        <BrestnikHomes />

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
            {LOOK.pictures.map((v, i) => {
              const whole = i % 3 === 0 || (i % 3 === 1 && i === LOOK.pictures.length - 1); // the full width of the page, not half of it
              return (
                <img key={v.img} src={`${IMG}/${v.img}`} srcSet={`${IMG}/${v.img.replace('.webp', '-s.webp')} 1200w, ${IMG}/${v.img} 1920w`} sizes={whole ? '(min-width: 1280px) 1200px, 94vw' : '(min-width: 1280px) 590px, (min-width: 768px) 47vw, 94vw'} width={1920} height={1080} loading="lazy" alt={v.alt} className={`aspect-video h-auto w-full object-cover ${whole ? 'md:col-span-2' : ''} ${frame}`} />
              );
            })}
          </div>
          <p className="mt-5 text-sm text-[#5f5a4f]">{LOOK.note}</p>
        </Step>

        <InvestStrip />

        <Step n={3} title="The plans, floor by floor" text="Only apartments, only houses, or both. Versions 12, 13 and 14 are the latest, with every home drawn together with its garden or roof terrace. Pick a layout, then a floor or one home. РЗП is the total built area." wide tone="bg-white">
          <FloorPlans />
        </Step>

        <Step n={4} title="An empty plot" text="1,800 m² of farmland near Plovdiv. Nobody can build on farmland, so I’m taking it through rezoning. The road to it is a municipal project, in planning right now. The map and the pictures show it already paved." tone="bg-[#FAF7F0]">
          <img src={`${IMG}/plot.svg`} width={886} height={390} loading="lazy" alt="The empty plot, 62.7 by 28.7 metres, next to a road" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={5} title="What the rules leave" text="Take away the strip for the road, the distances to the neighbours and a lane to drive in on. What’s left is where homes can go. At least 40% of the plot also has to stay green." tone="bg-white">
          <img src={`${IMG}/limits.svg`} width={886} height={390} loading="lazy" alt="The same plot with the road strip, boundary distances and lane marked, leaving one area to build in" className={`h-auto w-full ${frame}`} />
        </Step>

        <Step n={6} title="Where the sun falls" text="This is version 12, one of the three latest, with a block in front and a building behind. The gap between them lets the sun reach the homes at the back, and from midday on it comes in from the garden side." wide tone="bg-[#FAF7F0]">
          <Drawing img="sun.svg" width={1707} height={1093} alt="Sun and shade around the two buildings of version 12 at 9:00, 13:00 and 17:00 in December, March and June. At 13:00 the garden side is in the sun on all three dates, and at 17:00 it is in the sun in March and June." />
        </Step>

        <Step n={7} title="What else I tried" text="Five more layouts, mostly small apartment buildings with one or two houses." wide tone="bg-white">
          <OtherPlans />
        </Step>

        <Step n={8} title="What the plot can hold" text="The zone I’m applying for allows up to about 2,080 m² of built area here. This is how much of it each layout uses, and how much is left inside the homes." wide tone="bg-[#FAF7F0]">
          <div className={frame}>
            <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="All layouts compared, scrolls sideways on a small screen">
              <table className="w-full min-w-[860px] text-left text-base text-[#3F3A2F]">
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
                  {[...MAIN, ...OTHER].map(({ id, kind, tag }) => {
                    const f = figures[id];
                    const cells = [f.homes, `${num(f.gross)} m²`, netArea(id), `${Math.round(f.net / f.homes)} m²`, `${f.green.toFixed(1)}%`, f.parking];
                    return (
                      <tr key={id} className={LATEST.includes(id) ? 'bg-[#FFE9DB]' : ''}>
                        <th scope="row" className="whitespace-nowrap px-3 py-3 pl-5 font-bold text-[#130F25] sm:pl-7">
                          {kind}
                          <span className="block text-sm font-normal text-[#5f5a4f]">{tag}</span>
                        </th>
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
