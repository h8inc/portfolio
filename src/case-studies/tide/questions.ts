import type { LiveScreen } from './LivePhone';

/** What you get for free, and what you pay for */
export type Plans = { free: string; paid?: string };

export type OwnerQuestion = {
  /** The address of its card, as in /tide/build#pay-the-bills */
  id: string;
  ask: string;
  screen: LiveScreen;
  colour: string;
  /** The answer on its live screen, and something to tap there */
  answer: string;
  /** Left out when there's nothing to turn over to */
  shipped?: string;
  /** What to tap on the screen that shipped */
  tap?: string;
  plans?: { today: Plans; shipped: Plans };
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
    answer: 'Five are out. £18,190 is due and £3,840 is late. Tap Send a reminder.',
    shipped: 'A list of outstanding invoices, each marked overdue, due or paid.',
    today: 'What’s collected, what’s due and what’s late, in pounds. Under it are the invoices themselves, the late one first, with a reminder next to it.',
    alt: 'Invoices: you’re owed £22,030, and Moss & Field is late.',
  },
  {
    id: 'enough-money',
    ask: 'Will I have enough money?',
    screen: 'cashflow',
    colour: '#BDEED5',
    answer: 'Until 29 January. Then the main account is £721 short, with £2,840 in the tax account. Tap Main or Tax to see each one.',
    shipped: 'Two trackers: money in and out by month, and the balance ahead.',
    tap: 'Tap Balance tracker to see where it’s going.',
    today: 'What’s in each account today, and what will be in it each week for the next 90 days. The switch shows what changes if the late customer pays.',
    alt: 'Cash flow: enough until 29 January.',
    link: { label: 'Try the shipped prototype', href: 'https://tide-mocks.netlify.app/cash-flow' },
  },
  {
    id: 'set-aside-for-tax',
    ask: 'How much should I set aside for taxes?',
    screen: 'taxes',
    colour: '#FFDC8F',
    answer: '£5,107 by 7 March. Put £1,257 in today, or tap 15% of each payment to add it as you’re paid.',
    shipped: 'A running estimate for each tax, money put aside automatically, and filing in plain English.',
    tap: 'Tap Start free trial to see the paid side.',
    plans: {
      today: { free: 'You put the money in yourself.', paid: 'A share of each payment goes in by itself. £19.99 + VAT a month.' },
      shipped: { free: 'The estimate, and when it’s due.', paid: 'The breakdown, filing VAT, and an account for the money.' },
    },
    today: 'A jar for each tax: what’s in it, what’s still to go, and what you can spare today. Or a share of each payment goes in, and you see how the next one is split.',
    alt: 'Taxes: £5,107 to put aside by 7 March.',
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
    answer: 'Nine of the ten. Tap a bill to see when it goes out.',
    shipped: 'The total of your bills: overdue, due and paid.',
    today: 'Every bill until pay day, in the order it goes out, with wages and HMRC in the same pile. The line is where your money ends.',
    alt: 'Bills: you can pay 9 of 10 bills.',
  },
  {
    id: 'needs-my-attention',
    ask: 'What needs my attention?',
    screen: 'admin',
    colour: '#D9CFFF',
    answer: 'Chase Moss & Field first. Send the reminder, then do the next job.',
    shipped: 'A task list with what’s overdue and what’s due this month.',
    today: 'A checklist of four jobs for this week, the most urgent first. Do it now, or move it to Monday.',
    alt: 'Admin: chase Moss & Field, then HMRC, an invoice and receipts.',
  },
];

/**
 * The questions about the numbers themselves. Insights answered them, and they're a set of their own, next to the five above.
 */
export const INSIGHT_QUESTIONS: OwnerQuestion[] = [
  {
    id: 'profit-or-loss',
    ask: 'Am I profitable?',
    screen: 'insights',
    colour: '#BDEED5',
    answer: 'Yes. £2,879 in December, £1,914 more than in November. Tap Year to see it next to last year.',
    shipped: 'Balance, profit, revenue and expenses, each in its own card.',
    tap: 'Tap Start free trial to see the paid side.',
    plans: {
      today: { free: 'Everything on this screen.' },
      shipped: { free: 'The number.', paid: 'The breakdown behind it.' },
    },
    today: 'Net profit first, then what changed. When costs are higher than sales, it turns red and drops below the line.',
    alt: 'Insights: £2,879 net profit in December.',
    stats: [{ value: '14% → 8%', label: 'churn, helped by insights' }],
  },
  {
    id: 'expenses-up-or-down',
    ask: 'Are my expenses trending up or down?',
    screen: 'costs',
    colour: '#FAC5DC',
    answer: 'Down £1,274 in a month, with less timber to buy. Up £3,006 in a year. Tap Year to see why.',
    shipped: 'Expenses by month, next to last year and the budget.',
    today: 'Up or down in one line, then why. Each cost has a bar for then and a bar for now, and what changed the most comes first.',
    alt: 'Costs: down £1,274 in a month.',
  },
  {
    id: 'sales-up-or-down',
    ask: 'Are my sales trending up or down?',
    screen: 'sales',
    colour: '#C6E4FF',
    answer: 'Up £640 in a month. Priory School bought more, and Moss & Field bought less.',
    shipped: 'Revenue by month, next to last year and the budget.',
    today: 'Who bought more and who bought less, next to the month, the quarter or the year before.',
    alt: 'Sales: up £640 in a month.',
  },
  {
    id: 'each-pound',
    ask: 'Where does each £1 go?',
    screen: 'analysis',
    colour: '#FFDC8F',
    answer: 'You keep 11p of it. Wages take 46p, and materials 20p. Tap a part, or see what charging 5% more would do.',
    today: 'A hundred pennies, one for each penny you were paid. The switch shows how many you’d keep if you charged 5% more.',
    alt: 'Analysis: you keep 11p of every £1.',
  },
];
