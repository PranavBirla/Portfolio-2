import type Lenis from 'lenis';
import type { SectionId } from '@/types/portfolio';

let activeLenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null): void {
  activeLenis = instance;
}

export function getLenis(): Lenis | null {
  return activeLenis;
}

export interface ScrollToYOptions {
  duration?: number;
  immediate?: boolean;
  onComplete?: () => void;
}

/**
 * Scroll to an exact vertical coordinate using Lenis when active,
 * otherwise native window.scrollTo (reduced motion / fallback).
 */
export function scrollToY(
  targetY: number,
  { duration = 0.75, immediate = false, onComplete }: ScrollToYOptions = {},
): void {
  if (typeof window === 'undefined') {
    return;
  }

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedY = Math.max(0, Math.min(targetY, maxScroll));

  if (activeLenis && !immediate) {
    activeLenis.scrollTo(clampedY, {
      duration,
      easing: (t) => 1 - (1 - t) ** 3,
      force: true,
      onComplete: () => {
        onComplete?.();
      },
    });
    return;
  }

  if (activeLenis && immediate) {
    activeLenis.scrollTo(clampedY, { immediate: true, force: true });
    onComplete?.();
    return;
  }

  window.scrollTo({ top: clampedY, behavior: 'auto' });
  onComplete?.();
}

/**
 * Smoothly navigate to any named portfolio section.
 * Uses Lenis when active; jumps cleanly when prefers-reduced-motion is enabled.
 */
export function smoothScrollToSection(sectionId: SectionId, reducedMotion: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }

  const target = document.getElementById(sectionId);
  if (!target) {
    return;
  }

  const nextHash = `#${sectionId}`;
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, '', nextHash);
  }

  const targetTop =
    sectionId === 'hero'
      ? 0
      : Math.max(
          0,
          Math.min(
            target.getBoundingClientRect().top + window.scrollY,
            document.documentElement.scrollHeight - window.innerHeight,
          ),
        );

  const distance = Math.abs(targetTop - window.scrollY);
  if (distance < 2) {
    return;
  }

  const duration = Math.min(1.15, Math.max(0.65, 0.5 + distance / 3400));

  scrollToY(targetTop, {
    duration,
    immediate: reducedMotion,
  });
}
