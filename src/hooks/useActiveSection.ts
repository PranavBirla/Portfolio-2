import { useEffect, useState } from 'react';
import type { SectionId } from '@/types/portfolio';

export type NavTone = 'light' | 'dark' | 'royal';

export interface ActiveSectionState {
  activeSection: SectionId;
  navTone: NavTone;
}

const DEFAULT_SECTION_IDS: readonly SectionId[] = [
  'hero',
  'work',
  'experience',
  'skills',
  'beyond',
  'contact',
];

/**
 * Tracks the currently active section and automatically detects when the
 * floating navigation overlaps a dark (`#work`) or royal blue (`TLC`) surface.
 */
export function useActiveSection(
  sectionIds: readonly SectionId[] = DEFAULT_SECTION_IDS,
): ActiveSectionState {
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [navTone, setNavTone] = useState<NavTone>('light');

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    let rafId = 0;

    const evaluateState = () => {
      rafId = 0;
      const probeY = Math.min(Math.max(window.innerHeight * 0.28, 120), 260);
      const navProbeY = 48; // Vertical center band of the floating navigation pill

      // 1. Determine active section using viewport probe line
      let nextSection: SectionId = sectionIds[0] ?? 'hero';
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) {
          continue;
        }
        const rect = element.getBoundingClientRect();
        if (rect.top <= probeY) {
          nextSection = id;
        }
      }

      // Snap to last section when scrolled to bottom
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const lastId = sectionIds[sectionIds.length - 1];
        if (lastId) {
          nextSection = lastId;
        }
      }

      // 2. Determine floating nav contrast tone over [data-nav-theme] regions
      const themedRegions = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
      let nextTone: NavTone = 'light';
      for (const region of themedRegions) {
        const rect = region.getBoundingClientRect();
        if (rect.top <= navProbeY && rect.bottom >= navProbeY) {
          const theme = region.dataset.navTheme;
          if (theme === 'royal') {
            nextTone = 'royal';
          } else if (theme === 'dark') {
            nextTone = 'dark';
          }
          break;
        }
      }

      setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
      setNavTone((prev) => (prev === nextTone ? prev : nextTone));
    };

    const scheduleEvaluate = () => {
      if (rafId !== 0) {
        return;
      }
      rafId = window.requestAnimationFrame(evaluateState);
    };

    evaluateState();
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
    };
  }, [sectionIds]);

  return { activeSection, navTone };
}
