import { useState } from 'react';
import { JadeUpsellModal } from '../case-studies/blockstream/components/JadeUpsellModal';
import { JadeWalletSetup } from '../case-studies/blockstream/components/JadeWalletSetup';
import { PhoneFrame } from '../case-studies/blockstream/components/PhoneFrame';
import { ReceiveBitcoinModal } from '../case-studies/blockstream/components/ReceiveBitcoinModal';
import { TransactionModal } from '../case-studies/blockstream/components/TransactionModal';
import { TideBuildWork } from '../case-studies/tide/TideWork';
import { ExtendedLandingMockHome } from '../components/ExtendedLandingMock';
import { Footer } from '../components/Footer';
import { LensHero } from '../components/LensHero';
import { StatTiles } from '../components/StatTiles';
import { AppsAnalyticsCard } from '../components/generated/AppsAnalyticsCard';
import { KrakenProPortfolio } from '../components/generated/KrakenProPortfolio';
import { TideLogo } from '../components/icons/TideLogo';
import { ScreenGallery } from '../components/primitives/ScreenGallery';
import { useHashScroll } from '../lib/use-hash-scroll';
import { usePageMeta } from '../lib/use-page-meta';

/** Blockstream case study on the design page. Off while the design is reworked; /blockstream still answers by URL. */
const SHOW_BLOCKSTREAM = false;

function BlockstreamSecurityDemo() {
  return (
    <PhoneFrame>
      <div className="dark h-full">
        <JadeWalletSetup />
      </div>
    </PhoneFrame>
  );
}

function BlockstreamUpsellDemo() {
  const [dismissed, setDismissed] = useState(false);
  return (
    <PhoneFrame>
      <div className="relative h-full dark">
        <JadeWalletSetup />
        {!dismissed && (
          <JadeUpsellModal embedded hideBackdrop isOpen={true} onClose={() => setDismissed(true)} />
        )}
      </div>
    </PhoneFrame>
  );
}

function BlockstreamSellDemo() {
  const [dismissed, setDismissed] = useState(false);
  return (
    <PhoneFrame>
      <div className="relative h-full dark">
        <JadeWalletSetup />
        {!dismissed && (
          <TransactionModal embedded hideBackdrop isOpen={true} onClose={() => setDismissed(true)} type="sell" />
        )}
      </div>
    </PhoneFrame>
  );
}

function BlockstreamReceiveDemo() {
  return (
    <PhoneFrame>
      <div className="h-full bg-[#0f0f0f] dark">
        <ReceiveBitcoinModal />
      </div>
    </PhoneFrame>
  );
}

