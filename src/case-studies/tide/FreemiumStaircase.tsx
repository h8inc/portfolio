type Step = {
  label: string;
  period: string;
  /** Omitted when there's no figure for that step */
  signUpRate?: number;
  signUpLabel?: string;
  arr: number;
  arrLabel: string;
};

const STAIRCASE: Step[] = [
  { label: 'Baseline: paywalled accounting', period: '2023', signUpRate: 0.95, signUpLabel: '0.95%', arr: 0, arrLabel: '£0' },
  { label: 'First freemium release', period: 'Q2 2024', signUpRate: 1.6, signUpLabel: '1.6%', arr: 900_000, arrLabel: '£900K' },
  { label: 'Decoupled insights + tax for all 1.5M users', period: 'Q3 2024', signUpRate: 3.8, signUpLabel: '3.8%', arr: 2_000_000, arrLabel: '£2M' },
  { label: 'Admin IA redesign', period: 'Q2 2025', signUpRate: 22.2, signUpLabel: '22.2%', arr: 8_000_000, arrLabel: '£8M' },
  { label: 'The whole Admin tab when I left', period: 'Q2 2026', arr: 19_000_000, arrLabel: '£18–20M' }
];

const MAX_SIGN_UP = Math.max(...STAIRCASE.map((s) => s.signUpRate ?? 0));
const MAX_ARR = Math.max(...STAIRCASE.map((s) => s.arr));

const SERIES = [
  {
    key: 'signUp',
    title: 'Sign-up rate',
    barClass: 'bg-orange-600',
    pct: (s: Step) => ((s.signUpRate ?? 0) / MAX_SIGN_UP) * 100,
    text: (s: Step) => s.signUpLabel
  },
  {
    key: 'arr',
    title: 'ARR',
    barClass: 'bg-[#130F25]',
    pct: (s: Step) => (s.arr / MAX_ARR) * 100,
    text: (s: Step) => s.arrLabel
  }
] as const;

/** Two small aligned step-bar charts (desktop). Purely visual; the table below carries the data for assistive tech. */
function StaircaseCharts() {
  return (
    <div aria-hidden="true" className="hidden md:block">
      {SERIES.map((series) => (
        <div key={series.key} className="grid grid-cols-[140px_repeat(5,minmax(0,1fr))] gap-x-4 lg:gap-x-6 mb-8">
          <p className="self-end pb-1 text-sm font-medium text-[#130F25]" style={{ fontFamily: 'Aeonik Extended' }}>
            {series.title}
          </p>
          {STAIRCASE.map((step) => (
            <div key={step.label} className="h-44 flex flex-col justify-end border-b border-[#3F3A2F]/20">
              <p className="text-lg lg:text-xl font-bold text-[#130F25] mb-1.5" style={{ fontFamily: 'Aeonik Extended' }}>
                {series.text(step) ?? '—'}
              </p>
              <div
                className={`${series.barClass} w-full rounded-t-md`}
                style={{ height: series.pct(step) > 0 ? `max(3px, ${series.pct(step) * 0.75}%)` : 0 }}
              />
            </div>
          ))}
        </div>
      ))}
      <div className="grid grid-cols-[140px_repeat(5,minmax(0,1fr))] gap-x-4 lg:gap-x-6">
        <div />
        {STAIRCASE.map((step, i) => (
          <div key={step.label}>
            <p className="text-xs text-[#5f5a4f]" style={{ fontFamily: 'Aeonik Mono' }}>
              Step {i + 1} · {step.period}
            </p>
            <p className="text-sm font-medium text-[#130F25] mt-1 leading-snug">{step.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Step table with inline bars: the visible chart on mobile, screen-reader source on desktop. */
function StaircaseTable() {
  return (
    <table className="w-full text-left border-collapse md:sr-only">
      <caption className="sr-only">
        Tide accounting sign-up rate and ARR at each release, plus ARR from the whole Admin tab when I left
      </caption>
      <thead>
        <tr className="text-xs uppercase tracking-wider text-[#5f5a4f]">
          <th scope="col" className="font-medium pb-3 pr-3 w-[44%]">Step</th>
          <th scope="col" className="font-medium pb-3 pr-3">Sign-up rate</th>
          <th scope="col" className="font-medium pb-3">ARR</th>
        </tr>
      </thead>
      <tbody>
        {STAIRCASE.map((step) => (
          <tr key={step.label} className="border-t border-[#3F3A2F]/15 align-top">
            <th scope="row" className="font-normal py-3 pr-3">
              <span className="block text-sm font-medium text-[#130F25] leading-snug">{step.label}</span>
              <span className="block text-xs text-[#5f5a4f] mt-1" style={{ fontFamily: 'Aeonik Mono' }}>
                {step.period}
              </span>
            </th>
            {SERIES.map((series) => (
              <td key={series.key} className="py-3 pr-3 last:pr-0">
                <span className="block text-base font-bold text-[#130F25]" style={{ fontFamily: 'Aeonik Extended' }}>
                  {series.text(step) ?? (
                    <>
                      <span aria-hidden="true">—</span>
                      <span className="sr-only">Not reported</span>
                    </>
                  )}
                </span>
                <span aria-hidden="true" className="block h-2 mt-1.5 rounded-full bg-[#EDEAE4] overflow-hidden">
                  <span
                    className={`block h-full rounded-full ${series.barClass}`}
                    style={{ width: series.pct(step) > 0 ? `max(4px, ${series.pct(step)}%)` : 0 }}
                  />
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Tide accounting sign-up rate and ARR, release by release. */
export function FreemiumStaircase() {
  return (
    <div className="bg-white rounded-[2rem] border-[3px] border-black p-5 sm:p-8 lg:p-10">
      <StaircaseCharts />
      <StaircaseTable />
    </div>
  );
}
