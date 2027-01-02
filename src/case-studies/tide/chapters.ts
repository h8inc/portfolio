/** The chapters of the Tide case. Each lives at one address; Design and Growth show the same work. */
export type TideChapter = {
  id: 'build' | 'grow' | 'acquire';
  href: string;
  name: string;
  title: string;
  years: string;
  stat: string;
  statLabel: string;
  summary: string;
  /** One or two sentences under the title of the chapter's own page */
  intro: string;
  /** The same in fewer words for phones, so the first screen of the work shows right away */
  introShort?: string;
  /** Meta description of the chapter's own page */
  description: string;
  /** The screen on the chapter's card, as it shipped and as I'd do it today. Both are in public/tide-today/questions. */
  screen?: 'insights' | 'admin';
};

/**
 * Company Formation is still being written: it shows on the local dev site and is left out of the published one.
 * Set this to true to publish its chapter, cards, timeline link and /growth section.
 */
export const SHOW_ACQUIRE: boolean = import.meta.env.DEV;

const ALL_CHAPTERS: TideChapter[] = [
  {
    id: 'build',
    href: '/tide/build',
    name: 'Build',
    title: 'An accounting product from 0 to 1',
    years: '2023 → 2024',
    stat: '£0 → £18–20M',
    statLabel: 'a year from the whole Admin tab by 2026',
    summary: 'One bookkeeping feature became a full product: insights, tax estimates, saving and filing.',
    intro: 'When I joined Tide there was one bookkeeping feature and no revenue. After 50+ interviews, five questions became the brief.',
    introShort: '50+ interviews, five questions to answer.',
    description:
      'How I took Tide’s accounting product from a single bookkeeping feature to an Admin tab earning £18–20M a year: insights, tax estimates, saving and filing.',
    screen: 'insights'
  },
  {
    id: 'grow',
    href: '/tide/grow',
    name: 'Grow',
    title: 'Show the value first, ask the questions later',
    years: '2024 → 2025',
    stat: '0.95% → 22.2%',
    statLabel: 'accounting sign-up rate',
    summary: 'Going freemium, then rebuilding the Admin tab to hold seven products.',
    intro: 'The product was good, but almost nobody got far enough to see it. I moved the useful parts to the front and the questions to the end.',
    description: 'How Tide’s accounting sign-up rate went from 0.95% to 22.2% by showing value before asking questions.',
    screen: 'admin'
  },
  {
    id: 'acquire',
    href: '/tide/acquire',
    name: 'Acquire',
    title: 'Meet companies on the day they form',
    years: '2025 → 2026',
    stat: '+76%',
    statLabel: 'companies formed each month',
    summary: 'Company Formation brings new businesses in, then Tide banks them and sells them more.',
    intro: 'Every business needs a bank account right after it’s registered. Company Formation puts Tide there first, which makes it Tide’s biggest source of new customers.',
    description: 'How I redesigned Company Formation, Tide’s biggest source of new customers: +76% companies formed each month.'
  }
];

/** The chapters visitors can see. */
export const TIDE_CHAPTERS = ALL_CHAPTERS.filter((c) => c.id !== 'acquire' || SHOW_ACQUIRE);

export const chapterById = (id: TideChapter['id']) => ALL_CHAPTERS.find((c) => c.id === id)!;
