import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SectionHeaderProps {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  invert?: boolean;
  className?: string;
  headingAs?: 'h1' | 'h2' | 'h3';
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  invert = false,
  className,
  headingAs = 'h2',
}: SectionHeaderProps) {
  const Heading = headingAs;

  return (
    <header className={cn('flex flex-col gap-4', className)}>
      <div className="flex items-center gap-3">
        {index ? (
          <span
            className={cn(
              'tabular-nums font-mono text-xs font-semibold tracking-[0.08em]',
              invert ? 'text-accent' : 'text-text-muted',
            )}
          >
            {index}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className={cn('h-px w-8', invert ? 'bg-white/25' : 'bg-border-strong')}
        />
        <span className={cn('text-eyebrow', invert && 'text-white/80')}>{eyebrow}</span>
      </div>

      <Heading
        className={cn(
          'font-display-tight text-[var(--text-3xl)] font-bold',
          invert ? 'text-white' : 'text-text-primary',
        )}
      >
        {title}
      </Heading>

      {description ? (
        <p
          className={cn(
            'max-w-2xl font-body text-[var(--text-base)] leading-relaxed',
            invert ? 'text-white/80' : 'text-text-muted',
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}
