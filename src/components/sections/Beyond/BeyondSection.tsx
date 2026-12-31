import { useRef } from 'react';
import { SectionHeader } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { interestsData, personalStatement } from '@/data/interests';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { InterestBlockRenderer } from './InterestBlockRenderer';

/**
 * Section 05 — Beyond Engineering.
 * Warm, expressive editorial storytelling backed by an extensible data schema.
 * Connects the Pianist trigger directly to OverlayContext.openPiano().
 */
export function BeyondSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openPiano } = useOverlay();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-beyond-reveal]', { clearProps: 'transform,opacity' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const blocks = gsap.utils.toArray<HTMLElement>('[data-beyond-reveal]', section);
        if (blocks.length === 0) {
          return;
        }

        gsap.fromTo(
          blocks,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.12,
            ease: EASE.editorial,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: blocks[0],
              start: 'top 84%',
              once: true,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="beyond"
      aria-labelledby="beyond-heading"
      className="scroll-mt-24 border-b border-border-hairline bg-bg-primary"
    >
      <div className="editorial-container editorial-section flex flex-col gap-14 sm:gap-20">
        <SectionHeader
          index="05"
          eyebrow="Personal"
          title={<span id="beyond-heading">Beyond Engineering</span>}
        />

        {/* Expressive Editorial Statement */}
        <blockquote
          data-beyond-reveal
          className="relative max-w-4xl border-l-[3px] border-accent pl-6 sm:pl-10"
        >
          <p className="font-display text-[clamp(1.45rem,3vw,2.4rem)] font-semibold leading-[1.3] tracking-[-0.025em] text-text-primary">
            &ldquo;{personalStatement}&rdquo;
          </p>
        </blockquote>

        {/* Extensible Interests & Future Media Architecture */}
        <div data-beyond-reveal className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-eyebrow">Interests &amp; Pursuits</span>
            <span className="hidden font-mono text-[0.7rem] uppercase tracking-[0.1em] text-text-muted sm:inline">
              Extensible archive ready
            </span>
          </div>

          <InterestBlockRenderer blocks={interestsData} onOpenPiano={openPiano} />
        </div>
      </div>
    </section>
  );
}
