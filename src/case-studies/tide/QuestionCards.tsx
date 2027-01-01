import { Link } from 'react-router-dom';
import { OWNER_QUESTIONS } from './questions';

/** The owners' five questions, each with the screen that answers it. A card opens its answer in the Build chapter. */
export function QuestionCards({ heading: Heading }: { heading: 'h3' | 'h4' }) {
  return (
    <ol className="tide-questions">
      {OWNER_QUESTIONS.map(q => (
        <li key={q.id} style={{ background: q.colour }}>
          <Heading style={{ fontFamily: 'Aeonik Extended' }}>
            <Link to={`/tide/build#${q.id}`}>{q.ask}</Link>
          </Heading>
          <img src={`/tide-today/questions/${q.screen}.webp`} alt={q.alt} width={786} height={1704} loading="lazy" />
        </li>
      ))}
    </ol>
  );
}
