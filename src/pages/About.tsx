import { PortfolioAbout } from '../components/generated/PortfolioAbout';
import { Footer } from '../components/Footer';
import { usePageMeta } from '../lib/use-page-meta';

function About() {
  usePageMeta(
    'About Nasko Terziev Jr. — Product Designer',
    'Nasko (Atanas) Terziev is a product designer from Plovdiv, Bulgaria. Now at Blockstream, before that three years at Tide.'
  );
  // NOTE: GradientBackground is rendered at App level to avoid transform issues during slide animation
  return (
    <>
      <PortfolioAbout />
      <Footer backgroundClass="bg-white" />
    </>
  );
}

export default About;
