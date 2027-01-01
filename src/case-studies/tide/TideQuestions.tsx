import { typography } from '../../design/typography';
import { QuestionCards } from './QuestionCards';

/** Right after the film on /tide: what owners asked, and the concept's answer to each. */
export function TideQuestions() {
  return (
    <section aria-labelledby="questions-heading" className="relative z-[1] mt-6 w-full bg-[#FAF7F0] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="questions-heading" className={`${typography.h2.className} mb-8 text-balance sm:mb-10`} style={typography.h2.style}>
          What owners kept asking
        </h2>
        <QuestionCards heading="h3" />
        <p className="mt-8 text-sm text-[#5f5a4f]">The concept isn’t Tide’s app. Carter Joinery and its customers are made up.</p>
      </div>
    </section>
  );
}
