import { Icon } from '@/components/ui';
import { siteConfig } from '@/config/site';
import { usePrefersReducedMotion } from '@/hooks';

/**
 * Layer 3 (z-30): Minimal editorial identity metadata and scroll indicator.
 * Desktop places copy cleanly inside the warm #F7F7F2 side margins so it
 * never collides with the portrait face, hair, or shirt lettering.
 * Mobile uses a grounded editorial band cleanly beneath the portrait frame.
 */
export function HeroMetaOverlay() {
  const reducedMotion = usePrefersReducedMotion();
  const [roleLineOne, roleLineTwo] = siteConfig.designationLines;

  const handleScrollToWork = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById('work');
    if (!target) {
      return;
    }
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', '#work');
  };

  return (
    <div
      data-hero-scroll="meta"
      className="pointer-events-none absolute inset-0 z-[var(--z-hero-meta)]"
    >
      <div
        data-hero-parallax="meta"
        className="relative mx-auto flex h-full w-full max-w-[var(--container-max)] flex-col justify-between px-[var(--container-pad-x)] pt-24 pb-0 md:pt-28 md:pb-10 will-change-transform"
      >
        {/* Top editorial intro label */}
        <div
          data-hero-meta-item
          className="flex items-center justify-between gap-4 will-change-transform"
        >
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent shrink-0" />
            <span className="font-body text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-text-muted sm:text-xs">
              {siteConfig.introLabel}
            </span>
          </div>

          <span className="hidden font-mono text-xs font-medium tracking-[0.08em] text-text-muted sm:inline">
            01 / 06
          </span>
        </div>

        {/* Desktop / Laptop clean side-margin identity & scroll indicator */}
        <div className="hidden items-end justify-between gap-8 md:flex">
          <div
            data-hero-meta-item
            className="flex max-w-[240px] flex-col gap-3 will-change-transform"
          >
            <span aria-hidden="true" className="h-px w-10 bg-border-strong" />
            <p className="font-body text-xs leading-relaxed text-text-muted">
              Founder of{' '}
              <span className="font-semibold text-text-primary">{siteConfig.organization}</span>.
              Building thoughtful digital products with engineering precision.
            </p>
          </div>

          <div
            data-hero-meta-item
            className="flex flex-col items-end gap-5 text-right will-change-transform"
          >
            <div className="flex flex-col gap-0.5 font-display text-sm font-bold uppercase tracking-[0.14em] text-text-primary lg:text-[0.95rem]">
              <span>{roleLineOne}</span>
              <span className="flex items-center justify-end gap-2">
                <span aria-hidden="true" className="h-px w-5 bg-accent" />
                {roleLineTwo}
              </span>
            </div>

            <a
              href="#work"
              data-cursor="interactive"
              onClick={handleScrollToWork}
              className="pointer-events-auto group inline-flex items-center gap-2 rounded-pill border border-border-hairline bg-bg-primary/90 px-4 py-2 font-body text-xs font-semibold uppercase tracking-[0.12em] text-text-primary transition-colors duration-200 hover:border-border-strong hover:bg-bg-secondary"
            >
              <span>Scroll</span>
              <Icon
                name="chevron-down"
                size={14}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </a>
          </div>
        </div>

        {/* Mobile grounded bottom bar — sits below portrait with zero overlap */}
        <div
          data-hero-meta-item
          className="flex h-[6.25rem] items-center justify-between gap-4 border-t border-border-hairline bg-bg-primary md:hidden will-change-transform"
        >
          <div className="flex flex-col gap-0.5 font-display text-[0.72rem] font-bold uppercase tracking-[0.12em] text-text-primary">
            <span>{roleLineOne}</span>
            <span className="flex items-center gap-1.5 text-text-muted">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
              {roleLineTwo}
            </span>
          </div>

          <a
            href="#work"
            aria-label="Scroll to selected work"
            onClick={handleScrollToWork}
            className="pointer-events-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-border-hairline bg-bg-secondary text-text-primary transition-colors hover:border-border-strong"
          >
            <Icon name="chevron-down" size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
