/* eslint-disable react-refresh/only-export-components */
const headFont = { fontFamily: 'Aeonik Extended' } as const;

export const ACQUIRE_RESULTS = [
  { value: '+76%', label: 'companies formed each month' },
  { value: '+20%', label: 'conversion' },
  { value: '£16–17M', label: 'estimated yearly revenue impact' },
  { value: '26%', label: 'of new UK companies formed through Tide' }
];

const STRATEGY = [
  { title: 'Form the company', body: 'A founder registers their business through Tide.' },
  { title: 'Open the account', body: 'They need somewhere to bank from day one, and Tide is already there.' },
  { title: 'Add what they need next', body: 'A business address, a company secretary, accounting, tax.' }
];

/** Results in the place where the other chapters show phones. */
export function StatPanel({ results }: { results: { value: string; label: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 p-6 sm:gap-4 sm:p-8 md:pl-0">
      {results.map((r) => (
        <div key={r.label} className="flex flex-col-reverse justify-end rounded-2xl bg-[#EDEAE4] p-4 sm:p-6">
          <dt className="mt-2 text-sm sm:text-base leading-snug text-[#3F3A2F]">{r.label}</dt>
          <dd className="text-2xl lg:text-3xl font-bold leading-tight text-[#130F25]" style={headFont}>
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StrategySteps() {
  return (
    <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
      {STRATEGY.map((s, i) => (
        <li key={s.title} className="rounded-[1.75rem] border-[3px] border-black bg-white p-6 sm:p-7">
          <span className="text-lg font-bold text-[#C2410C]" style={headFont} aria-hidden="true">
            {i + 1}
          </span>
          <h3 className="mt-2 text-xl font-bold leading-tight text-[#130F25]" style={headFont}>
            {s.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-[#3F3A2F]">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
