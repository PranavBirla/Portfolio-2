import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'royal';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type NativeButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type AnchorButtonProps = SharedButtonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = NativeButtonProps | AnchorButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  // Approved WCAG AA: dark #191B16 text on #F36631 TLC orange (~5.56:1)
  primary:
    'bg-accent text-accent-ink border border-transparent hover:brightness-[0.95] active:brightness-[0.9]',
  secondary:
    'bg-transparent text-text-primary border border-border-strong hover:bg-bg-secondary active:bg-surface-subtle',
  ghost:
    'bg-transparent text-text-primary border border-transparent hover:bg-bg-secondary',
  royal:
    'bg-royal text-white border border-transparent hover:bg-royal-surface active:brightness-95',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm gap-2',
  md: 'min-h-11 px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-12 px-6 py-3 text-base gap-2.5',
};

const baseClasses =
  'inline-flex items-center justify-center rounded-pill font-body font-semibold tracking-[-0.01em] whitespace-nowrap transition-[transform,background-color,border-color,opacity,filter] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent disabled:opacity-45 disabled:pointer-events-none select-none';

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', className, children } = props;
  const classes = cn(baseClasses, variantStyles[variant], sizeStyles[size], className);

  if ('href' in props && props.href !== undefined) {
    const {
      href,
      variant: _variant,
      size: _size,
      className: _className,
      children: _children,
      ...anchorProps
    } = props;
    return (
      <a href={href} data-cursor="button" className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  const {
    type = 'button',
    variant: _variant,
    size: _size,
    className: _className,
    children: _children,
    ...buttonProps
  } = props;

  return (
    <button type={type} data-cursor="button" className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
