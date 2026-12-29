import type { ThemeConfig } from '@/types/portfolio';

/**
 * JS mirror of src/styles/tokens.css for programmatic references
 * (e.g., canvas/GSAP color interpolation, metadata theme-color).
 * Keep synchronized with src/styles/tokens.css.
 */
export const themeConfig: ThemeConfig = {
  colors: {
    bgPrimary: '#F7F7F2',
    bgSecondary: '#EDEDE7',
    textPrimary: '#191B16',
    textMuted: '#5C6068',
    borderMuted: '#777B83',
    navy: '#17365D',
    accent: '#F36631',
    accentInk: '#191B16',
    white: '#FFFFFF',
  },
  fonts: {
    display: 'Manrope Variable',
    body: 'DM Sans Variable',
  },
};
