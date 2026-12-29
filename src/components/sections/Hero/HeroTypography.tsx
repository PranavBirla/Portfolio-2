import { siteConfig } from '@/config/site';

/**
 * Layer 1 (z-10): Oversized display typography genuinely positioned BEHIND
 * the transparent portrait cutout.
 *
 * Wrapper separation guarantees zero transform conflicts:
 * - Outer `[data-hero-scroll="type"]` is owned by ScrollTrigger scrub.
 * - Middle `[data-hero-parallax="type"]` is owned by desktop mouse quickTo.
 * - Inner `[data-hero-type-line]` is owned by the one-time entrance reveal.
 */
export function HeroTypography() {
  const [firstName, lastName] = siteConfig.displayNameLines;

  return (
    <div
      data-hero-scroll="type"
      className="pointer-events-none absolute inset-x-0 top-[26svh] z-[var(--z-hero-type)] flex select-none justify-center px-2 sm:top-[20svh] md:top-[15svh] lg:top-[14svh]"
    >
      <div
        data-hero-parallax="type"
        className="flex w-full max-w-[1440px] flex-col items-center text-center will-change-transform"
      >
        <h1 className="flex w-full flex-col items-center font-display font-extrabold uppercase tracking-[-0.048em] text-text-primary leading-[0.86]">
          <span className="block overflow-hidden py-[0.03em]">
            <span
              data-hero-type-line
              className="block whitespace-nowrap text-[clamp(3.85rem,20.5vw,6.8rem)] md:text-[clamp(6.2rem,15.6vw,13.2rem)] lg:text-[clamp(7.2rem,15.2vw,14rem)] will-change-transform"
            >
              {firstName}
            </span>
          </span>
          <span className="block overflow-hidden py-[0.03em]">
            <span
              data-hero-type-line
              className="block whitespace-nowrap text-[clamp(3.85rem,20.5vw,6.8rem)] md:text-[clamp(6.2rem,15.6vw,13.2rem)] lg:text-[clamp(7.2rem,15.2vw,14rem)] will-change-transform"
            >
              {lastName}
            </span>
          </span>
        </h1>
      </div>
    </div>
  );
}
