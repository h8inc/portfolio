export type Version = 'What shipped' | 'Today';
const VERSIONS: Version[] = ['What shipped', 'Today'];

/** Swaps one phone between the product that shipped and the concept. */
export function ShippedSwitch({ version, onChange }: { version: Version; onChange: (v: Version) => void }) {
  return (
    <div role="group" aria-label="Show" className="tide-film-switch">
      <span aria-hidden="true" data-right={version === 'Today'} />
      {VERSIONS.map(v => (
        <button key={v} type="button" aria-pressed={v === version} onClick={() => onChange(v)}>
          {v}
        </button>
      ))}
    </div>
  );
}
