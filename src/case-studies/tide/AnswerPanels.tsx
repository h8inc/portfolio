import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { turnOver } from '../../lib/turn-over';
import { useStack } from '../../lib/use-stack';
import { FlipButton } from './FlipButton';
import { LivePhone } from './LivePhone';
import type { OwnerQuestion, Plans } from './questions';

function FreeOrPaid({ plans, on }: { plans: Plans; on: boolean }) {
  return (
    <dl className="tide-plans" data-on={on}>
      <div>
        <dt>Free</dt>
        <dd>{plans.free}</dd>
      </div>
      {plans.paid && (
        <div>
          <dt>Paid</dt>
          <dd>{plans.paid}</dd>
        </div>
      )}
    </dl>
  );
}

function AnswerPanel({ q }: { q: OwnerQuestion }) {
  const phone = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  // The side that's up. It changes half way through the turn.
  const [shipped, setShipped] = useState(false);

  useEffect(() => {
    if (!phone.current || flipped === shipped) return;
    return turnOver(phone.current, () => setShipped(flipped));
  }, [flipped, shipped]);

  return (
    <li className="tide-answer" style={{ background: q.colour }}>
      <div className="tide-answer-words">
        <h3 style={{ fontFamily: 'Aeonik Extended' }}>{q.ask}</h3>
        {/* Both lines take up the same space, so the button stays where it is when you press it */}
        <div aria-live="polite">
          <p data-on={!flipped}>{q.answer}</p>
          {q.shipped && (
            <p data-on={flipped}>
              {q.shipped} {q.tap}
            </p>
          )}
          {q.plans && (
            <>
              <FreeOrPaid plans={q.plans.today} on={!flipped} />
              <FreeOrPaid plans={q.plans.shipped} on={flipped} />
            </>
          )}
        </div>
        {q.shipped && <FlipButton flipped={flipped} onFlip={() => setFlipped(f => !f)} />}
      </div>
      <div ref={phone} className="tide-answer-phone">
        <LivePhone screen={q.screen} version={shipped ? 'What shipped' : 'Today'} atOnce label={`${q.alt} A working screen.`} />
      </div>
      <Link to={`/tide/build#${q.id}`}>
        How I built it
        <span className="sr-only">: {q.ask}</span>
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** Owners' questions, one big panel each. The screen that answers it works, and it turns over to what shipped. */
export function AnswerPanels({ questions }: { questions: OwnerQuestion[] }) {
  const stack = useRef<HTMLOListElement>(null);
  useStack(stack);
  return (
    <ol ref={stack} className="tide-answers">
      {questions.map(q => (
        <AnswerPanel key={q.id} q={q} />
      ))}
    </ol>
  );
}
