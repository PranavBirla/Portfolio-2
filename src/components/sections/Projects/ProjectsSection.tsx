import { useCallback, useRef, useState } from 'react';
import { useOverlay } from '@/context/OverlayContext';
import { projectsData } from '@/data/projects';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks';
import { ProductGalleryPerspective } from './ProductGalleryPerspective';
import { ProjectCarouselMobile } from './ProjectCarouselMobile';
import { ProjectsFlipHeading } from './ProjectsFlipHeading';
import { ProjectSyncPanel } from './ProjectSyncPanel';
import { useGalleryController } from './useGalleryController';

/**
 * Section 02 — Projects to Products.
 * Warm editorial (#F7F7F2) open perspective-based horizontal product exhibition.
 * - Desktop & wide tablet (>= 900px): Open perspective gallery with ScrollTrigger + Lenis sync.
 * - Mobile & narrow tablet (< 900px): Native horizontal CSS scroll-snap carousel.
 */
export function ProjectsSection() {
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const isGalleryViewport = useMediaQuery('(min-width: 900px)');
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

  const gallery = useGalleryController({
    count: projectsData.length,
    enabled: isGalleryViewport,
    isLocked: isAnyOverlayOpen,
    reducedMotion,
    pinContainerRef,
    cardRefs,
    onOpenActiveProject: handleOpenByIndex,
  });

  const activeIndex = isGalleryViewport ? gallery.activeIndex : mobileIndex;

  const handlePrev = useCallback(() => {
    if (isGalleryViewport) {
      gallery.goPrev();
      return;
    }
    setMobileIndex((prev) => Math.max(0, prev - 1));
  }, [gallery, isGalleryViewport]);

  const handleNext = useCallback(() => {
    if (isGalleryViewport) {
      gallery.goNext();
      return;
    }
    setMobileIndex((prev) => Math.min(projectsData.length - 1, prev + 1));
  }, [gallery, isGalleryViewport]);

  const handleSelectIndex = useCallback(
    (index: number) => {
      if (isGalleryViewport) {
        gallery.goToIndex(index);
        return;
      }
      setMobileIndex(index);
    },
    [gallery, isGalleryViewport],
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
      aria-labelledby="work-heading"
      onKeyDown={handleKeyDown}
      className="relative isolate scroll-mt-24 overflow-hidden border-b border-border-hairline bg-bg-primary text-text-primary"
    >
      <div aria-hidden="true" className="products-abstract-art absolute inset-0">
        <span className="products-art-base" />
        <span className="products-art-surface products-art-surface--one" />
        <span className="products-art-surface products-art-surface--two" />
        <span className="products-art-surface products-art-surface--three" />
        <span className="products-art-surface products-art-surface--four" />
        <span className="products-art-highlight" />
      </div>
      <div
        ref={pinContainerRef}
        className="relative z-10 flex min-h-[100svh] flex-col justify-center gap-4 overflow-x-clip py-16 md:pt-20 md:pb-6 lg:gap-5"
      >
        <div className="editorial-container flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <ProjectsFlipHeading />

          <p className="max-w-xs font-body text-xs leading-relaxed text-text-muted sm:text-right">
            {isGalleryViewport
              ? 'Scroll, drag, or use arrows to browse. Click an adjacent product to center it, or the active one to inspect.'
              : 'Swipe through seven products and tap the active card for details.'}
          </p>
        </div>

        {isGalleryViewport ? (
          <ProductGalleryPerspective
            projects={projectsData}
            activeIndex={gallery.activeIndex}
            isDragging={gallery.isDragging}
            geometry={gallery.geometry}
            cardRefs={cardRefs}
            onCardClick={gallery.handleCardClick}
            pointerHandlers={gallery.pointerHandlers}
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
