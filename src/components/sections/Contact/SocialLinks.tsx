import { Icon } from '@/components/ui';
import { socialLinks } from '@/config/socials';

/**
 * Editorial social links ledger driven strictly by centralized src/config/socials.ts.
 * Unconfigured entries (href: null, e.g. Twitter / X) are intentionally omitted.
 */
export function SocialLinks() {
  const activeLinks = socialLinks.filter(
    (link): link is typeof link & { href: string } => link.href !== null,
  );

  return (
    <nav aria-label="Direct channels and social links">
      <ul className="flex flex-col border-t border-border-hairline" role="list">
        {activeLinks.map((link) => (
          <li key={link.id} className="border-b border-border-hairline">
            <a
              href={link.href}
              data-cursor="interactive"
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="group flex min-h-14 items-center justify-between gap-4 py-3.5 text-text-primary transition-colors duration-200 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
            >
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="min-w-24 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-text-muted transition-colors group-hover:text-accent">
                  {link.label}
                </span>
                <span className="font-body text-sm font-medium text-text-primary break-all sm:break-normal sm:text-[0.95rem]">
                  {link.handle}
                </span>
              </div>

              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-border-hairline text-text-muted transition-[border-color,background-color,color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink"
              >
                <Icon name="arrow-up-right" size={15} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
