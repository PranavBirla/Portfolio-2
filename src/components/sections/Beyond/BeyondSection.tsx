import { useEffect, useRef } from 'react';
import { Icon, SectionHeader } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { interestsData, personalStatement } from '@/data/interests';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { InterestBlockRenderer } from './InterestBlockRenderer';

/**
 * Section 05 — Beyond Engineering.
 * Warm, expressive editorial storytelling backed by an extensible data schema.
 * Connects the Pianist trigger to OverlayContext.openPiano() without implementing
 * the piano engine or modal (scheduled for Phase 6).
 */
export function BeyondSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { isPianoOpen, openPiano, closePiano } = useOverlay();

  // Safety guard during Phase 5 so activating the piano trigger never leaves scroll locked
  // before the Phase 6 PianoModal UI is mounted.
  useEffect(() => {
    if (!isPianoOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePiano();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closePiano, isPianoOpen]);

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

      {/* Minimal non-modal Phase 5 state indicator so OverlayContext piano state is dismissible */}
      {isPianoOpen ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[var(--z-overlay)] flex -translate-x-1/2 items-center gap-3 rounded-pill border border-white/18 bg-text-primary px-4 py-2.5 text-bg-primary shadow-modal"
        >
          <span className="h-2 w-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap font-body text-xs font-medium sm:text-sm">
            Interactive piano arrives in Phase 6.
          </span>
          <button
            type="button"
            onClick={closePiano}
            aria-label="Dismiss piano notice"
            className="inline-flex h-7 w-7 items-center justify-center rounded-pill border border-white/25 text-bg-primary transition-colors hover:bg-white/15"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}
    </section>
  );
}
