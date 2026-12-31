import { useRef } from 'react';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { HeroMetaOverlay } from './HeroMetaOverlay';
import { HeroTypography } from './HeroTypography';
import { PortraitLayer } from './PortraitLayer';

/**
 * Section 01 — Cinematic Hero.
 *
 * Architecture:
 * - Unpinned section with warm #F7F7F2 canvas and explicit stacking contexts:
 *   z-10 oversized typography -> z-20 transparent portrait PNG -> z-30 metadata.
 * - Entrance sequence keeps the portrait visible at opacity: 1 immediately
 *   for strong LCP while scaling gently and revealing typography from behind.
 * - ScrollTrigger scrub animates OUTER `[data-hero-scroll]` wrappers only.
 * - Desktop fine-pointer mouse parallax animates INNER `[data-hero-parallax]`
 *   wrappers only (paused automatically when the hero leaves the viewport).
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      // Reduced motion: keep final legible composition immediately with zero parallax
      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set(
          '[data-hero-type-line], [data-hero-portrait-img], [data-hero-meta-item], [data-hero-parallax="annotation"], [data-hero-parallax="accent"]',
          { clearProps: 'transform,opacity' },
        );
      });

      // Full motion choreography (desktop, tablet, mobile)
      mm.add(
        {
          isDesktop: `(min-width: 768px) and (prefers-reduced-motion: no-preference)`,
          isMobile: `(max-width: 767px) and (prefers-reduced-motion: no-preference)`,
          canHover: `${MOTION_QUERIES.finePointer} and (prefers-reduced-motion: no-preference)`,
        },
        (context) => {
          const isDesktop = Boolean(context.conditions?.isDesktop);
          const canHover = Boolean(context.conditions?.canHover);

          // 1. Refined entrance reveal (portrait stays opacity: 1 for LCP)
          const entrance = gsap.timeline({
            defaults: { ease: EASE.cinematic },
          });

          entrance
            .fromTo(
              '[data-hero-portrait-img]',
              { scale: 1.045 },
              { scale: 1, duration: 1.05, clearProps: 'transform' },
              0,
            )
            .fromTo(
              '[data-hero-type-line]',
              { yPercent: 105 },
              {
                yPercent: 0,
                duration: 0.95,
                stagger: 0.09,
                ease: EASE.cinematic,
                clearProps: 'transform',
              },
              0.08,
            )
            .fromTo(
              '[data-hero-meta-item]',
              { opacity: 0, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.72,
                stagger: 0.08,
                ease: EASE.editorial,
                clearProps: 'transform,opacity',
              },
              0.28,
            );

          // 2. Unpinned scrubbed ScrollTrigger parallax (outer wrappers only)
          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          });

          scrollTl
            .to(
              '[data-hero-scroll="type"]',
              {
                yPercent: isDesktop ? -24 : -10,
                ease: 'none',
              },
              0,
            )
            .to(
              '[data-hero-scroll="portrait"]',
              {
                yPercent: isDesktop ? -8 : -3,
                ease: 'none',
              },
              0,
            )
            .to(
              '[data-hero-scroll="meta"]',
              {
                yPercent: isDesktop ? -14 : -4,
                opacity: isDesktop ? 0.3 : 0.6,
                ease: 'none',
              },
              0,
            );

          // 3. Desktop fine-pointer mouse parallax (inner wrappers only)
          if (!canHover) {
            return;
          }

          const typeEl = section.querySelector<HTMLElement>('[data-hero-parallax="type"]');
          const portraitEl = section.querySelector<HTMLElement>('[data-hero-parallax="portrait"]');
          const metaEl = section.querySelector<HTMLElement>('[data-hero-parallax="meta"]');
          const annotationEl = section.querySelector<HTMLElement>(
            '[data-hero-parallax="annotation"]',
          );
          const accentEl = section.querySelector<HTMLElement>('[data-hero-parallax="accent"]');

          if (!typeEl || !portraitEl || !metaEl) {
            return;
          }

          const quickTypeX = gsap.quickTo(typeEl, 'x', { duration: 0.82, ease: EASE.editorial });
          const quickTypeY = gsap.quickTo(typeEl, 'y', { duration: 0.82, ease: EASE.editorial });
          const quickPortraitX = gsap.quickTo(portraitEl, 'x', {
            duration: 0.75,
            ease: EASE.editorial,
          });
          const quickPortraitY = gsap.quickTo(portraitEl, 'y', {
            duration: 0.75,
            ease: EASE.editorial,
          });
          const quickMetaX = gsap.quickTo(metaEl, 'x', { duration: 0.6, ease: EASE.editorial });
          const quickMetaY = gsap.quickTo(metaEl, 'y', { duration: 0.6, ease: EASE.editorial });
          const quickAnnotationX = annotationEl
            ? gsap.quickTo(annotationEl, 'x', { duration: 0.9, ease: EASE.editorial })
            : null;
          const quickAnnotationY = annotationEl
            ? gsap.quickTo(annotationEl, 'y', { duration: 0.9, ease: EASE.editorial })
            : null;
          const quickAccentX = accentEl
            ? gsap.quickTo(accentEl, 'x', { duration: 0.68, ease: EASE.editorial })
            : null;
          const quickAccentY = accentEl
            ? gsap.quickTo(accentEl, 'y', { duration: 0.68, ease: EASE.editorial })
            : null;

          let isVisible = true;

          const resetParallax = () => {
            quickTypeX(0);
            quickTypeY(0);
            quickPortraitX(0);
            quickPortraitY(0);
            quickMetaX(0);
            quickMetaY(0);
            quickAnnotationX?.(0);
            quickAnnotationY?.(0);
            quickAccentX?.(0);
            quickAccentY?.(0);
          };

          const handlePointerMove = (event: PointerEvent) => {
            if (!isVisible) {
              return;
            }
            const rect = section.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
              return;
            }

            const normalizedX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            const normalizedY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

            quickTypeX(normalizedX * -52);
            quickTypeY(normalizedY * -30);
            quickPortraitX(normalizedX * 7);
            quickPortraitY(normalizedY * 4);
            quickMetaX(normalizedX * 10);
            quickMetaY(normalizedY * 5);
            quickAnnotationX?.(normalizedX * 34);
            quickAnnotationY?.(normalizedY * 22);
            quickAccentX?.(normalizedX * -22);
            quickAccentY?.(normalizedY * -14);
          };

          const observer = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isVisible = Boolean(entry?.isIntersecting);
              if (!isVisible) {
                resetParallax();
              }
            },
            { threshold: 0 },
          );

          observer.observe(section);
          section.addEventListener('pointermove', handlePointerMove, { passive: true });
          section.addEventListener('pointerleave', resetParallax);

          return () => {
            observer.disconnect();
            section.removeEventListener('pointermove', handlePointerMove);
            section.removeEventListener('pointerleave', resetParallax);
            resetParallax();
          };
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Pranav Birla introduction"
      className="relative isolate min-h-[100svh] w-full overflow-clip border-b border-border-hairline bg-bg-primary md:min-h-[max(100svh,700px)]"
    >
      {/* Layer 1 (z-10): Oversized typography behind the portrait */}
      <HeroTypography />

      <div
        data-hero-parallax="annotation"
        className="pointer-events-none absolute top-[38svh] left-[max(1.25rem,calc((100vw-1400px)/2+3.5rem))] z-[var(--z-hero-type)] hidden items-center gap-3 text-text-muted will-change-transform lg:flex"
        aria-hidden="true"
      >
        <span className="h-px w-8 bg-border-strong" />
        <span className="font-body text-[0.64rem] font-semibold uppercase tracking-[0.16em]">
          System / Human
        </span>
      </div>

      <div
        data-hero-parallax="accent"
        className="pointer-events-none absolute top-[31svh] right-[max(1.25rem,calc((100vw-1400px)/2+3.5rem))] z-[var(--z-hero-type)] hidden items-center gap-2 will-change-transform md:flex"
        aria-hidden="true"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="h-px w-10 bg-border-strong" />
      </div>

      {/* Layer 2 (z-20): Transparent foreground portrait PNG */}
      <PortraitLayer />

      {/* Layer 3 (z-30): Supporting identity, intro label & scroll cue */}
      <HeroMetaOverlay />
    </section>
  );
}
