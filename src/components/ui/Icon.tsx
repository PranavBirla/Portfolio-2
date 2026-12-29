import type { SVGProps } from 'react';

export type IconName =
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'close'
  | 'chevron-down'
  | 'plus'
  | 'minus'
  | 'menu';

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

/**
 * Lightweight inline SVG icon primitive (zero external icon bundle overhead).
 */
export function Icon({ name, size = 18, ...props }: IconProps) {
  const paths = {
    'arrow-left': <path d="M19 12H5m6 6-6-6 6-6" />,
    'arrow-right': <path d="M5 12h14m-6-6 6 6-6 6" />,
    'arrow-up-right': <path d="M7 17 17 7M8 7h9v9" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    'chevron-down': <path d="m6 9 6 6 6-6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  }[name];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths}
    </svg>
  );
}
