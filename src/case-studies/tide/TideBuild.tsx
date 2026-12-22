import { CaseSection, DecisionList } from '../../components/CaseBlocks';
import { TideBuildWork } from './TideWork';

const DECISIONS = [
  {
    title: 'Started from the owner’s questions',
    body: '40+ interviews, plus surveys and usability tests.'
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
  return (
    <>
      <TideBuildWork />
      <CaseSection id="decisions" title="How I got there" background="bg-white">
        <DecisionList items={DECISIONS} />
      </CaseSection>
    </>
  );
}
