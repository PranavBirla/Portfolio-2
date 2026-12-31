import { siteConfig } from '@/config/site';
import { usePrefersReducedMotion } from '@/hooks';
import { smoothScrollToSection } from '@/lib/smoothScroll';

/**
 * Minimal identity footer.
 */
export function Footer() {
  const reducedMotion = usePrefersReducedMotion();
  const currentYear = new Date().getFullYear();

  const handleBackToTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    smoothScrollToSection('hero', reducedMotion);
  };

  return (
    <footer className="border-t border-white/10 bg-[#171716] text-white">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-5 py-7 sm:px-8 sm:py-8 lg:px-14">
        <p className="font-display text-sm font-bold uppercase tracking-[0.08em] sm:text-base">
          {siteConfig.ownerName}
        </p>
        <p className="font-body text-xs text-white/55">&copy; {currentYear}</p>
        <a
          href="#hero"
          onClick={handleBackToTop}
          data-cursor="interactive"
          className="font-body text-xs font-semibold text-white/70 transition-colors hover:text-[#ef675b]"
        >
          Back to top
        </a>
      </div>
    </footer>
  );
}
