import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useIsFinePointer, usePrefersReducedMotion } from '@/hooks';
import { EASE, gsap } from '@/lib/gsap';
import type { CursorState } from '@/types/portfolio';

function resolveCursorTarget(target: EventTarget | null): {
  state: CursorState;
  label: string;
  onDark: boolean;
} {
  if (!(target instanceof Element)) {
    return { state: 'default', label: '', onDark: false };
  }

  const onDark = Boolean(
    target.closest('[data-nav-theme="dark"], [data-nav-theme="royal"]'),
  );
  const cursorNode = target.closest<HTMLElement>('[data-cursor]');

  if (!cursorNode) {
    return { state: 'default', label: '', onDark };
  }

  const rawState = cursorNode.dataset.cursor;
  const label = cursorNode.dataset.cursorLabel?.trim().toUpperCase() ?? '';

  if (
    rawState === 'button' ||
    rawState === 'interactive' ||
    rawState === 'project'
  ) {
    return { state: rawState, label, onDark };
  }

  return { state: 'default', label: '', onDark };
}

/**
 * Desktop fine-pointer follower ring that preserves the native OS cursor.
 * - Zero React re-renders during pointermove (GSAP quickTo).
 * - Smoothly dissolves (scale -> 0.3, opacity -> 0) over buttons so native
 *   hover/press states remain unobstructed, and restores smoothly on leave.
 * - Adapts border contrast over dark/royal regions ([data-nav-theme="dark" | "royal"]).
 * - Never mounts on touch devices or when prefers-reduced-motion is active.
 */
export function CustomCursor() {
  const isFinePointer = useIsFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const enabled = isFinePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!ring || !labelEl) {
      return;
    }

    let hasEntered = false;
    let activeState: CursorState = 'default';
    let activeLabel = '';
    let activeOnDark = false;

    const quickX = gsap.quickTo(ring, 'x', { duration: 0.16, ease: EASE.micro });
    const quickY = gsap.quickTo(ring, 'y', { duration: 0.16, ease: EASE.micro });

    const applyVisualState = (nextState: CursorState, nextLabel: string, nextOnDark: boolean) => {
      activeState = nextState;
      activeLabel = nextLabel;
      activeOnDark = nextOnDark;

      const hasBadge = nextState === 'project' && nextLabel.length > 0;
      labelEl.textContent = hasBadge ? nextLabel : '';

      if (nextState === 'button') {
        // Approved dissolve interaction over buttons — native cursor & button remain clear
        gsap.to(ring, {
          scale: 0.3,
          opacity: 0,
          duration: 0.2,
          ease: EASE.micro,
          overwrite: 'auto',
        });
        return;
      }

      if (hasBadge) {
        gsap.to(ring, {
          width: 60,
          height: 60,
          scale: 1,
          opacity: hasEntered ? 1 : 0,
          backgroundColor: 'rgba(243, 102, 49, 0.94)',
          borderColor: 'rgba(243, 102, 49, 1)',
          duration: 0.24,
          ease: EASE.editorial,
          overwrite: 'auto',
        });
        gsap.to(labelEl, {
          opacity: 1,
          duration: 0.18,
          ease: EASE.micro,
          overwrite: 'auto',
        });
        return;
      }

      const targetSize = nextState === 'interactive' ? 44 : 32;
      const borderColor =
        nextState === 'interactive'
          ? 'rgba(243, 102, 49, 0.92)'
          : nextOnDark
            ? 'rgba(247, 247, 242, 0.58)'
            : 'rgba(25, 27, 22, 0.38)';

      gsap.to(labelEl, {
        opacity: 0,
        duration: 0.12,
        ease: EASE.micro,
        overwrite: 'auto',
      });

      gsap.to(ring, {
        width: targetSize,
        height: targetSize,
        scale: 1,
        opacity: hasEntered ? 1 : 0,
        backgroundColor: 'rgba(243, 102, 49, 0)',
        borderColor,
        duration: 0.22,
        ease: EASE.editorial,
        overwrite: 'auto',
      });
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }

      if (!hasEntered) {
        hasEntered = true;
        gsap.set(ring, { x: event.clientX, y: event.clientY });
        applyVisualState(activeState, activeLabel, activeOnDark);
      } else {
        quickX(event.clientX);
        quickY(event.clientY);
      }

      const next = resolveCursorTarget(event.target);
      if (
        next.state !== activeState ||
        next.label !== activeLabel ||
        next.onDark !== activeOnDark
      ) {
        applyVisualState(next.state, next.label, next.onDark);
      }
    };

    const handlePointerLeaveWindow = () => {
      hasEntered = false;
      gsap.to(ring, {
        opacity: 0,
        scale: 0.85,
        duration: 0.18,
        ease: EASE.micro,
        overwrite: 'auto',
      });
    };

    const handlePointerDown = () => {
      if (!hasEntered || activeState === 'button') {
        return;
      }
      gsap.to(ring, {
        scale: 0.88,
        duration: 0.12,
        ease: EASE.micro,
        overwrite: 'auto',
      });
    };

    const handlePointerUp = () => {
      if (!hasEntered || activeState === 'button') {
        return;
      }
      gsap.to(ring, {
        scale: 1,
        duration: 0.18,
        ease: EASE.editorial,
        overwrite: 'auto',
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);
    window.addEventListener('blur', handlePointerLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
      window.removeEventListener('blur', handlePointerLeaveWindow);
      gsap.killTweensOf([ring, labelEl]);
    };
  }, [enabled]);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[var(--z-cursor)] flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border will-change-transform"
      style={{
        opacity: 0,
        borderColor: 'rgba(25, 27, 22, 0.38)',
        backgroundColor: 'rgba(243, 102, 49, 0)',
      }}
    >
      <span
        ref={labelRef}
        className="font-mono text-[0.6rem] font-bold tracking-[0.1em] text-[#191B16] opacity-0 select-none"
      />
    </div>,
    document.body,
  );
}
