import { BitcoinLive } from '../components/BitcoinLive';

/** Experiment page: the playground chart on live Bitcoin data. /demo/bitcoin */
export default function Bitcoin() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#FAF7F0] px-4 py-12 sm:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#FF6B35] sm:text-sm" style={{ fontFamily: 'Aeonik Extended' }}>
          Live data
        </p>
        <h1 className="text-2xl font-bold text-[#130F25] sm:text-3xl" style={{ fontFamily: 'Aeonik Extended' }}>
          Bitcoin, right now
        </h1>
        <p className="mt-3 text-base text-gray-600 sm:text-lg" style={{ fontFamily: 'Aeonik' }}>
          A live price pill that opens into the full playground chart. Tap it, scrub the line, switch the range, and watch the price roll on every tick.
        </p>
      </div>
      <div className="mt-10 flex min-h-[460px] items-start justify-center">
        <BitcoinLive />
      </div>
    </main>
  );
}
