import type { LiveScreen } from './LivePhone';

/** A picture of a screen that shipped, with the spots on it that open another one of its pictures */
export type ShippedPicture = {
  src: string;
  /** What it says, for people who can't see it */
  alt: string;
  taps?: { label: string; to: number; /** Left, top, width and height, in % of the picture */ box: [number, number, number, number] }[];
};

const BACK: [number, number, number, number] = [2, 7.2, 14, 5.6];

/** The shipped screens with more than one state. The first one shows first. */
export const SHIPPED: Partial<Record<LiveScreen, ShippedPicture[]>> = {
  cashflow: [
    {
      src: 'cashflow-shipped',
      alt: 'Cash flow as it shipped, with the Activity tracker open: money in and out by month.',
      taps: [{ label: 'Balance tracker', to: 1, box: [50, 33.6, 42, 4.1] }],
    },
    {
      src: 'cashflow-shipped-balance',
      alt: 'The Balance tracker: £10,236.91 on 7 August, and £1,223.22 predicted for September.',
      taps: [{ label: 'Activity tracker', to: 0, box: [8, 33.6, 42, 4.1] }],
    },
  ],
  taxes: [
    {
      src: 'taxes-shipped-free',
      alt: 'Taxes as it shipped, free: corporation tax £1,257 and VAT £3,283, with the details locked.',
      taps: [
        { label: 'Start free trial', to: 1, box: [4.3, 16.3, 91.4, 10.1] },
        { label: 'View details, locked', to: 1, box: [8.5, 55.4, 83, 4.2] },
        { label: 'Submit, locked', to: 1, box: [8.5, 90.5, 83, 4.2] },
      ],
    },
    {
      src: 'taxes-shipped',
      alt: 'Taxes as it shipped, paid: a breakdown of corporation tax, VAT to submit, and a tax account.',
      taps: [
        { label: 'Back to free', to: 0, box: BACK },
        { label: 'Your dedicated tax account', to: 2, box: [4.3, 86.5, 91.4, 13.5] },
      ],
    },
    {
      src: 'taxes-shipped-account',
      alt: 'The tax account: £100 set aside, £9,552 left for corporation tax.',
      taps: [{ label: 'Back to taxes', to: 1, box: BACK }],
    },
  ],
  insights: [
    {
      src: 'insights-shipped-free',
      alt: 'Insights as it shipped, free: projected balance £4,816, profit £1,632 and revenue £8,128, with the details locked.',
      taps: [
        { label: 'Start free trial', to: 1, box: [4.9, 16.9, 90.2, 10.1] },
        { label: 'Projected balance, View insights, locked', to: 1, box: [9, 46.5, 82, 4.2] },
        { label: 'Profit and loss, View insights, locked', to: 1, box: [9, 72.3, 82, 4.2] },
      ],
    },
    {
      src: 'insights-shipped',
      alt: 'Insights as it shipped, paid: the same numbers, with the details open.',
      taps: [{ label: 'Back to free', to: 0, box: BACK }],
    },
  ],
};
