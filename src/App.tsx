import { FloatingNav, Footer, ScrollProgressBar, SkipLink } from '@/components/layout';
import { ProjectDetailModal } from '@/components/overlays';
import { BeyondSection } from '@/components/sections/Beyond';
import { ExperienceSection } from '@/components/sections/Experience';
import { HeroSection } from '@/components/sections/Hero';
import { ProjectsSection } from '@/components/sections/Projects';
import { SkillsSection } from '@/components/sections/Skills';
import { Badge, SectionHeader } from '@/components/ui';
import { OverlayProvider } from '@/context/OverlayContext';
import { useActiveSection } from '@/hooks';

function PortfolioShell() {
  const { activeSection, navTone } = useActiveSection();

  return (
    <>
      <SkipLink />
      <ScrollProgressBar />
      <FloatingNav activeSection={activeSection} tone={navTone} />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
        <BeyondSection />

        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="scroll-mt-24 bg-bg-secondary"
        >
          <div className="editorial-container flex min-h-[70svh] flex-col justify-center gap-6 py-20 sm:py-28">
            <Badge tone="neutral" className="w-fit">
              Section Placeholder &middot; #contact
            </Badge>

            <SectionHeader
              index="06"
              headingAs="h2"
              eyebrow="Get in Touch"
              title={<span id="contact-heading">Contact</span>}
              description="Temporary semantic placeholder for Phase 6 — Formspree contact form, social links & resume CTA."
            />
          </div>
        </section>
      </main>

      <Footer />
      <ProjectDetailModal />
    </>
  );
}

export default function App() {
  return (
    <OverlayProvider>
      <PortfolioShell />
    </OverlayProvider>
  );
}
