import { Icon } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { getProjectBySlug } from '@/data/projects';
import type { ProjectItem, TheLastCommitInfo } from '@/types/portfolio';

export interface TheLastCommitBlockProps {
  data: TheLastCommitInfo;
}

/**
 * Full-bleed dark Navy (#17365D) chapter presenting The Last Commit as an
 * independent organization founded by Pranav — not a conventional job card.
 * Product links connect directly to the existing ProjectDetailModal.
 */
export function TheLastCommitBlock({ data }: TheLastCommitBlockProps) {
  const { openProjectModal } = useOverlay();

  const linkedProducts: ProjectItem[] = data.productSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter((project): project is ProjectItem => project !== undefined);

  return (
    <div
      data-nav-theme="dark"
      className="relative w-full overflow-x-clip border-y border-white/10 bg-navy text-white"
    >
      {/* Subtle architectural hairline highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <div className="editorial-container flex flex-col gap-12 py-20 sm:gap-16 sm:py-28">
        {/* Chapter Header */}
        <div data-tlc-reveal className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.1em] text-accent">
              03.B
            </span>
            <span aria-hidden="true" className="h-px w-8 bg-white/30" />
            <span className="font-body text-[var(--text-xs)] font-semibold uppercase tracking-[0.14em] text-white/80">
              Founded Organization
            </span>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h3 className="font-display-tight text-[clamp(2.5rem,7vw,5.75rem)] font-extrabold uppercase tracking-[-0.04em] text-white">
              {data.name}
              <span aria-hidden="true" className="text-accent">
                .
              </span>
            </h3>

            <div className="flex items-center gap-3 lg:pb-3">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent shrink-0" />
              <span className="font-display text-sm font-bold uppercase tracking-[0.12em] text-white sm:text-base">
                {data.role}
              </span>
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Mission & Structure */}
        <div
          data-tlc-reveal
          className="grid gap-10 border-t border-white/15 pt-10 lg:grid-cols-12 lg:gap-12"
        >
          {/* Mission & Philosophy */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <p className="font-display text-[clamp(1.35rem,2.6vw,2.15rem)] font-semibold leading-[1.28] tracking-[-0.02em] text-white">
              &ldquo;{data.mission}&rdquo;
            </p>

            <div className="flex max-w-2xl flex-col gap-4">
              {data.background.map((paragraph) => (
                <p
                  key={paragraph}
                  className="font-body text-sm leading-relaxed text-white/80 sm:text-[0.985rem]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Organization Facts Ledger */}
          <div className="flex flex-col gap-0 border-t border-white/15 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-10">
            <div className="flex flex-col gap-1 border-b border-white/15 py-4 first:pt-0">
              <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white/65">
                Leadership
              </span>
              <span className="font-display text-base font-bold text-white">
                {data.role}
              </span>
            </div>

            <div className="flex flex-col gap-1 border-b border-white/15 py-4">
              <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white/65">
                Core Team
              </span>
              <span className="font-display text-base font-bold text-white">
                Fewer than 10 active members
              </span>
            </div>

            <div className="flex flex-col gap-2 py-4">
              <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white/65">
                Organization Structure
              </span>
              <ul className="flex flex-wrap gap-x-4 gap-y-2 font-body text-sm text-white/85" role="list">
                {data.structure.map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Connected Products Index (opens existing ProjectDetailModal) */}
        <div data-tlc-reveal className="flex flex-col gap-6 border-t border-white/15 pt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                Built Under The Last Commit
              </span>
              <p className="font-body text-sm text-white/80">
                Select any initiative below to open its full product details.
              </p>
            </div>
            <p className="font-body text-xs text-white/70">{data.agentInitiativeNote}</p>
          </div>

          <ul
            className="grid grid-cols-1 border-t border-white/15 sm:grid-cols-2 lg:grid-cols-3"
            role="list"
          >
            {linkedProducts.map((product) => {
              const displayName =
                product.slug === 'ai-agents' ? 'AEGIS & THEO' : product.name;

              return (
                <li
                  key={product.id}
                  className="border-b border-white/15 sm:odd:border-r lg:odd:border-r-0 lg:[&:not(:nth-child(3n))]:border-r"
                >
                  <button
                    type="button"
                    data-cursor="interactive"
                    onClick={() => openProjectModal(product.id)}
                    className="group flex h-full w-full items-center justify-between gap-4 px-1 py-5 text-left transition-colors duration-200 hover:bg-white/[0.05] sm:px-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[0.7rem] font-semibold tracking-[0.08em] text-white/65">
                        {product.index} &middot; {product.statusLabel}
                      </span>
                      <span className="font-display text-lg font-bold tracking-[-0.02em] text-white transition-colors group-hover:text-white">
                        {displayName}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border border-white/20 text-white/80 transition-[border-color,background-color,color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink"
                    >
                      <Icon name="arrow-up-right" size={16} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
