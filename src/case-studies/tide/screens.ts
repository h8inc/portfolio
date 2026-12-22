/** Every Tide screen shown on the site, in the order it should be seen. */
export const INSIGHTS_SCREENS = [
  {
    id: 'insights-subscribed',
    eyebrow: 'Financial insights',
    title: 'Subscribed state experience',
    description: 'Full access to detailed insights and analysis for subscribed members.',
    imageSrc: encodeURI('/assets/Insights-subscribed.png'),
    imageAlt: 'Financial insights subscribed state'
  },
  {
    id: 'insights',
    eyebrow: 'Financial insights',
    title: 'Smart analysis',
    description: 'Smart analysis and categorization that surfaces trends and helps members make better financial decisions.',
    imageSrc: encodeURI('/assets/Future-Insights-after-slice-5.png'),
    imageAlt: 'Financial insights and spending analysis'
  },
  {
    id: 'cashflow',
    eyebrow: 'Cash flow',
    title: 'Track and forecast with confidence',
    description: 'Visual timeline showing money in, money out, and projected balances so members can plan ahead and avoid surprises.',
    imageSrc: encodeURI('/assets/Cash flow - current month.png'),
    imageAlt: 'Cash flow tracker with projected balances'
  },
  {
    id: 'transactions',
    eyebrow: 'Transactions',
    title: 'Projected transactions view',
    description: 'Comprehensive view of projected transactions and financial activity.',
    imageSrc: encodeURI('/assets/Transactions/Populated/projected.png'),
    imageAlt: 'Projected transactions view'
  },
  {
    id: 'bookkeeping',
    eyebrow: 'Bookkeeping score',
    title: 'Keep records clean and compliant',
    description: 'Automated categorization and health scoring that guides members toward tax-ready books without manual effort.',
    imageSrc: encodeURI('/assets/Bookkeeping - Slice 4.png'),
    imageAlt: 'Bookkeeping score and smart categorization'
  }
];

export const TAX_SCREENS = [
  {
    id: 'activation',
    eyebrow: 'Tax Product',
    title: 'Tax deadlines and estimates',
    description: 'Automated estimates and VAT management helps businesses prepare for tax obligations.',
    imageSrc: encodeURI('/assets/Registered Business - VAT registered - Connected (subscribed).png'),
    imageAlt: 'Registered business VAT estimates view'
  },
  {
    id: 'tax',
    eyebrow: 'Tax savings on autopilot',
    title: 'Predict and plan ahead',
    description: 'Tax savings account that saves on behalf of businesses and bears interest on the balance.',
    imageSrc: encodeURI('/assets/Tax Account timeline.png'),
    imageAlt: 'Tax account timeline and actions'
  },
  {
    id: 'filing-to-hmrc',
    eyebrow: 'Tax estimate',
    title: 'Filing to HMRC',
    description: 'Calculation of tax estimate based on trading activity data. Forecast models into the future based last period.',
    imageSrc: encodeURI('/assets/Filing to HMRC.png'),
    imageAlt: 'Filing to HMRC interface'
  },
  {
    id: 'payment-received',
    eyebrow: 'Saving for tax season',
    title: 'Payment received',
    description: 'The tax account enables users to add funds manually or automatically.',
    imageSrc: encodeURI('/assets/Payment received.png'),
    imageAlt: 'Payment received confirmation'
  },
  {
    id: 'filing-complete',
    eyebrow: 'Tax completion',
    title: 'Filing complete',
    description: 'Confirmation and receipt of completed tax filings and submissions.',
    imageSrc: encodeURI('/assets/Filing comeplete.png'),
    imageAlt: 'Filing complete confirmation'
  }
];

export const FREEMIUM_SCREENS = [
  {
    id: 'admin-free',
    eyebrow: 'Admin tab',
    title: 'Seven products in one place',
    description: 'Urgent jobs first: overdue bills, tax deadlines and unpaid invoices.',
    imageSrc: encodeURI('/assets/✅ Admin - free.png'),
    imageAlt: 'Tide Admin tab for a free member'
  },
  {
    id: 'insights-free',
    eyebrow: 'Insights, free',
    title: 'A real number for free',
    description: 'Everyone sees the answer. The breakdown comes with a subscription.',
    imageSrc: encodeURI('/assets/Insights - free state1.png'),
    imageAlt: 'Financial insights for a free member'
  },
  {
    id: 'tax-free',
    eyebrow: 'Tax, free',
    title: 'Tax estimates and reminders',
    description: 'A running tax estimate, before any setup questions.',
    imageSrc: encodeURI('/assets/tax-free-state.png'),
    imageAlt: 'Tax estimate for a free member'
  },
  {
    id: 'insights-paid',
    eyebrow: 'Insights, paid',
    title: 'The full detail',
    description: 'What members get when they subscribe.',
    imageSrc: encodeURI('/assets/Insights-subscribed.png'),
    imageAlt: 'Financial insights for a subscribed member'
  }
];
