import { useRef } from 'react';
import { SectionHeader } from '@/components/ui';
import { experienceData } from '@/data/experience';
import { theLastCommitData } from '@/data/theLastCommit';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { TheLastCommitBlock } from './TheLastCommitBlock';
import { TimelineList } from './TimelineList';

/**
 * Section 03 — Experience & The Last Commit.
 * Combines a calm light editorial timeline with a distinct full-bleed
 * dark Navy (#17365D) chapter for the founded organization.
 */
export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-exp-reveal], [data-tlc-reveal]', { clearProps: 'transform,opacity' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const expItems = gsap.utils.toArray<HTMLElement>('[data-exp-reveal]', section);
        if (expItems.length > 0) {
          gsap.fromTo(
            expItems,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: EASE.editorial,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: expItems[0],
                start: 'top 84%',
                once: true,
              },
            },
          );
        }

        const tlcItems = gsap.utils.toArray<HTMLElement>('[data-tlc-reveal]', section);
        if (tlcItems.length > 0) {
          gsap.fromTo(
            tlcItems,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.1,
              ease: EASE.editorial,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: tlcItems[0],
                start: 'top 84%',
                once: true,
              },
            },
          );
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-labelledby="experience-heading"
      className="scroll-mt-24 bg-bg-primary"
    >
      {/* Part A: Professional Experience Timeline */}
      <div className="editorial-container editorial-section flex flex-col gap-12 sm:gap-14">
        <SectionHeader
          index="03"
          eyebrow="Career & Leadership"
          title={<span id="experience-heading">Experience</span>}
          description="Roles contributing to production frontend interfaces and backend systems."
        />

        <TimelineList entries={experienceData} />
      </div>

      {/* Part B: Independent Organization Chapter (Dark Navy #17365D) */}
      <TheLastCommitBlock data={theLastCommitData} />
    </section>
  );
}
