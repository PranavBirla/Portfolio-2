import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { EASE, gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

export const CYLINDER_STEP_DEG = 60;
const DRAG_CLICK_THRESHOLD_PX = 6;
const SCROLL_PIN_DISTANCE_VH = 1.6; // Short, natural pin (~32vh per transition across 0->5)
const WHEEL_IDLE_SETTLE_MS = 220;
const SCROLL_FOLLOW_STIFFNESS = 11; // Frame-rate-independent exponential damping rate
const DRAG_VELOCITY_EMA = 0.35; // Smoothed drag velocity weight for physical flick momentum
const MAX_FLICK_BOOST_DEG = 34;

type InteractionMode = 'IDLE' | 'SCROLL' | 'DRAG' | 'PROGRAMMATIC' | 'SETTLING';

export interface CylinderGeometry {
  faceWidth: number;
  faceGap: number;
  radius: number;
  perspective: number;
}

function computeGeometry(viewportWidth: number): CylinderGeometry {
  let faceWidth = 410;
  let faceGap = 36;
  let perspective = 1650;

  if (viewportWidth < 1100) {
    faceWidth = 300;
    faceGap = 24;
    perspective = 1280;
  } else if (viewportWidth < 1400) {
    faceWidth = 360;
    faceGap = 28;
    perspective = 1480;
  }

  // Exact hexagonal apothem: R = ((w + g) / 2) / tan(30deg)
  const radius = Math.round(((faceWidth + faceGap) / 2) / Math.tan(Math.PI / 6));
  return { faceWidth, faceGap, radius, perspective };
}

function clampIndex(index: number, count: number): number {
  return Math.max(0, Math.min(count - 1, index));
}

function clampAngle(angle: number, count: number): number {
  const minAngle = -(count - 1) * CYLINDER_STEP_DEG;
  return Math.max(minAngle, Math.min(0, angle));
}

function angleForIndex(index: number): number {
  return -index * CYLINDER_STEP_DEG;
}

export interface UseCylinderControllerOptions {
  count: number;
  enabled: boolean;
  isLocked: boolean;
  reducedMotion: boolean;
  pinContainerRef: RefObject<HTMLElement | null>;
  drumRef: RefObject<HTMLDivElement | null>;
  onOpenActiveProject: (index: number) => void;
}

export interface CylinderController {
  activeIndex: number;
  isDragging: boolean;
  geometry: CylinderGeometry;
  goToIndex: (nextIndex: number) => void;
  goPrev: () => void;
  goNext: () => void;
  handleFaceClick: (index: number) => void;
  pointerHandlers: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onLostPointerCapture: () => void;
  };
}

/**
 * Conflict-free horizontal CSS 3D cylinder controller (rotateY, 60deg spacing).
 *
 * Guarantees:
 * - Single authority state machine (`IDLE | SCROLL | DRAG | PROGRAMMATIC | SETTLING`).
 * - Monotonic `interactionIdRef` cancels stale `onComplete` callbacks from older tweens.
 * - Rapid arrow/dot clicks advance `targetIndexRef` (never rounded mid-flight angle).
 * - Hard tween preemption kills competing angle & window-scroll tweens immediately.
 * - Manual `wheel` / `touchmove` always reclaims control from programmatic animations.
 * - Uses `window.scrollTo({ behavior: 'instant' })` to avoid colliding with CSS smooth scroll.
 */
