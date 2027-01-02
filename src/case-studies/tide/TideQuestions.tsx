import { AnswerPanels } from './AnswerPanels';
import { INSIGHT_QUESTIONS, OWNER_QUESTIONS } from './questions';

/** On /tide, after the three years: what owners asked, each with the working screen that answers it. Then the ones about the numbers. */
export function TideQuestions() {
  return (
    <>
      <section aria-labelledby="questions-heading" className="tide-owners">
        <header>
          <h2 id="questions-heading" style={{ fontFamily: 'Aeonik Extended' }}>
            What owners kept asking
          </h2>
        </header>
        <AnswerPanels questions={OWNER_QUESTIONS} />
      </section>
      <section aria-labelledby="insights-heading" className="tide-owners">
        <header>
          <p style={{ fontFamily: 'Aeonik Extended' }}>Why they stayed</p>
          <h2 id="insights-heading" style={{ fontFamily: 'Aeonik Extended' }}>
            Churn went from 14% to 8%. Insights and taxes were part of the reason.
          </h2>
        </header>
        <AnswerPanels questions={INSIGHT_QUESTIONS} />
        <p>The concept isn’t Tide’s app. Carter Joinery and its customers are made up.</p>
      </section>
    </>
  );
}
