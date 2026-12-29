import { siteConfig } from '@/config/site';

/**
 * Layer 2 (z-20): Actual transparent PNG portrait positioned IN FRONT of the
 * background typography. Uses object-fit: contain and intrinsic width/height
 * so the original aspect ratio and transparency are preserved with zero CLS.
 *
 * Wrapper separation guarantees zero transform conflicts:
 * - Outer `[data-hero-scroll="portrait"]` is owned by ScrollTrigger scrub.
 * - Middle `[data-hero-parallax="portrait"]` is owned by desktop mouse quickTo.
 * - Inner `[data-hero-portrait-img]` is owned by the one-time entrance scale.
 */
export function PortraitLayer() {
  const portrait = siteConfig.heroPortrait;

  if (!portrait) {
    return null;
  }

  return (
    <div
      data-hero-scroll="portrait"
      className="pointer-events-none absolute inset-x-0 bottom-[6.25rem] z-[var(--z-hero-portrait)] flex select-none justify-center px-3 md:bottom-0 md:px-0"
    >
      <div
        data-hero-parallax="portrait"
        className="flex w-full items-end justify-center will-change-transform"
      >
        <div
          data-hero-portrait-img
          style={{ aspectRatio: `${portrait.width} / ${portrait.height}` }}
          className="relative w-[min(92vw,420px)] max-h-[66svh] origin-bottom will-change-transform md:w-auto md:max-w-none md:max-h-none md:h-[min(85svh,760px)] lg:h-[min(90svh,860px)]"
        >
          <img
            src={portrait.fallbackSrc}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            draggable={false}
            style={{
              objectFit: 'contain',
              objectPosition: portrait.objectPosition ?? 'bottom center',
            }}
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}
