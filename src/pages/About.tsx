import { PortfolioAbout } from '../components/generated/PortfolioAbout';
import { Footer } from '../components/Footer';

function About() {
  // NOTE: GradientBackground is rendered at App level to avoid transform issues during slide animation
  return (
    <>
      <PortfolioAbout />
      <Footer backgroundClass="bg-white" />
    </>
  );
}

export default About;
