import { CaseSection, DecisionList } from '../../components/CaseBlocks';
import { useHashScroll } from '../../lib/use-hash-scroll';
import { TideAlsoShipped, TideBuildWork } from './TideWork';

const DECISIONS = [
  {
    title: 'Started from the owner’s questions',
    body: '50+ interviews, plus surveys and usability tests, came down to five questions.'
  },
  {
    title: 'Turned one feature into a product',
    body: 'Release by release, with 5 engineering teams and 3 product managers: bookkeeping, insights, tax estimates, saving and filing.'
  },
  {
    title: 'Made bookkeeping a score, not a chore',
    body: 'Transactions sort themselves and the books get a health score, so owners only fix what’s missing.'
  },
  {
    title: 'Wrote it for people who aren’t accountants',
    body: '42% of owners started out with little or no financial literacy. Every screen gives the answer first, in plain words.'
  }
];

export default function TideBuild() {
  // The question cards on the home page link straight to their answer
  useHashScroll();
  return (
    <>
      <TideBuildWork />
      <CaseSection id="decisions" title="How I got there" background="bg-[#FAF7F0]">
        <DecisionList items={DECISIONS} />
      </CaseSection>
      <TideAlsoShipped />
    </>
  );
}
