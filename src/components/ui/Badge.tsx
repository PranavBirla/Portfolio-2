import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { ProjectStatus } from '@/types/portfolio';

export type BadgeTone = 'neutral' | 'accent' | 'royal' | 'live' | 'in-development' | 'demonstration';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  surface?: 'light' | 'dark';
  withDot?: boolean;
  children: ReactNode;
}

const lightToneStyles: Record<BadgeTone, string> = {
  neutral: 'bg-bg-secondary text-text-muted border-border-hairline',
  accent: 'bg-accent text-accent-ink border-transparent',
  royal: 'bg-royal text-white border-transparent',
  live: 'bg-bg-secondary text-text-primary border-border-strong',
  'in-development': 'bg-bg-secondary text-text-primary border-accent/50',
  demonstration: 'bg-bg-secondary text-text-primary border-royal/45',
};

const darkToneStyles: Record<BadgeTone, string> = {
  neutral: 'bg-[#19232D] text-[#F7F7F2]/80 border-white/18',
  accent: 'bg-accent text-accent-ink border-transparent',
  royal: 'bg-royal text-white border-white/25',
  live: 'bg-[#19232D] text-[#F7F7F2] border-white/22',
  'in-development': 'bg-[#19232D] text-[#F7F7F2] border-accent/60',
  demonstration: 'bg-[#19232D] text-[#F7F7F2] border-white/30',
};

const dotColors: Record<BadgeTone, string> = {
  neutral: 'bg-border-muted',
  accent: 'bg-accent-ink',
  royal: 'bg-accent',
  live: 'bg-accent',
  'in-development': 'bg-[#F36631]',
  demonstration: 'bg-[#9CB4CE]',
};

export function statusToBadgeTone(status: ProjectStatus): BadgeTone {
  return status;
}

export function Badge({
  tone = 'neutral',
  surface = 'light',
  withDot = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  const toneStyles = surface === 'dark' ? darkToneStyles : lightToneStyles;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-body text-[0.75rem] font-semibold tracking-[0.04em] uppercase leading-none whitespace-nowrap',
        toneStyles[tone],
        className,
      )}
      {...rest}
    >
      {withDot ? (
        <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColors[tone])} />
      ) : null}
      {children}
    </span>
  );
}
