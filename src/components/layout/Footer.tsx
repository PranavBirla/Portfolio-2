import { Icon } from '@/components/ui';
import { siteConfig } from '@/config/site';
import { socialLinks } from '@/config/socials';
import { usePrefersReducedMotion } from '@/hooks';

/**
 * Minimal editorial footer consuming centralized site & social configuration.
 * Unconfigured social links (href: null) are gracefully omitted from interactive links.
 */
export function Footer() {
  const reducedMotion = usePrefersReducedMotion();
  const activeSocials = socialLinks.filter(
    (link): link is typeof link & { href: string } => link.href !== null,
  );
  const currentYear = new Date().getFullYear();

  const handleBackToTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const hero = document.getElementById('hero');
    hero?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', '#hero');
  };

  return (
    <footer className="border-t border-border-hairline bg-bg-primary">
      <div className="editorial-container flex flex-col gap-10 py-12 sm:py-16">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <a
              href="#hero"
              onClick={handleBackToTop}
              data-cursor="interactive"
              className="w-fit font-display text-xl font-bold tracking-[-0.025em] text-text-primary transition-opacity hover:opacity-80"
            >
              {siteConfig.ownerName}
            </a>
            <p className="font-body text-sm text-text-muted">{siteConfig.designation}</p>
          </div>

          <nav aria-label="Social links">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-3" role="list">
              {activeSocials.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    data-cursor="interactive"
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="inline-flex min-h-9 items-center gap-1 font-body text-sm font-medium text-text-muted transition-colors hover:text-text-primary"
                  >
                    <span>{link.label}</span>
                    {link.external ? <Icon name="arrow-up-right" size={14} /> : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-border-hairline pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body">
            &copy; {currentYear} {siteConfig.ownerName} &middot; {siteConfig.organization}
          </p>
          <p className="font-body">{siteConfig.challengeNote}</p>
        </div>
      </div>
    </footer>
  );
}
