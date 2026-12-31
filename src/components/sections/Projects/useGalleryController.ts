import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { scrollToY } from '@/lib/smoothScroll';

const DRAG_CLICK_THRESHOLD_PX = 6;
const SCROLL_PIN_DISTANCE_VH = 1.5; // Short, natural pin (~30vh per step across 0->5)
const WHEEL_IDLE_SETTLE_MS = 240;
const DRAG_VELOCITY_EMA = 0.35;
const MAX_FLICK_STEPS = 0.55;

type InteractionMode = 'IDLE' | 'SCROLL' | 'DRAG' | 'PROGRAMMATIC' | 'SETTLING';

export interface GalleryGeometry {
  cardWidth: number;
  stepX: number;
  perspective: number;
}

function computeGeometry(viewportWidth: number): GalleryGeometry {
  if (viewportWidth < 1100) {
    return {
      cardWidth: 330,
      stepX: 300,
      perspective: 1180,
    };
  }

  if (viewportWidth < 1400) {
    return {
      cardWidth: 400,
      stepX: 375,
      perspective: 1380,
    };
  }

  return {
    cardWidth: 450,
    stepX: 430,
    perspective: 1520,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clampIndex(index: number, count: number): number {
  return Math.max(0, Math.min(count - 1, index));
}

export interface UseGalleryControllerOptions {
  count: number;
  enabled: boolean;
  isLocked: boolean;
  reducedMotion: boolean;
  pinContainerRef: RefObject<HTMLElement | null>;
  cardRefs: RefObject<Array<HTMLDivElement | null>>;
  onOpenActiveProject: (index: number) => void;
}

export interface GalleryController {
  activeIndex: number;
  isDragging: boolean;
  geometry: GalleryGeometry;
  goToIndex: (nextIndex: number) => void;
  goPrev: () => void;
  goNext: () => void;
  handleCardClick: (index: number) => void;
  pointerHandlers: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onLostPointerCapture: () => void;
  };
}

/**
 * Open perspective-based horizontal product gallery controller.
 *
 * Replaces the closed CSS 3D cylinder completely:
 * - Zero closed drum math, zero back-face culling artifacts.
 * - Directly mutates card transforms from continuous `progress` ∈ [0, count - 1]
 *   with zero React re-renders per scroll/drag frame.
 * - Routes programmatic scrolls (arrows, dots, adjacent click, drag snap) through
 *   Lenis via `scrollToY()` so ONE unified timeline controls scrolling & gallery.
 * - Single authority state machine + monotonic `interactionIdRef` + queued
 *   `targetIndexRef` prevent competing animations or dropped rapid clicks.
 */
export function useGalleryController({
  count,
  enabled,
  isLocked,
  reducedMotion,
  pinContainerRef,
  cardRefs,
  onOpenActiveProject,
}: UseGalleryControllerOptions): GalleryController {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [geometry, setGeometry] = useState<GalleryGeometry>(() =>
    computeGeometry(typeof window !== 'undefined' ? window.innerWidth : 1440),
  );

  const modeRef = useRef<InteractionMode>('IDLE');
  const interactionIdRef = useRef(0);
  const progressRef = useRef(0);
  const targetIndexRef = useRef(0);
  const geometryRef = useRef(geometry);
  geometryRef.current = geometry;

  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const progressProxyRef = useRef<{ value: number }>({ value: 0 });
  const settleTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);

  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startProgress: number;
    lastX: number;
    lastTime: number;
    velocityStepsPerSec: number;
    movedBeyondClick: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startProgress: 0,
    lastX: 0,
    lastTime: 0,
    velocityStepsPerSec: 0,
    movedBeyondClick: false,
  });

  const applyCardLayout = useCallback(
    (progress: number) => {
      const cards = cardRefs.current;
      const { stepX } = geometryRef.current;

      cards.forEach((card, index) => {
        if (!card) {
          return;
        }

        const delta = index - progress;
        const absDelta = Math.abs(delta);

        // Gently compress spacing as cards move outward for natural open perspective
        const spacingFactor = 1 - Math.min(absDelta, 2.6) * 0.055;
        const x = delta * stepX * spacingFactor;
        const z = -absDelta * 96;
        const rotateY = clamp(-delta * 16, -26, 26);
        const scale = Math.max(0.62, 1 - absDelta * 0.16);

        let opacity = 1;
        if (absDelta <= 1) {
          opacity = 1 - absDelta * 0.22; // 1.0 -> 0.78
        } else if (absDelta <= 2) {
          opacity = 0.78 - (absDelta - 1) * 0.42; // 0.78 -> 0.36
        } else {
          opacity = Math.max(0, 0.36 * (1 - (absDelta - 2) / 0.65)); // Smooth vanish past 2.65
        }

        const isVisible = absDelta < 2.7;
        const isInteractive = absDelta < 1.6;
        const zIndex = Math.round(100 - absDelta * 20);

        card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(zIndex);
        card.style.visibility = isVisible ? 'visible' : 'hidden';
        card.style.pointerEvents = isInteractive ? 'auto' : 'none';
      });
    },
    [cardRefs],
  );

  const cancelInFlight = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    gsap.killTweensOf(progressProxyRef.current);
  }, []);

  const syncActiveState = useCallback((nextIndex: number) => {
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  }, []);

  const scrollYForIndex = useCallback(
    (index: number): number | null => {
      const st = scrollTriggerRef.current;
      if (!st || count <= 1) {
        return null;
      }
      const ratio = index / (count - 1);
      return st.start + ratio * (st.end - st.start);
    },
    [count],
  );

  const animateToIndex = useCallback(
    (rawIndex: number, mode: 'PROGRAMMATIC' | 'SETTLING', durationSec?: number) => {
      const targetIndex = clampIndex(rawIndex, count);
      const token = ++interactionIdRef.current;
      cancelInFlight();

      modeRef.current = mode;
      targetIndexRef.current = targetIndex;
      syncActiveState(targetIndex);

      const targetScrollY = scrollYForIndex(targetIndex);

      if (reducedMotionRef.current) {
        progressRef.current = targetIndex;
        progressProxyRef.current.value = targetIndex;
        applyCardLayout(targetIndex);
        if (targetScrollY !== null) {
          scrollToY(targetScrollY, { immediate: true });
        }
        modeRef.current = 'IDLE';
        return;
      }

      const distanceSteps = Math.max(1, Math.abs(targetIndex - progressRef.current));
      const resolvedDuration = durationSec ?? Math.min(0.72, 0.44 + distanceSteps * 0.08);

      progressProxyRef.current.value = progressRef.current;
      gsap.to(progressProxyRef.current, {
        value: targetIndex,
        duration: resolvedDuration,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => {
          if (interactionIdRef.current !== token) {
            return;
          }
          progressRef.current = progressProxyRef.current.value;
          applyCardLayout(progressRef.current);
        },
        onComplete: () => {
          if (interactionIdRef.current !== token) {
            return;
          }
          progressRef.current = targetIndex;
          applyCardLayout(targetIndex);
          modeRef.current = 'IDLE';
        },
      });

      if (targetScrollY !== null && Math.abs(window.scrollY - targetScrollY) > 1.5) {
        scrollToY(targetScrollY, {
          duration: resolvedDuration,
        });
      }
    },
    [applyCardLayout, cancelInFlight, count, scrollYForIndex, syncActiveState],
  );

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (isLockedRef.current) {
        return;
      }
      animateToIndex(nextIndex, 'PROGRAMMATIC');
    },
    [animateToIndex],
  );

  const goPrev = useCallback(() => {
    if (isLockedRef.current) {
      return;
    }
    const next = clampIndex(targetIndexRef.current - 1, count);
    if (next === targetIndexRef.current && Math.abs(progressRef.current - next) < 0.02) {
      return;
    }
    animateToIndex(next, 'PROGRAMMATIC');
  }, [animateToIndex, count]);

  const goNext = useCallback(() => {
    if (isLockedRef.current) {
      return;
    }
    const next = clampIndex(targetIndexRef.current + 1, count);
    if (next === targetIndexRef.current && Math.abs(progressRef.current - next) < 0.02) {
      return;
    }
    animateToIndex(next, 'PROGRAMMATIC');
  }, [animateToIndex, count]);

  const handleCardClick = useCallback(
    (index: number) => {
      if (isLockedRef.current) {
        return;
      }
      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }
      if (index !== targetIndexRef.current) {
        goToIndex(index);
        return;
      }
      onOpenActiveProject(index);
    },
    [goToIndex, onOpenActiveProject],
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleResize = () => {
      const next = computeGeometry(window.innerWidth);
      geometryRef.current = next;
      setGeometry(next);
      applyCardLayout(progressRef.current);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [applyCardLayout, enabled]);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    applyCardLayout(progressRef.current);
  }, [applyCardLayout, enabled, geometry.stepX]);

  // Synchronize open gallery progress with short ScrollTrigger pin (Lenis smooths wheel!)
  useGSAP(
    () => {
      if (!enabled) {
        scrollTriggerRef.current = null;
        return;
      }

      const container = pinContainerRef.current;
      if (!container) {
        return;
      }

      const maxProgress = count - 1;

      const scheduleIdleSnap = (tokenAtScroll: number) => {
        if (settleTimerRef.current !== null) {
          window.clearTimeout(settleTimerRef.current);
        }
        settleTimerRef.current = window.setTimeout(() => {
          settleTimerRef.current = null;
          if (interactionIdRef.current !== tokenAtScroll) {
            return;
          }
          if (modeRef.current !== 'SCROLL' && modeRef.current !== 'IDLE') {
            return;
          }
          if (isLockedRef.current) {
            return;
          }
          const nearest = clampIndex(Math.round(progressRef.current), count);
          if (Math.abs(progressRef.current - nearest) > 0.03) {
            animateToIndex(nearest, 'SETTLING', 0.48);
          } else {
            modeRef.current = 'IDLE';
          }
        }, WHEEL_IDLE_SETTLE_MS);
      };

      const st = ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * SCROLL_PIN_DISTANCE_VH)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (
            isLockedRef.current ||
            modeRef.current === 'DRAG' ||
            modeRef.current === 'PROGRAMMATIC' ||
            modeRef.current === 'SETTLING'
          ) {
            return;
          }

          modeRef.current = 'SCROLL';
          const token = ++interactionIdRef.current;
          const nextProgress = self.progress * maxProgress;
          progressRef.current = nextProgress;
          progressProxyRef.current.value = nextProgress;
          applyCardLayout(nextProgress);

          const nearest = clampIndex(Math.round(nextProgress), count);
          targetIndexRef.current = nearest;
          syncActiveState(nearest);

          if (!reducedMotionRef.current && self.progress > 0.01 && self.progress < 0.99) {
            scheduleIdleSnap(token);
          }
        },
        onRefresh: () => {
          if (modeRef.current === 'IDLE' || modeRef.current === 'PROGRAMMATIC') {
            progressRef.current = targetIndexRef.current;
            applyCardLayout(progressRef.current);
          }
        },
      });

      scrollTriggerRef.current = st;

      const reclaimScrollAuthority = () => {
        if (isLockedRef.current) {
          return;
        }
        if (modeRef.current === 'PROGRAMMATIC' || modeRef.current === 'SETTLING') {
          interactionIdRef.current += 1;
          cancelInFlight();
          modeRef.current = 'SCROLL';
        }
      };

      window.addEventListener('wheel', reclaimScrollAuthority, { passive: true });
      window.addEventListener('touchstart', reclaimScrollAuthority, { passive: true });

      return () => {
        window.removeEventListener('wheel', reclaimScrollAuthority);
        window.removeEventListener('touchstart', reclaimScrollAuthority);
        cancelInFlight();
        st.kill();
        scrollTriggerRef.current = null;
      };
    },
    { scope: pinContainerRef, dependencies: [enabled, count] },
  );

  // Freeze cleanly when modal opens
  useEffect(() => {
    if (isLocked) {
      interactionIdRef.current += 1;
      cancelInFlight();
      setIsDragging(false);
      dragRef.current.pointerId = null;
      modeRef.current = 'IDLE';
    }
  }, [cancelInFlight, isLocked]);

  // Safety release if window loses focus mid-drag
  useEffect(() => {
    const handleBlur = () => {
      if (dragRef.current.pointerId === null) {
        return;
      }
      dragRef.current.pointerId = null;
      setIsDragging(false);
      const nearest = clampIndex(Math.round(progressRef.current), count);
      animateToIndex(nearest, 'SETTLING', 0.42);
    };
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('blur', handleBlur);
    };
  }, [animateToIndex, count]);

  const finishDrag = useCallback(
    (releaseTarget?: EventTarget | null, pointerId?: number | null) => {
      const drag = dragRef.current;
      if (drag.pointerId === null) {
        return;
      }

      if (
        releaseTarget instanceof HTMLElement &&
        typeof pointerId === 'number' &&
        releaseTarget.hasPointerCapture(pointerId)
      ) {
        releaseTarget.releasePointerCapture(pointerId);
      }

      const wasDrag = drag.movedBeyondClick;
      const momentumOffset = clamp(drag.velocityStepsPerSec * 0.16, -MAX_FLICK_STEPS, MAX_FLICK_STEPS);
      drag.pointerId = null;
      setIsDragging(false);

      if (!wasDrag) {
        modeRef.current = 'IDLE';
        return;
      }

      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);

      const projected = clamp(progressRef.current + momentumOffset, 0, count - 1);
      const nearest = clampIndex(Math.round(projected), count);
      animateToIndex(nearest, 'SETTLING', 0.54);
    },
    [animateToIndex, count],
  );

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || isLockedRef.current || event.button !== 0) {
        return;
      }

      interactionIdRef.current += 1;
      cancelInFlight();
      modeRef.current = 'DRAG';

      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startProgress: progressRef.current,
        lastX: event.clientX,
        lastTime: performance.now(),
        velocityStepsPerSec: 0,
        movedBeyondClick: false,
      };
    },
    [cancelInFlight, enabled],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (drag.pointerId !== event.pointerId || isLockedRef.current) {
        return;
      }

      const totalDeltaX = event.clientX - drag.startX;
      if (!drag.movedBeyondClick && Math.abs(totalDeltaX) > DRAG_CLICK_THRESHOLD_PX) {
        drag.movedBeyondClick = true;
        setIsDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }

      if (!drag.movedBeyondClick) {
        return;
      }

      const stepPx = Math.max(geometryRef.current.stepX * 0.9, 240);
      const rawProgress = drag.startProgress - totalDeltaX / stepPx;

      const maxProgress = count - 1;
      let nextProgress = rawProgress;
      if (rawProgress < 0) {
        nextProgress = rawProgress * 0.25; // Soft rubber-band resistance
      } else if (rawProgress > maxProgress) {
        nextProgress = maxProgress + (rawProgress - maxProgress) * 0.25;
      }

      const now = performance.now();
      const dt = Math.max(now - drag.lastTime, 8);
      const instantVelocity = (-(event.clientX - drag.lastX) / stepPx / dt) * 1000;
      drag.velocityStepsPerSec =
        drag.velocityStepsPerSec * (1 - DRAG_VELOCITY_EMA) + instantVelocity * DRAG_VELOCITY_EMA;
      drag.lastX = event.clientX;
      drag.lastTime = now;

      progressRef.current = nextProgress;
      progressProxyRef.current.value = nextProgress;
      applyCardLayout(nextProgress);

      const nearest = clampIndex(Math.round(nextProgress), count);
      targetIndexRef.current = nearest;
      syncActiveState(nearest);
    },
    [applyCardLayout, count, syncActiveState],
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      finishDrag(event.currentTarget, event.pointerId);
    },
    [finishDrag],
  );

  const onPointerCancel = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      finishDrag(event.currentTarget, event.pointerId);
    },
    [finishDrag],
  );

  const onLostPointerCapture = useCallback(() => {
    finishDrag();
  }, [finishDrag]);

  return {
    activeIndex,
    isDragging,
    geometry,
    goToIndex,
    goPrev,
    goNext,
    handleCardClick,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
    },
  };
}