/** Design lens: 0 to 1 product work and craft. Opens on the Tide accounting work. */
export default function Design() {
  useHashScroll();
  usePageMeta(
    'Design work, from 0 to 1 — Nasko Terziev Jr.',
    'Products designed from 0 to 1: Tide accounting, a trading widget, an internal AI assistant, insurance quotes and more.'
  );

  return (
    <>
      <main>
        <LensHero title="Design, from 0 to 1" intro="Research, flows, visual design, and often the front-end code too." />
        <TideBuildWork lens />

        {/* PERP UI PRIMITIVES (PACKAGE SHOWCASE) */}
        <section id="trading-widget" className="w-full bg-white scroll-mt-20 py-20 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={[
              {
                id: 'extended',
                mockContent: (
                  <div className="w-full h-full">
                    <ExtendedLandingMockHome />
                  </div>
                ),
              },
            ]}
            sectionLogo={encodeURI('/assets/Extended-logo.svg')}
            sectionRole="Design + front-end, 2025"
            sectionTitle="Perp / swap widget (from a shared package)"
            sectionDescription={
              <div>
                <p className="mb-4">
                  Design strategy and prototyping in code for the core trading experience. I built UI components that surface value before wallet
                  connection, collapse deposit and swap into a single action, and highlight multi-chain advantages early in the funnel—materially reducing
                  time-to-first-trade.
                </p>
                <p className="mb-4">
                  I re-architected trading and portfolio surfaces to support both spot and perps, mobile-first usage, and distinct trading styles, using
                  progressive disclosure and a clear metric hierarchy.
                </p>
              </div>
            }
            sectionCTA={{
              label: 'View Case Study',
              href: '/extended',
              show: true,
              disabled: false,
            }}
            hideItemText={true}
            singleItemWider={true}
          />
        </section>

        {/* TIDE AI CASE STUDY */}
        <section id="tide-ai" className="w-full bg-[#FAF7F0] scroll-mt-20 py-20 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={[
              {
                id: 'tide-ai',
                imageSrc: encodeURI('/assets/tideai.gif'),
                imageAlt: 'Tide AI assistant',
                noBorder: true
              }
            ]}
            sectionLogo={<div style={{ transform: 'scale(0.6)', transformOrigin: 'left center' }}><TideLogo className="max-w-full max-h-full w-full h-full" /></div>}
            sectionRole="PM, designer, front-end, 2025"
            sectionDescription={
              <div>
                <p className="mb-4">
                  As Tide scaled (1000 → 3000 employees), the context got fragmented across tools. That creates communication silos that slows decision-making and reduces velocity. Employees waste days hunting for answers.
                </p>
                <p>
                I partnered with an engineer to build an AI-powered internal search tool that surfaces instant, actionable answers from across all company systems. 
                </p>
              </div>
            }
            sectionStats={
              <StatTiles
                stats={[
                  { value: '3K+', label: 'employees with the assistant' },
                  { value: '~350', label: 'daily users across support and legal' }
                ]}
              />
            }
            sectionCTA={{
              label: 'View prototype',
              href: 'https://tide-ai-mock.vercel.app/',
              show: true,
              disabled: false
            }}
            singleItemWider={true}
            hideItemText={true}
          />
        </section>

        {/* INSURITY CASE STUDY */}
        <section id="insurify" className="w-full bg-white scroll-mt-20 py-20 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={[
              {
                id: 'insurity-year',
                eyebrow: 'Quote flow',
                description: 'Make the first step feel effortless (and trustworthy).',
                imageSrc: encodeURI('/assets/1. year-page-insufiry.png'),
                imageAlt: 'INsurity — year selection screen',
              },
              {
                id: 'insurity-car',
                eyebrow: 'Smarter defaults',
                description: 'Surface popular years + cars first to reduce effort.',
                imageSrc: encodeURI('/assets/2. car-page-insufiry.png'),
                imageAlt: 'INsurity — car details screen',
              },
              {
                id: 'insurity-driver',
                eyebrow: 'Accessibility',
                description: 'Larger touch targets + readable type across the flow.',
                imageSrc: encodeURI('/assets/3. driver-page-insufiry.png'),
                imageAlt: 'INsurity — driver details screen',
              },
              {
                id: 'insurity-quotes',
                eyebrow: 'Conversion moment',
                description: 'Cleaner layout so the best option is easy to spot.',
                imageSrc: encodeURI('/assets/4. quotes-page-insufiry.png'),
                imageAlt: 'INsurity — quotes screen',
              },
            ]}
            sectionLogo={encodeURI('/assets/insurify_logo_orange 2.svg')}
            sectionRole="Design Lead, 2021"
            sectionDescription={
              <div>
                <p className="mb-4">
                  Insurify ($128M funded) is the “Airbnb for insurance” — compare, buy, and manage coverage in minutes. The legacy quote flow looked
                  dated and noisy, creating distrust at the moment of decision.
                </p>
                
                <p>
                  I led a trust-focused visual and UX refresh. Initially rolled out to 10% of users as an A/B test, then ramped to 100%.
                </p>
              </div>
            }
            sectionStats={
              <StatTiles
                stats={[
                  { value: '+13%', label: 'quote-open rate' },
                  { value: '+20%', label: 'sales rate, about $1.5M a month' }
                ]}
              />
            }
            sectionCTA={{
              label: 'Case study coming soon',
              href: '#',
              show: true,
              disabled: true
            }}
          />
        </section>

        {/* CALLIPER CASE STUDY */}
        <section id="calliper" className="w-full bg-[#FAF7F0] scroll-mt-20 py-20 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={[
              {
                id: 'portfolio-2024',
                imageSrc: encodeURI('/assets/Portfolio 2024.gif'),
                imageAlt: 'Portfolio 2024',
                noBorder: false,
                customBorderRadius: 'rounded-[4px] md:rounded-[12px]'
              }
            ]}
            sectionLogo={encodeURI('/assets/calliperlogo.png')}
            sectionRole="Designer, 2022-2023"
            sectionDescription={
              <div>
                <p className="mb-4">
                  Calliper democratises data. Makes it social. Lets anyone get answers in seconds, not weeks. Connected scattered business data into one feed with plain-English queries.
                </p>
                <p>
                  I spoke with few dozens of people working in startups to understand the frequent data questions they have and built the MVP (slack bot) as well as core functionality such as data feed and goal tracking. Backed by Sequoia with $1.2M seed round. Later they got acquired.
                </p>
              </div>
            }
            sectionStats={
              <ul className="list-disc list-outside space-y-3 text-sm sm:text-base text-[#3F3A2F] pl-4 list-bullet-accent" style={{ fontFamily: 'Aeonik' }}>
                <li>Conducted <strong className="font-semibold">25+ interviews</strong> to validate the problems to focus on</li>
                <li>Built the <strong className="font-semibold">design system from 0</strong> & shipped MVP in <strong className="font-semibold">3 months</strong></li>
              </ul>
            }
            sectionCTA={{
              label: 'Case study coming soon',
              href: '#',
              show: true,
              disabled: true
            }}
            singleItemWider={true}
            hideItemText={true}
          />
        </section>

        {/* OPAA CASE STUDY */}
        <section id="opaa" className="w-full bg-white scroll-mt-20 py-20 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={[
              {
                id: 'opaa',
                imageSrc: encodeURI('/assets/Opaa.png'),
                imageAlt: 'Opaa restaurant POS system',
                noBorder: false,
                customBorderRadius: 'rounded-[4px] md:rounded-[12px]'
              }
            ]}
            sectionLogo={encodeURI('/assets/opaalogo.png')}
            sectionRole="I shipped the MVP in code, 2025"
            sectionDescription={
              <div>
                <p className="mb-4">
                  Restaurant owners lose revenue during peak hours because they can't serve fast enough. Customers grow frustrated waiting to order, having orders forgotten, or spending 20+ minutes trying to pay the bill.
                </p>
                <p>
                  I shipped a QR-code-based point-of-sale system in 2 weeks—from concept to working prototype—using AI-assisted development (Claude + v0). The system lets customers order and pay directly from their table, removing service bottlenecks while maintaining the dining experience.
                </p>
              </div>
            }
            
            sectionCTA={{
              label: 'View project',
              href: 'https://opaa-website.vercel.app/en',
              show: true,
              disabled: false
            }}
            singleItemWider={true}
            hideItemText={true}
          />
        </section>

        {/* BLOCKSTREAM CASE STUDY */}
        {SHOW_BLOCKSTREAM && (
        <section className="w-full bg-[#FAF7F0] py-20 sm:py-24 overflow-x-clip">
          <ScreenGallery
            items={[
              {
                id: 'blockstream-security',
                eyebrow: 'Home page reframe',
                description: 'Core jobs on home (buy, receive, send, sell) plus Security Score and a dismissible Jade upsell.',
                mockContent: <BlockstreamSecurityDemo />,
                noBorder: true,
                noShadow: true
              },
              {
                id: 'blockstream-receive',
                eyebrow: 'Receive simplified',
                description: 'Seven rail choices reduced to one default with BIP-21 (BTC, Lightning, Liquid).',
                mockContent: <BlockstreamReceiveDemo />,
                noBorder: true,
                noShadow: true
              },
              {
                id: 'blockstream-sell',
                eyebrow: 'Sell flow',
                description: 'Bottom sheet keeps wallet context visible while transacting.',
                mockContent: <BlockstreamSellDemo />,
                noBorder: true,
                noShadow: true
              },
              {
                id: 'blockstream-upsell',
                eyebrow: 'Onboarding',
                description: 'Contextual Jade hardware upsell during wallet setup.',
                mockContent: <BlockstreamUpsellDemo />,
                noBorder: true,
                noShadow: true
              }
            ]}
            sectionLogo={encodeURI('/assets/blockstream-logo.svg')}
            sectionRole="Design Strategy"
            sectionDescription={
              <div>
                <p className="mb-4">
                  <strong>Problem:</strong> onboarding and feature adoption were weak because core jobs were hard to discover, and security setup felt high-friction.
                </p>
                <p>
                  <strong>Solutions:</strong> surfaced buy/receive/send/sell on home, added a gamified Security Score, introduced a dismissible Jade upsell, and simplified receive to one BIP-21 QR default (BTC, Lightning, Liquid) with specific asset options below. <strong>Play with the mocks — they are interactive.</strong>
                </p>
              </div>
            }
            sectionCTA={{
              label: 'View case study',
              href: '/blockstream',
              show: true,
              disabled: false
            }}
            mockContainerBackground="bg-[#FAF7F0]"
          />
        </section>
        )}

        {/* CHARTS / PLAYGROUND SECTION */}
        <section id="playground" className="w-full bg-[#FAF7F0] py-16 sm:py-20">
          <div className="w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <p
                  className="text-xs sm:text-sm tracking-[0.35em] uppercase text-[#FF6B35] mb-4"
                  style={{ fontFamily: 'Aeonik Extended' }}
                >
                  Design playground
                </p>
               
                <p
                  className="text-base sm:text-lg text-gray-600"
                  style={{ fontFamily: 'Aeonik' }}
                >
                  I like to translate
            information into data visualisations with interactions. Just play with them 😉
        
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                <div className="flex flex-col gap-5">
                  
                  <div className="flex justify-center">
                    <KrakenProPortfolio />
                  </div>
                </div>

                <div className="flex flex-col gap-5">
                  
                  <div className="flex justify-center">
                    <AppsAnalyticsCard />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
