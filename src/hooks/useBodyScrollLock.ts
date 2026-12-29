import { useEffect } from 'react';

let activeLockCount = 0;
let savedOverflow = '';
let savedPaddingRight = '';

function lockBodyScroll(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  activeLockCount += 1;
  if (activeLockCount > 1) {
    return;
  }

  const body = document.body;
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

  savedOverflow = body.style.overflow;
  savedPaddingRight = body.style.paddingRight;

  body.style.overflow = 'hidden';
  if (scrollbarWidth > 0) {
    const computedPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${computedPadding + scrollbarWidth}px`;
  }
}

function unlockBodyScroll(): void {
  if (typeof document === 'undefined' || activeLockCount === 0) {
    return;
  }

  activeLockCount -= 1;
  if (activeLockCount > 0) {
    return;
  }

  document.body.style.overflow = savedOverflow;
  document.body.style.paddingRight = savedPaddingRight;
}

/**
 * Ref-counted body scroll lock with scrollbar-width compensation to prevent CLS.
 * Safe when multiple overlays open/transition concurrently.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) {
      return;
    }

    lockBodyScroll();
    return () => {
      unlockBodyScroll();
    };
  }, [locked]);
}
