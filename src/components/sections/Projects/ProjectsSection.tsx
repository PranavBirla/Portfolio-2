import { useCallback, useRef, useState } from 'react';
import { useOverlay } from '@/context/OverlayContext';
import { projectsData } from '@/data/projects';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks';
import { ProjectCarouselMobile } from './ProjectCarouselMobile';
import { ProjectCylinder3D } from './ProjectCylinder3D';
import { ProjectsFlipHeading } from './ProjectsFlipHeading';
import { ProjectSyncPanel } from './ProjectSyncPanel';
import { useCylinderController } from './useCylinderController';

/**
 * Section 02 — Projects to Products.
 *
 * Desktop & wide tablet (>= 900px): Short-pinned horizontal CSS 3D cylinder (rotateY).
 * Mobile & narrow portrait tablet (< 900px): Native horizontal CSS scroll-snap carousel.
 */
export function ProjectsSection() {
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const drumRef = useRef<HTMLDivElement>(null);

  const isCylinderViewport = useMediaQuery('(min-width: 900px)');
  const reducedMotion = usePrefersReducedMotion();
  const { isAnyOverlayOpen, openProjectModal } = useOverlay();

  const [mobileIndex, setMobileIndex] = useState(0);

  const handleOpenByIndex = useCallback(
    (index: number) => {
      const target = projectsData[index];
      if (target) {
        openProjectModal(target.id);
      }
    },
    [openProjectModal],
  );

  const cylinder = useCylinderController({
    count: projectsData.length,
    enabled: isCylinderViewport,
    isLocked: isAnyOverlayOpen,
    reducedMotion,
    pinContainerRef,
    drumRef,
    onOpenActiveProject: handleOpenByIndex,
  });

  const activeIndex = isCylinderViewport ? cylinder.activeIndex : mobileIndex;

  const handlePrev = useCallback(() => {
    if (isCylinderViewport) {
      cylinder.goPrev();
      return;
    }
    setMobileIndex((prev) => Math.max(0, prev - 1));
  }, [cylinder, isCylinderViewport]);

  const handleNext = useCallback(() => {
    if (isCylinderViewport) {
      cylinder.goNext();
      return;
    }
    setMobileIndex((prev) => Math.min(projectsData.length - 1, prev + 1));
  }, [cylinder, isCylinderViewport]);

  const handleSelectIndex = useCallback(
    (index: number) => {
      if (isCylinderViewport) {
        cylinder.goToIndex(index);
        return;
      }
      setMobileIndex(index);
    },
    [cylinder, isCylinderViewport],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (isAnyOverlayOpen) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  return (
    <section
      id="work"
      data-nav-theme="dark"
      aria-labelledby="work-heading"
      onKeyDown={handleKeyDown}
      className="relative scroll-mt-24 border-y border-white/10 bg-[#111820] text-[#F7F7F2]"
    >
      <div
        ref={pinContainerRef}
        className="relative flex min-h-[100svh] flex-col justify-center gap-4 overflow-x-clip py-16 md:pt-20 md:pb-6 lg:gap-5"
        style={{
          background:
            'radial-gradient(ellipse 72% 54% at 50% 42%, #19232D 0%, #111820 72%)',
        }}
      >
        {/* Subtle horizontal studio hairline lighting above the stage */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />

        <div className="editorial-container flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <ProjectsFlipHeading />

          <p className="max-w-xs font-body text-xs leading-relaxed text-[#F7F7F2]/70 sm:text-right">
            {isCylinderViewport
              ? 'Scroll, drag, or use arrows to explore. Click a side face to focus, or the front face to inspect.'
              : 'Swipe through six products and tap the active card for details.'}
          </p>
        </div>

        {/* Desktop / Wide Tablet CSS 3D Cylinder vs Mobile Native Scroll-Snap Carousel */}
        {isCylinderViewport ? (
          <ProjectCylinder3D
            projects={projectsData}
            activeIndex={cylinder.activeIndex}
            isDragging={cylinder.isDragging}
            geometry={cylinder.geometry}
            drumRef={drumRef}
            onFaceClick={cylinder.handleFaceClick}
            pointerHandlers={cylinder.pointerHandlers}
          />
        ) : (
          <ProjectCarouselMobile
            projects={projectsData}
            activeIndex={mobileIndex}
            onActiveIndexChange={setMobileIndex}
            onOpenProject={openProjectModal}
          />
        )}

        <ProjectSyncPanel
          projects={projectsData}
          activeIndex={activeIndex}
          onPrev={handlePrev}
          onNext={handleNext}
          onSelectIndex={handleSelectIndex}
          onOpenProject={openProjectModal}
        />
      </div>
    </section>
  );
}
