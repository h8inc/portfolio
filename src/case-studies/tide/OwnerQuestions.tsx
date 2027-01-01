import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LivePhone } from './LivePhone';
import { OWNER_QUESTIONS, type OwnerQuestion } from './questions';
import { ShippedSwitch, type Version } from './ShippedSwitch';

function QuestionCard({ q, heading: Heading }: { q: OwnerQuestion; heading: 'h2' | 'h3' }) {
  // Wide screens have room for both phones. Smaller ones show one, with the switch.
  const [version, setVersion] = useState<Version>('Today');
  return (
    <li id={q.id} className="owner-question" style={{ background: q.colour }}>
      <Heading style={{ fontFamily: 'Aeonik Extended' }}>{q.ask}</Heading>
      <div className="owner-question-phones">
        <figure className="owner-question-shipped">
          <img src={`/tide-today/questions/${q.screen}-shipped.webp`} alt="" width={786} height={1704} loading="lazy" />
          <figcaption>What shipped</figcaption>
        </figure>
        <figure>
          <LivePhone screen={q.screen} version={version} label={`${q.alt} A working screen of the concept.`} />
          <figcaption>Today, and it works</figcaption>
        </figure>
        <ShippedSwitch version={version} onChange={setVersion} />
      </div>
      <div className="owner-question-words">
        <dl>
          <dt>What shipped</dt>
          <dd>{q.shipped}</dd>
          <dt>How I’d do it today</dt>
          <dd>{q.today}</dd>
        </dl>
        {q.stats && (
          <ul className="owner-question-stats">
            {q.stats.map(s => (
              <li key={s.value}>
                <strong style={{ fontFamily: 'Aeonik Extended' }}>{s.value}</strong> {s.label}
              </li>
            ))}
          </ul>
        )}
        {q.link && (
          <a href={q.link.href} target="_blank" rel="noopener noreferrer">
            {q.link.label}
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
    </li>
  );
}

/** The profit screen isn't a question of its own. It's here with a month that made money next to one that lost it. */
function ProfitOrLoss({ heading: Heading }: { heading: 'h2' | 'h3' }) {
  return (
    <section id="profit-or-loss" className="owner-question mt-6 min-[900px]:mt-8" style={{ background: '#FFD9CC' }}>
      <Heading style={{ fontFamily: 'Aeonik Extended' }}>Profit or loss</Heading>
      <div className="owner-question-pair">
        <figure>
          <LivePhone screen="insights" label="Insights: £2,879 net profit in December. A working screen of the concept." />
          <figcaption>December, a profit</figcaption>
        </figure>
        <figure>
          <LivePhone screen="insights" day="2026-08-04" label="Insights: you lost £2,620 in July. A working screen of the concept." />
          <figcaption>July, a loss</figcaption>
        </figure>
      </div>
      <div className="owner-question-words">
        <dl>
          <dt>What shipped</dt>
          <dd>Balance, profit, revenue and expenses, each in its own card.</dd>
          <dt>How I’d do it today</dt>
          <dd>Net profit first, then what changed. When costs are higher than sales, it turns red and drops below the line.</dd>
        </dl>
        <ul className="owner-question-stats">
          <li>
            <strong style={{ fontFamily: 'Aeonik Extended' }}>14% → 8%</strong> churn, helped by insights
          </li>
        </ul>
      </div>
    </section>
  );
}

/** The heart of the Build chapter, also on /design: each question with what shipped next to the working concept. */
export function OwnerQuestions({ heading = 'h2' }: { heading?: 'h2' | 'h3' }) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <ol className="owner-questions">
        {OWNER_QUESTIONS.map(q => (
          <QuestionCard key={q.id} q={q} heading={heading} />
        ))}
      </ol>
      <ProfitOrLoss heading={heading} />
      <p className="mt-8 text-sm text-[#5f5a4f]">
        “Today” is a concept I made after I left, not Tide’s app. The company in it is made up. The results come from what shipped.
      </p>
    </div>
  );
}
