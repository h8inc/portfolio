import { useState } from 'react';
import { FlipHorizontal2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OWNER_QUESTIONS } from './questions';
import { ShippedGlass } from './ShippedGlass';

/**
 * The owners' five questions, each with the screen that answers it. The pill turns all five over to what shipped, and the
 * glass shows the other version of one spot. A card opens its answer in the Build chapter.
 */
export function QuestionCards({ heading: Heading }: { heading: 'h3' | 'h4' }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <>
      <button type="button" className="tide-flip" onClick={() => setFlipped(f => !f)}>
        <FlipHorizontal2 className="h-5 w-5" aria-hidden="true" />
        {flipped ? 'Flip back to today' : 'Flip to what shipped'}
      </button>
      <ol className="tide-questions">
        {OWNER_QUESTIONS.map((q, i) => (
          <li key={q.id} style={{ background: q.colour }}>
            <Heading style={{ fontFamily: 'Aeonik Extended' }}>
              <Link to={`/tide/build#${q.id}`}>{q.ask}</Link>
            </Heading>
            <ShippedGlass
              screen={q.screen}
              alt={q.alt}
              shippedAlt={`What shipped: ${q.shipped}`}
              flipped={flipped}
              place={i}
              showsHow={i === 0}
            />
          </li>
        ))}
      </ol>
    </>
  );
}
