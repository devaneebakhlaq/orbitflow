import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { CTA, FAQ, Features, Footer, HowItWorks, Pricing, Stats } from "@/components/landing/sections";

export default function LandingPage() {
  return (
    <main className="relative overflow-x-hidden">
      <Navbar />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
}
