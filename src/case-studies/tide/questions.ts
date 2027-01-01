import type { LiveScreen } from './LivePhone';

export type OwnerQuestion = {
  /** The address of its card, as in /tide/build#pay-the-bills */
  id: string;
  ask: string;
  screen: LiveScreen;
  colour: string;
  shipped: string;
  today: string;
  /** What the concept's screen says, for people who can't see it */
  alt: string;
  stats?: { value: string; label: string }[];
  link?: { label: string; href: string };
};

/**
 * What small business owners asked in the research. Keep the wording and the order.
 * Each has what Tide shipped as the answer, and how I'd answer it today. The card has the colour that means the same thing
 * inside the app: sky comes in, green is yours, amber is the tax man's, pink goes out.
 */
export const OWNER_QUESTIONS: OwnerQuestion[] = [
  {
    id: 'get-paid-on-time',
    ask: 'How many outstanding invoices and will I get paid on time?',
    screen: 'invoices',
    colour: '#C6E4FF',
    shipped: 'A list of outstanding invoices, each marked overdue, due or paid.',
    today: 'How many are out, who’s late, and how many should be paid on time. Tap the late one to send a reminder.',
    alt: 'Invoices: five invoices out, one is late.',
  },
  {
    id: 'enough-money',
    ask: 'Will I have enough money?',
    screen: 'cashflow',
    colour: '#BDEED5',
    shipped: 'Money in and out by month, with the balance we projected.',
    today: 'What’s left each week for the next 90 days, and the first day you’d be short. The switch shows what changes if the late customer pays.',
    alt: 'Cash flow: £721 short on 29 January.',
    link: { label: 'Try the shipped prototype', href: 'https://tide-mocks.netlify.app/cash-flow' },
  },
  {
    id: 'set-aside-for-tax',
    ask: 'How much should I set aside for taxes?',
    screen: 'taxes',
    colour: '#FFDC8F',
    shipped: 'A running estimate for each tax, money put aside automatically, and filing in plain English.',
    today: 'How much is put aside, how much is still to go, and what to keep from every £1 you’re paid.',
    alt: 'Taxes: £2,840 put aside, £2,267 to go.',
    stats: [
      { value: '£4M', label: 'a year from tax, and 20% of sign-ups' },
      { value: '92%', label: 'of tax customers stayed' },
      { value: '87%', label: 'felt more in control of their taxes' },
    ],
  },
  {
    id: 'pay-the-bills',
    ask: 'Can I pay the bills and meet obligations?',
    screen: 'bills',
    colour: '#FAC5DC',
    shipped: 'The total of your bills: overdue, due and paid.',
    today: 'Every bill until pay day, in the order it goes out, with wages and HMRC in the same pile. The line is where your money ends.',
    alt: 'Bills: you can pay 9 of 10 bills.',
  },
  {
    id: 'needs-my-attention',
    ask: 'What needs my attention?',
    screen: 'admin',
    colour: '#D9CFFF',
    shipped: 'A task list with what’s overdue and what’s due this month.',
    today: 'A checklist of four jobs for this week, the most urgent first. Do it now, or move it to Monday.',
    alt: 'Admin: chase Moss & Field, then HMRC, an invoice and receipts.',
  },
];