export function useCylinderController({
  count,
  enabled,
  isLocked,
  reducedMotion,
  pinContainerRef,
  drumRef,
  onOpenActiveProject,
}: UseCylinderControllerOptions): CylinderController {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [geometry, setGeometry] = useState<CylinderGeometry>(() =>
    computeGeometry(typeof window !== 'undefined' ? window.innerWidth : 1440),
  );

  const modeRef = useRef<InteractionMode>('IDLE');
  const interactionIdRef = useRef(0);
  const angleRef = useRef(0);
  const targetIndexRef = useRef(0);
  const geometryRef = useRef(geometry);
  geometryRef.current = geometry;

  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const angleProxyRef = useRef<{ value: number }>({ value: 0 });
  const scrollProxyRef = useRef<{ y: number }>({ y: 0 });
  const settleTimerRef = useRef<number | null>(null);
  const scrollTargetAngleRef = useRef(0);
  const scrollRafRef = useRef(0);
  const lastScrollFrameTimeRef = useRef(0);

  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startAngle: number;
    lastX: number;
    lastTime: number;
    velocityDegPerSec: number;
    movedBeyondClick: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startAngle: 0,
    lastX: 0,
    lastTime: 0,
    velocityDegPerSec: 0,
    movedBeyondClick: false,
  });

  const suppressNextClickRef = useRef(false);

  const applyDrumTransform = useCallback(
    (angleDeg: number) => {
      const drum = drumRef.current;
      if (!drum) {
        return;
      }
      const { radius } = geometryRef.current;
      drum.style.transform = `translate3d(0, 0, ${-radius}px) rotateY(${angleDeg.toFixed(3)}deg)`;
    },
    [drumRef],
  );

  const cancelInFlight = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (scrollRafRef.current !== 0) {
      window.cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = 0;
    }
    scrollTargetAngleRef.current = angleRef.current;
    gsap.killTweensOf(angleProxyRef.current);
    gsap.killTweensOf(scrollProxyRef.current);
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

      const targetAngle = angleForIndex(targetIndex);
      const targetScrollY = scrollYForIndex(targetIndex);

      if (reducedMotionRef.current) {
        angleRef.current = targetAngle;
        angleProxyRef.current.value = targetAngle;
        applyDrumTransform(targetAngle);
        if (targetScrollY !== null) {
          window.scrollTo({ top: targetScrollY, behavior: 'instant' });
        }
        modeRef.current = 'IDLE';
        return;
      }

      const distanceSteps = Math.max(1, Math.abs(targetAngle - angleRef.current) / CYLINDER_STEP_DEG);
      // Responsive lift-off with weighted physical deceleration (feels fluid even on rapid clicks)
      const resolvedDuration = durationSec ?? Math.min(0.68, 0.44 + distanceSteps * 0.075);
      const ease = EASE.editorial;

      angleProxyRef.current.value = angleRef.current;
      gsap.to(angleProxyRef.current, {
        value: targetAngle,
        duration: resolvedDuration,
        ease,
        overwrite: 'auto',
        onUpdate: () => {
          if (interactionIdRef.current !== token) {
            return;
          }
          angleRef.current = angleProxyRef.current.value;
          scrollTargetAngleRef.current = angleRef.current;
          applyDrumTransform(angleRef.current);
        },
        onComplete: () => {
          if (interactionIdRef.current !== token) {
            return;
          }
          angleRef.current = targetAngle;
          scrollTargetAngleRef.current = targetAngle;
          applyDrumTransform(targetAngle);
          modeRef.current = 'IDLE';
        },
      });

      if (targetScrollY !== null && Math.abs(window.scrollY - targetScrollY) > 1.5) {
        scrollProxyRef.current.y = window.scrollY;
        gsap.to(scrollProxyRef.current, {
          y: targetScrollY,
          duration: resolvedDuration,
          ease,
          overwrite: 'auto',
          onUpdate: () => {
            if (interactionIdRef.current !== token || isLockedRef.current) {
              return;
            }
            window.scrollTo({ top: scrollProxyRef.current.y, behavior: 'instant' });
          },
        });
      }
    },
    [applyDrumTransform, cancelInFlight, count, scrollYForIndex, syncActiveState],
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
    // Queue relative to intended targetIndexRef so rapid clicks never drop or bounce back
    const next = clampIndex(targetIndexRef.current - 1, count);
    if (next === targetIndexRef.current && Math.abs(angleRef.current - angleForIndex(next)) < 0.5) {
      return;
    }
    animateToIndex(next, 'PROGRAMMATIC');
  }, [animateToIndex, count]);

  const goNext = useCallback(() => {
    if (isLockedRef.current) {
      return;
    }
    const next = clampIndex(targetIndexRef.current + 1, count);
    if (next === targetIndexRef.current && Math.abs(angleRef.current - angleForIndex(next)) < 0.5) {
      return;
    }
    animateToIndex(next, 'PROGRAMMATIC');
  }, [animateToIndex, count]);

  const handleFaceClick = useCallback(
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

  // Track responsive geometry changes cleanly without snapping back to index 0
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleResize = () => {
      const next = computeGeometry(window.innerWidth);
      geometryRef.current = next;
      setGeometry(next);
      applyDrumTransform(angleRef.current);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [applyDrumTransform, enabled]);

  // Apply initial/updated radius transform immediately
  useEffect(() => {
    if (!enabled) {
      return;
    }
    applyDrumTransform(angleRef.current);
  }, [applyDrumTransform, enabled, geometry.radius]);

  // Set up short, natural ScrollTrigger pin for desktop/tablet cylinder mode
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

      const maxAngle = (count - 1) * CYLINDER_STEP_DEG;

      const stepScrollFollower = (now: number) => {
        scrollRafRef.current = 0;

        if (isLockedRef.current || modeRef.current !== 'SCROLL') {
          return;
        }

        const dt = Math.min(Math.max((now - lastScrollFrameTimeRef.current) / 1000, 0.004), 0.05);
        lastScrollFrameTimeRef.current = now;

        const target = scrollTargetAngleRef.current;
        const diff = target - angleRef.current;

        if (Math.abs(diff) < 0.05) {
          angleRef.current = target;
          angleProxyRef.current.value = target;
          applyDrumTransform(target);
        } else {
          const factor = 1 - Math.exp(-SCROLL_FOLLOW_STIFFNESS * dt);
          angleRef.current += diff * factor;
          angleProxyRef.current.value = angleRef.current;
          applyDrumTransform(angleRef.current);
          scrollRafRef.current = window.requestAnimationFrame(stepScrollFollower);
        }

        const nearest = clampIndex(Math.round(-angleRef.current / CYLINDER_STEP_DEG), count);
        targetIndexRef.current = nearest;
        syncActiveState(nearest);
      };

      const startScrollFollower = () => {
        if (scrollRafRef.current !== 0) {
          return;
        }
        lastScrollFrameTimeRef.current = performance.now();
        scrollRafRef.current = window.requestAnimationFrame(stepScrollFollower);
      };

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
          const nearest = clampIndex(Math.round(-scrollTargetAngleRef.current / CYLINDER_STEP_DEG), count);
          const dist = Math.abs(scrollTargetAngleRef.current - angleForIndex(nearest));
          if (dist > 1.2) {
            animateToIndex(nearest, 'SETTLING', 0.52);
          } else if (Math.abs(angleRef.current - angleForIndex(nearest)) < 0.5) {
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
          const nextAngle = -self.progress * maxAngle;
          scrollTargetAngleRef.current = nextAngle;

          if (reducedMotionRef.current) {
            angleRef.current = nextAngle;
            angleProxyRef.current.value = nextAngle;
            applyDrumTransform(nextAngle);
            const nearest = clampIndex(Math.round(-nextAngle / CYLINDER_STEP_DEG), count);
            targetIndexRef.current = nearest;
            syncActiveState(nearest);
            return;
          }

          startScrollFollower();

          if (self.progress > 0.005 && self.progress < 0.995) {
            scheduleIdleSnap(token);
          }
        },
        onRefresh: () => {
          const seated = angleForIndex(targetIndexRef.current);
          if (modeRef.current === 'IDLE' || modeRef.current === 'PROGRAMMATIC') {
            angleRef.current = seated;
            scrollTargetAngleRef.current = seated;
            applyDrumTransform(seated);
          }
        },
      });

      scrollTriggerRef.current = st;

      // User wheel / touch always reclaims authority from programmatic/settling animations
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
      window.addEventListener('touchmove', reclaimScrollAuthority, { passive: true });

      return () => {
        window.removeEventListener('wheel', reclaimScrollAuthority);
        window.removeEventListener('touchmove', reclaimScrollAuthority);
        cancelInFlight();
        st.kill();
        scrollTriggerRef.current = null;
      };
    },
    { scope: pinContainerRef, dependencies: [enabled, count] },
  );

  // Stop any running motion cleanly when modal opens
  useEffect(() => {
    if (isLocked) {
      interactionIdRef.current += 1;
      cancelInFlight();
      setIsDragging(false);
      dragRef.current.pointerId = null;
      modeRef.current = 'IDLE';
    }
  }, [cancelInFlight, isLocked]);

  // Safety net: never leave cylinder stuck in DRAG on window blur
  useEffect(() => {
    const handleBlur = () => {
      if (dragRef.current.pointerId === null) {
        return;
      }
      dragRef.current.pointerId = null;
      setIsDragging(false);
      const nearest = clampIndex(Math.round(-angleRef.current / CYLINDER_STEP_DEG), count);
      animateToIndex(nearest, 'SETTLING', 0.35);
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
      const velocityBoost = Math.max(
        -MAX_FLICK_BOOST_DEG,
        Math.min(MAX_FLICK_BOOST_DEG, drag.velocityDegPerSec * 0.14),
      );
      drag.pointerId = null;
      setIsDragging(false);

      if (!wasDrag) {
        modeRef.current = 'IDLE';
        return;
      }

      // Suppress the synthetic click event fired after pointerup when dragging
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);

      const projectedAngle = clampAngle(angleRef.current + velocityBoost, count);
      const nearest = clampIndex(Math.round(-projectedAngle / CYLINDER_STEP_DEG), count);
      animateToIndex(nearest, 'SETTLING', 0.52);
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
        startAngle: angleRef.current,
        lastX: event.clientX,
        lastTime: performance.now(),
        velocityDegPerSec: 0,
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
        // Only capture pointer once drag threshold is crossed so child face click events fire naturally
        event.currentTarget.setPointerCapture(event.pointerId);
      }

      if (!drag.movedBeyondClick) {
        return;
      }

      const sensitivity = CYLINDER_STEP_DEG / Math.max(geometryRef.current.faceWidth * 0.85, 220);
      const rawAngle = drag.startAngle + totalDeltaX * sensitivity;

      const minAngle = -(count - 1) * CYLINDER_STEP_DEG;
      let nextAngle = rawAngle;
      if (rawAngle > 0) {
        nextAngle = rawAngle * 0.25; // Soft rubber-band resistance at first face
      } else if (rawAngle < minAngle) {
        nextAngle = minAngle + (rawAngle - minAngle) * 0.25; // Soft resistance at last face
      }

      const now = performance.now();
      const dt = Math.max(now - drag.lastTime, 8);
      const instantVelocity = (((event.clientX - drag.lastX) * sensitivity) / dt) * 1000;
      drag.velocityDegPerSec =
        drag.velocityDegPerSec * (1 - DRAG_VELOCITY_EMA) + instantVelocity * DRAG_VELOCITY_EMA;
      drag.lastX = event.clientX;
      drag.lastTime = now;

      angleRef.current = nextAngle;
      scrollTargetAngleRef.current = nextAngle;
      angleProxyRef.current.value = nextAngle;
      applyDrumTransform(nextAngle);

      const nearest = clampIndex(Math.round(-nextAngle / CYLINDER_STEP_DEG), count);
      targetIndexRef.current = nearest;
      syncActiveState(nearest);
    },
    [applyDrumTransform, count, syncActiveState],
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
    handleFaceClick,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
    },
  };
}
