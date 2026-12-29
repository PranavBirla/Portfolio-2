import { cn } from '@/lib/cn';
import type { PlaceholderVariant } from '@/types/portfolio';

export interface PlaceholderMediaProps {
  /** Human-readable editorial label displayed inside the frame. */
  label: string;
  /** Optional index or asset tag, e.g. "01" or "AVIF/WEBP SLOT". */
  meta?: string;
  /** CSS aspect-ratio value locking layout space for zero CLS. */
  aspectRatio?: string;
  variant?: PlaceholderVariant;
  className?: string;
}

const variantLabel: Record<PlaceholderVariant, string> = {
  portrait: 'Portrait Cutout Slot',
  project: 'Project Visual Slot',
  video: 'Demo Video Slot',
  brand: 'Brand Mark Slot',
  media: 'Media Slot',
  navy: 'Organization Media Slot',
};

/**
 * Intentional editorial placeholder used until final owner assets are supplied.
 * Preserves aspect ratio (zero CLS) and avoids broken image states or stock filler.
 */
export function PlaceholderMedia({
  label,
  meta,
  aspectRatio = '16 / 10',
  variant = 'project',
  className,
}: PlaceholderMediaProps) {
  const isDark = variant === 'navy';

  return (
    <div
      role="img"
      aria-label={`${label} (${variantLabel[variant]})`}
      style={{ aspectRatio }}
      className={cn(
        'relative flex w-full flex-col justify-between overflow-hidden rounded-md border p-4 sm:p-5 select-none',
        isDark
          ? 'placeholder-grid-dark bg-navy-surface border-white/15 text-white'
          : 'placeholder-grid bg-bg-secondary border-border-hairline text-text-primary',
        className,
      )}
    >
      {/* Top corner meta row */}
      <div className="flex items-center justify-between gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em]">
        <span className={cn(isDark ? 'text-white/75' : 'text-text-muted')}>
          {variantLabel[variant]}
        </span>
        {meta ? (
          <span className={cn('tabular-nums font-mono', isDark ? 'text-accent' : 'text-text-muted')}>
            {meta}
          </span>
        ) : null}
      </div>

      {/* Center subtle editorial crosshair / portrait silhouette */}
      <div className="pointer-events-none flex flex-1 items-center justify-center py-3">
        {variant === 'portrait' ? (
          <div className="flex flex-col items-center gap-3 opacity-80" aria-hidden="true">
            <div className="h-16 w-16 rounded-full border border-border-strong bg-bg-primary/60 sm:h-20 sm:w-20" />
            <div className="h-24 w-36 rounded-t-full border border-b-0 border-border-strong bg-bg-primary/60 sm:h-32 sm:w-48" />
          </div>
        ) : variant === 'video' ? (
          <div
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-border-strong bg-bg-primary/80"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M5 3.5L12.5 8L5 12.5V3.5Z" fill="currentColor" />
            </svg>
          </div>
        ) : (
          <div aria-hidden="true" className="relative h-8 w-8">
            <span
              className={cn(
                'absolute inset-x-0 top-1/2 h-px -translate-y-1/2',
                isDark ? 'bg-white/25' : 'bg-border-strong',
              )}
            />
            <span
              className={cn(
                'absolute inset-y-0 left-1/2 w-px -translate-x-1/2',
                isDark ? 'bg-white/25' : 'bg-border-strong',
              )}
            />
          </div>
        )}
      </div>

      {/* Bottom caption */}
      <div className="flex items-end justify-between gap-3">
        <span
          className={cn(
            'font-display text-sm font-semibold leading-snug tracking-[-0.015em] sm:text-base',
            isDark ? 'text-white' : 'text-text-primary',
          )}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
        />
      </div>
    </div>
  );
}
