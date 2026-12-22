import type { ReactNode } from 'react';
import { CaseSection, DecisionList } from '../../components/CaseBlocks';
import { FreemiumStaircase } from './FreemiumStaircase';
import { TideFreeScreens, TideGrowWork } from './TideWork';

const headFont = { fontFamily: 'Aeonik Extended' } as const;

type FlowStep = { text: string; kind: 'question' | 'value' | 'choice' };

const FLOW_BEFORE: FlowStep[] = [
  { text: 'Business details', kind: 'question' },
  { text: 'VAT registration', kind: 'question' },
  { text: 'Accounting period', kind: 'question' },
  { text: 'Connect to HMRC', kind: 'question' },
  { text: 'Import past transactions', kind: 'question' },
  { text: 'Choose a plan', kind: 'question' },
  { text: 'See your accounts', kind: 'value' }
];

const FLOW_AFTER: FlowStep[] = [
  { text: 'See your bookkeeping score', kind: 'value' },
  { text: 'See your profit and tax estimate', kind: 'value' },
  { text: 'Fix what’s missing, watch the score move', kind: 'value' },
  { text: 'Start a trial for the full detail', kind: 'choice' },
  { text: 'Confirm your details', kind: 'question' }
];

const DECISIONS = [
  {
    title: 'Made the case for giving some of it away',
    body: 'Usage data won over the VP and the Head of Engineering: people who used insights came back 2.3x more each week, and people who downloaded a statement in their first 14 days stayed 71 days longer.'
  },
  {
    title: 'Got the useful parts out from behind the setup',
    body: 'Insights and tax estimates were locked in a third party’s backend. I co-led the work to separate them.'
  },
  {
    title: 'Moved the questions to where they make sense',
    body: 'A free bookkeeping score replaced the locked cards. Business and VAT details came later, once people had seen what they were for.'
  },
  {
    title: 'Rebuilt the Admin tab to hold seven products',
    body: 'I organised it around the jobs people came to do, and tested it with 120 people before we built it. Sign-up went from 3.8% to 22.2%.'
  }
];

function FlowCard({ year, title, steps, footnote }: { year: string; title: string; steps: FlowStep[]; footnote: ReactNode }) {
  return (
    <div className="flex flex-col rounded-[1.75rem] border-[3px] border-black bg-white p-5 sm:p-7">
      <p className="text-sm text-[#5f5a4f]">{year}</p>
      <h3 className="mt-1 text-xl sm:text-2xl font-bold leading-tight text-[#130F25]" style={headFont}>
        {title}
      </h3>
      <ol className="mt-6 space-y-2">
        {steps.map((step, i) => (
          <li
            key={step.text}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base text-[#130F25] ${
              step.kind === 'value' ? 'border-2 border-black bg-[#FFB38F] font-semibold' : 'border-2 border-transparent bg-[#EDEAE4]'
            }`}
          >
            <span className="w-4 shrink-0 tabular-nums text-sm" aria-hidden="true">
              {i + 1}
            </span>
            <span className="flex-1">{step.text}</span>
            {step.kind !== 'choice' && (
              <span className="text-xs font-normal text-[#3F3A2F]">{step.kind === 'value' ? 'You get' : 'We ask'}</span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-auto pt-6 text-base leading-relaxed text-[#3F3A2F]">{footnote}</p>
    </div>
  );
}

export default function TideGrow() {
  return (
    <>
      <TideGrowWork />
      <CaseSection
        id="flow"
        title="We flipped the order"
        background="bg-[#FAF7F0]"
        intro={<p>The old setup belonged to a third party, and 93% of attempts failed.</p>}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-8">
          <FlowCard
            year="2023"
            title="Questions first"
            steps={FLOW_BEFORE}
            footnote="Six questions before anything useful. 0.95% signed up."
          />
          <FlowCard
            year="After the redesign"
            title="Value first"
            steps={FLOW_AFTER}
            footnote="We still ask, once people know what it’s for. 22.2% signed up."
          />
        </div>
      </CaseSection>
      <TideFreeScreens />
      <CaseSection
        id="staircase"
        title="Release by release"
        background="bg-[#FAF7F0]"
        intro={<p>We measured every release on its own, so we knew what each one added.</p>}
      >
        <FreemiumStaircase />
      </CaseSection>
      <CaseSection id="decisions" title="How I got there" background="bg-white">
        <DecisionList items={DECISIONS} />
      </CaseSection>
    </>
  );
}
