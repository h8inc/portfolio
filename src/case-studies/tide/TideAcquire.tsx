import { CaseSection, DecisionList } from '../../components/CaseBlocks';
import { StrategySteps } from './acquire-parts';

const DECISIONS = [
  {
    title: 'Made the journey shorter, and mobile first',
    body: 'I took full ownership of the funnel and redesigned it for the phone, with fewer steps from idea to registered company.'
  },
  {
    title: 'Let people stop and come back',
    body: 'Forming a company takes details people don’t always have to hand. Save-and-resume means leaving halfway no longer loses the customer.'
  },
  {
    title: 'Gave rejected companies a second try',
    body: 'When a registry turned an application down, founders got a way to fix it and resubmit instead of starting over.'
  },
  {
    title: 'Added products founders need on day one',
    body: 'I launched a virtual office address and Company Secretary inside the journey, as new subscriptions.'
  }
];

export default function TideAcquire() {
  return (
    <>
      <CaseSection id="strategy" title="An old retail idea: bring them in, then sell them more" background="bg-[#FAF7F0]">
        <StrategySteps />
      </CaseSection>
      <CaseSection
        id="decisions"
        title="How I got there"
        background="bg-white"
        intro={
          <p>
            Forming a company depends on government registries, legal checks and identity checks. Tide lost businesses at
            every one of them.
          </p>
        }
      >
        <DecisionList items={DECISIONS} />
      </CaseSection>
    </>
  );
}
