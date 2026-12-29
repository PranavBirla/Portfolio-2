import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui';
import { navigationItems } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { useFocusTrap, usePrefersReducedMotion } from '@/hooks';
import type { NavTone } from '@/hooks';
import { cn } from '@/lib/cn';
import type { SectionId } from '@/types/portfolio';

export interface FloatingNavProps {
  activeSection: SectionId;
  tone: NavTone;
}

function scrollToSection(sectionId: SectionId, reducedMotion: boolean): void {
  const target = document.getElementById(sectionId);
  if (!target) {
    return;
  }

  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });

  const nextHash = sectionId === 'hero' ? '#hero' : `#${sectionId}`;
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, '', nextHash);
  }
}

/**
 * Minimal floating editorial navigation pill.
 * Provides smooth access to all six sections (#hero via monogram + 5 nav links),
 * active-section indication, and automatic contrast adaptation over dark navy regions.
 */
export function FloatingNav({ activeSection, tone }: FloatingNavProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const isDark = tone === 'dark';

  useFocusTrap(mobileDrawerRef, {
    active: isMenuOpen,
    onEscape: () => setIsMenuOpen(false),
    restoreFocus: true,
  });

  // Close mobile menu when crossing into desktop breakpoint
  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleDesktopChange);
    return () => {
      mediaQuery.removeEventListener('change', handleDesktopChange);
    };
  }, [isMenuOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: SectionId) => {
    event.preventDefault();
    setIsMenuOpen(false);
    scrollToSection(sectionId, reducedMotion);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-[var(--z-nav)] px-[var(--container-pad-x)] sm:top-5">
      <div className="mx-auto flex w-full max-w-[var(--container-max)] items-center justify-center md:justify-between">
        {/* Desktop / Tablet floating navigation pill */}
        <nav
          aria-label="Primary navigation"
          data-nav-tone={tone}
          className={cn(
            'pointer-events-auto hidden w-full items-center justify-between gap-6 rounded-pill border px-3 py-2 shadow-subtle transition-[background-color,border-color,color] duration-300 ease-out md:flex md:w-auto md:mx-auto',
            isDark
              ? 'border-white/18 bg-navy/95 text-white'
              : 'border-border-hairline bg-bg-primary/95 text-text-primary',
          )}
        >
          <a
            href="#hero"
            data-cursor="interactive"
            aria-label={`${siteConfig.ownerName} — back to top`}
            aria-current={activeSection === 'hero' ? 'location' : undefined}
            onClick={(event) => handleNavClick(event, 'hero')}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-pill px-3 font-display text-sm font-bold tracking-[-0.03em] transition-colors duration-200',
              isDark ? 'text-white hover:bg-white/10' : 'text-text-primary hover:bg-bg-secondary',
            )}
          >
            <span>PB</span>
            <span
              aria-hidden="true"
              className={cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                activeSection === 'hero'
                  ? 'bg-accent'
                  : isDark
                    ? 'bg-white/35'
                    : 'bg-border-strong',
              )}
            />
          </a>

          <span
            aria-hidden="true"
            className={cn('h-4 w-px', isDark ? 'bg-white/20' : 'bg-border-hairline')}
          />

          <ul className="flex items-center gap-1" role="list">
            {navigationItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    data-cursor="interactive"
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleNavClick(event, item.id)}
                    className={cn(
                      'relative inline-flex h-9 items-center gap-1.5 rounded-pill px-3.5 font-body text-sm font-medium transition-colors duration-200',
                      isActive
                        ? isDark
                          ? 'bg-white/14 font-semibold text-white'
                          : 'bg-bg-secondary font-semibold text-text-primary'
                        : isDark
                          ? 'text-white/80 hover:bg-white/10 hover:text-white'
                          : 'text-text-muted hover:bg-bg-secondary/70 hover:text-text-primary',
                    )}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent shrink-0"
                      />
                    ) : null}
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile compact bar + accessible expandable menu */}
        <div
          ref={mobileDrawerRef}
          data-nav-tone={tone}
          className="pointer-events-auto relative w-full max-w-md md:hidden"
        >
          <div
            className={cn(
              'flex items-center justify-between rounded-pill border px-3 py-2 shadow-subtle transition-[background-color,border-color,color] duration-300 ease-out',
              isDark
                ? 'border-white/18 bg-navy/95 text-white'
                : 'border-border-hairline bg-bg-primary/95 text-text-primary',
            )}
          >
            <a
              href="#hero"
              aria-label={`${siteConfig.ownerName} — back to top`}
              onClick={(event) => handleNavClick(event, 'hero')}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-pill px-3 font-display text-sm font-bold tracking-[-0.02em]',
                isDark ? 'text-white' : 'text-text-primary',
              )}
            >
              <span>PB</span>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            </a>

            <span
              className={cn(
                'font-body text-xs font-semibold uppercase tracking-[0.12em]',
                isDark ? 'text-white/75' : 'text-text-muted',
              )}
            >
              {activeSection === 'hero'
                ? 'Top'
                : navigationItems.find((item) => item.id === activeSection)?.label ?? ''}
            </span>

            <button
              type="button"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-menu"
              onClick={() => setIsMenuOpen((open) => !open)}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-pill border transition-colors duration-200',
                isDark
                  ? 'border-white/20 text-white hover:bg-white/10'
                  : 'border-border-hairline text-text-primary hover:bg-bg-secondary',
              )}
            >
              <Icon name={isMenuOpen ? 'close' : 'menu'} size={18} />
            </button>
          </div>

          {isMenuOpen ? (
            <nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              className={cn(
                'mt-2 overflow-hidden rounded-lg border p-2 shadow-modal transition-[background-color,border-color,color] duration-300 ease-out',
                isDark
                  ? 'border-white/18 bg-navy text-white'
                  : 'border-border-hairline bg-bg-primary text-text-primary',
              )}
            >
              <ul className="flex flex-col gap-1" role="list">
                <li>
                  <a
                    href="#hero"
                    aria-current={activeSection === 'hero' ? 'location' : undefined}
                    onClick={(event) => handleNavClick(event, 'hero')}
                    className={cn(
                      'flex min-h-11 items-center justify-between rounded-md px-4 font-body text-sm font-medium transition-colors',
                      activeSection === 'hero'
                        ? isDark
                          ? 'bg-white/14 font-semibold text-white'
                          : 'bg-bg-secondary font-semibold text-text-primary'
                        : isDark
                          ? 'text-white/80 hover:bg-white/10'
                          : 'text-text-muted hover:bg-bg-secondary/70 hover:text-text-primary',
                    )}
                  >
                    <span>Home</span>
                    {activeSection === 'hero' ? (
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                    ) : null}
                  </a>
                </li>
                {navigationItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(event) => handleNavClick(event, item.id)}
                        className={cn(
                          'flex min-h-11 items-center justify-between rounded-md px-4 font-body text-sm font-medium transition-colors',
                          isActive
                            ? isDark
                              ? 'bg-white/14 font-semibold text-white'
                              : 'bg-bg-secondary font-semibold text-text-primary'
                            : isDark
                              ? 'text-white/80 hover:bg-white/10'
                              : 'text-text-muted hover:bg-bg-secondary/70 hover:text-text-primary',
                        )}
                      >
                        <span>{item.label}</span>
                        {isActive ? (
                          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                        ) : null}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}
        </div>
      </div>
    </header>
  );
}
