import { useRef } from 'react';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';

/**
 * One-shot 3D typography transformation: PRO + JECTS -> PRODUCTS.
 *
 * Uses an inline-grid overlapping slot (grid-area: 1 / 1) so "PRO" never shifts
 * horizontally during the flip (zero CLS). Triggers once when entering view and
 * respects prefers-reduced-motion.
 */
export function ProjectsFlipHeading() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const jects = container.querySelector<HTMLElement>('[data-flip="jects"]');
      const ducts = container.querySelector<HTMLElement>('[data-flip="ducts"]');
      const accentDot = container.querySelector<HTMLElement>('[data-flip="dot"]');

      if (!jects || !ducts) {
        return;
      }

      const mm = gsap.matchMedia();

      // Reduced motion: display final "PRODUCTS" directly with zero 3D flip
      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set(jects, { opacity: 0, rotateX: 90, visibility: 'hidden' });
        gsap.set(ducts, { opacity: 1, rotateX: 0, visibility: 'visible' });
        if (accentDot) {
          gsap.set(accentDot, { opacity: 1, scale: 1 });
        }
      });

      // Full motion: one-shot controlled 3D flip on scroll entry
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(jects, {
          opacity: 1,
          rotateX: 0,
          visibility: 'visible',
          transformOrigin: '50% 50% -0.35em',
        });
        gsap.set(ducts, {
          opacity: 0,
          rotateX: -90,
          visibility: 'visible',
          transformOrigin: '50% 50% -0.35em',
        });
        if (accentDot) {
          gsap.set(accentDot, { opacity: 0, scale: 0.4 });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            // Wait until the heading is genuinely inside the viewport before the 720ms hold starts
            start: 'top 68%',
            once: true,
          },
        });

        // 1. Hold complete "PROJECTS" clearly (~720ms)
        tl.to({}, { duration: 0.72 })
          // 2. Flip "JECTS" out with noticeable 3D barrel rotation (~520ms)
          .to(jects, {
            rotateX: 92,
            yPercent: -12,
            opacity: 0,
            duration: 0.52,
            ease: 'power2.in',
          })
          // 3. Reveal "DUCTS" rotating into place (~660ms, subtle overlap for continuity)
          .fromTo(
            ducts,
            { rotateX: -92, yPercent: 14, opacity: 0 },
            {
              rotateX: 0,
              yPercent: 0,
              opacity: 1,
              duration: 0.66,
              ease: EASE.cinematic,
            },
            '-=0.18',
          )
          // 4. Brief hold on the completed "PRODUCTS" heading (~240ms)
          .to({}, { duration: 0.24 });

        // 5. Final signature beat: reveal TLC Orange terminal accent (~380ms -> total ~2.34s)
        if (accentDot) {
          tl.to(accentDot, {
            opacity: 1,
            scale: 1,
            duration: 0.38,
            ease: 'back.out(1.7)',
          });
        }
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.08em] text-accent">
          02
        </span>
        <span aria-hidden="true" className="h-px w-8 bg-white/25" />
        <span className="font-body text-[var(--text-xs)] font-semibold uppercase tracking-[0.14em] text-[#F7F7F2]/75">
          Selected Work
        </span>
      </div>

      <h2
        id="work-heading"
        aria-label="Projects to Products"
        className="font-display-tight flex items-baseline text-[clamp(2.35rem,6.4vw,5.25rem)] font-extrabold uppercase tracking-[-0.04em] text-[#F7F7F2]"
      >
        <span aria-hidden="true">PRO</span>
        <span
          aria-hidden="true"
          className="perspective-text inline-grid align-baseline"
        >
          <span
            data-flip="jects"
            className="preserve-3d backface-hidden col-start-1 row-start-1 inline-block will-change-transform"
          >
            JECTS
          </span>
          <span
            data-flip="ducts"
            className="preserve-3d backface-hidden col-start-1 row-start-1 inline-block will-change-transform"
          >
            DUCTS
          </span>
        </span>
        <span
          aria-hidden="true"
          data-flip="dot"
          className="ml-1.5 inline-block h-[0.18em] w-[0.18em] rounded-full bg-accent align-baseline will-change-transform"
        />
      </h2>
    </div>
  );
}
