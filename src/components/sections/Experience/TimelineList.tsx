import { cn } from '@/lib/cn';
import type { ExperienceEntry } from '@/types/portfolio';

export interface TimelineListProps {
  entries: readonly ExperienceEntry[];
}

/**
 * Refined editorial timeline for professional roles.
 * Intentionally avoids generic card grids and never fabricates missing dates,
 * responsibilities, or impact metrics.
 */
export function TimelineList({ entries }: TimelineListProps) {
  return (
    <div className="relative flex flex-col">
      {/* Continuous vertical editorial hairline on tablet/desktop */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 bottom-3 left-[7px] hidden w-px bg-border-hairline md:block"
      />

      <ol className="flex flex-col" role="list">
        {entries.map((entry, index) => {
          const hasDetails = Boolean(entry.description || entry.responsibilities.length > 0);

          return (
            <li
              key={entry.id}
              data-exp-reveal
              className={cn(
                'relative grid gap-4 border-t border-border-hairline py-8 sm:py-10 md:grid-cols-12 md:gap-8 md:pl-10',
                index === entries.length - 1 && 'border-b',
              )}
            >
              {/* Timeline milestone dot */}
              <span
                aria-hidden="true"
                className="absolute top-11 left-[2px] hidden h-[11px] w-[11px] rounded-full border-2 border-bg-primary bg-accent md:block"
              />

              {/* Index & Duration column */}
              <div className="flex flex-row items-center gap-4 md:col-span-3 md:flex-col md:items-start md:gap-1.5">
                <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.08em] text-text-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-body text-sm font-semibold text-text-primary">
                  {entry.duration}
                </span>
                {entry.dateRange ? (
                  <span className="font-mono text-xs text-text-muted">{entry.dateRange}</span>
                ) : null}
              </div>

              {/* Organization & Role column */}
              <div className="flex flex-col gap-1.5 md:col-span-5">
                <h3 className="font-display-tight text-[clamp(1.65rem,3vw,2.35rem)] font-bold text-text-primary">
                  {entry.organization}
                </h3>
                <p className="font-body text-base font-medium text-text-muted">
                  {entry.role}
                </p>
              </div>

              {/* Optional expandable detail column (clean until owner adds content) */}
              <div className="flex flex-col gap-3 md:col-span-4 md:justify-center">
                {entry.description ? (
                  <p className="font-body text-sm leading-relaxed text-text-muted">
                    {entry.description}
                  </p>
                ) : null}

                {entry.responsibilities.length > 0 ? (
                  <ul className="flex flex-col gap-2 font-body text-sm text-text-primary" role="list">
                    {entry.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {!hasDetails ? (
                  <p className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-text-muted">
                    Dates &amp; role notes reserved
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
