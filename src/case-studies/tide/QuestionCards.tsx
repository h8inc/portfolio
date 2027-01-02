import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FlipButton } from './FlipButton';
import { OWNER_QUESTIONS } from './questions';
import { ShippedGlass } from './ShippedGlass';

/**
 * The owners' five questions on Home, each with the screen that answers it. The pill turns all five over to what shipped, and the
 * glass shows the other version of one spot. A card opens its answer in the Build chapter.
 */
export function QuestionCards() {
  const [flipped, setFlipped] = useState(false);
  return (
    <>
      <FlipButton flipped={flipped} onFlip={() => setFlipped(f => !f)} />
      <ol className="tide-questions">
        {OWNER_QUESTIONS.map((q, i) => (
          <li key={q.id} style={{ background: q.colour }}>
            <h4 style={{ fontFamily: 'Aeonik Extended' }}>
              <Link to={`/tide/build#${q.id}`}>{q.ask}</Link>
            </h4>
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
