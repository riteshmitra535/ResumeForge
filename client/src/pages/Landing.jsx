import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Hero from '../components/sections/Hero.jsx';
import Features from '../components/sections/Features.jsx';
import Templates from '../components/sections/Templates.jsx';
import HowItWorks from '../components/sections/HowItWorks.jsx';
import Pricing from '../components/sections/Pricing.jsx';
import CTA from '../components/sections/CTA.jsx';

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Templates />
        <HowItWorks />
        <Pricing />
        <CTA />
      </main>
      <Footer />
    </>
  );
}