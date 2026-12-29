import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

/* Register GSAP plugins once across the entire application. */
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Shared easing tokens aligned with the approved animation blueprint. */
export const EASE = {
  editorial: 'power3.out',
  cinematic: 'power4.out',
  snap: 'power2.inOut',
  micro: 'power2.out',
  exit: 'power2.in',
} as const;

/** Shared duration presets (in seconds). */
export const DURATION = {
  micro: 0.2,
  fast: 0.35,
  medium: 0.55,
  slow: 0.9,
} as const;

/** Standard matchMedia queries matching PRD responsive breakpoints & motion prefs. */
export const MOTION_QUERIES = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine)',
  desktop: '(min-width: 1280px)',
  largeDesktop: '(min-width: 1440px)',
  tablet: '(min-width: 768px) and (max-width: 1279px)',
  mobile: '(max-width: 767px)',
} as const;

export { gsap, ScrollTrigger, useGSAP };
