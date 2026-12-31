import type { RefObject } from 'react';
import { Badge, MediaFrame, statusToBadgeTone } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ProjectItem } from '@/types/portfolio';
import type { GalleryGeometry } from './useGalleryController';

export interface ProductGalleryPerspectiveProps {
  projects: readonly ProjectItem[];
  activeIndex: number;
  isDragging: boolean;
  geometry: GalleryGeometry;
  cardRefs: RefObject<Array<HTMLDivElement | null>>;
  onCardClick: (index: number) => void;
  pointerHandlers: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onLostPointerCapture: () => void;
  };
}

/**
 * Open perspective-based horizontal product exhibition on warm #F7F7F2 canvas.
 * - Center product stands prominent with crisp shadow & TLC Orange hairline.
 * - Flanking products recede naturally in scale, depth, and subtle rotateY angle.
 * - Zero closed cylinder drum, zero dark backdrop, zero blur filters.
 */
export function ProductGalleryPerspective({
  projects,
  activeIndex,
  isDragging,
  geometry,
  cardRefs,
  onCardClick,
  pointerHandlers,
}: ProductGalleryPerspectiveProps) {
  const { cardWidth, perspective } = geometry;
  const cardHeight = Math.round(cardWidth * 0.78);

  return (
    <div
      className={cn(
        'relative flex w-full select-none items-center justify-center overflow-x-clip py-6 touch-pan-y',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        minHeight: `${cardHeight + 56}px`,
      }}
      data-cursor="project"
      data-cursor-label={isDragging ? 'DRAG' : undefined}
      {...pointerHandlers}
    >
      {/* Subtle warm horizontal edge fades so outer cards dissolve cleanly into #F7F7F2 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-[120] w-16 bg-gradient-to-r from-bg-primary to-transparent lg:w-28"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-[120] w-16 bg-gradient-to-l from-bg-primary to-transparent lg:w-28"
      />

      <div
        className="relative h-full w-full"
        style={{
          height: `${cardHeight}px`,
          transformStyle: 'preserve-3d',
        }}
      >
        {projects.map((project, index) => {
          const isActive = index === activeIndex;
          const distance = Math.abs(index - activeIndex);
          const isTabbable = distance <= 1;
          const primaryMedia = project.media[0];

          return (
            <div
              key={project.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className="absolute top-1/2 left-1/2 will-change-transform"
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
              }}
            >
              <button
                type="button"
                onClick={() => onCardClick(index)}
                tabIndex={isTabbable ? 0 : -1}
                data-cursor="project"
                data-cursor-label={isActive ? 'VIEW' : 'FOCUS'}
                aria-label={
                  isActive
                    ? `Open ${project.name} details`
                    : `Bring ${project.name} to the center`
                }
                style={{
                  boxShadow: isActive
                    ? '0 28px 64px rgba(25, 27, 22, 0.13), 0 8px 20px rgba(25, 27, 22, 0.06)'
                    : '0 14px 32px rgba(25, 27, 22, 0.07)',
                }}
                className={cn(
                  'group relative flex h-full w-full flex-col overflow-hidden rounded-lg border text-left transition-[border-color,background-color] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
                  isActive
                    ? 'border-text-primary/18 bg-white'
                    : 'border-border-hairline bg-[#FDFDF9] hover:border-border-strong',
                )}
              >
                {/* Restrained TLC Orange top hairline on the centered active product */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 top-0 z-10 h-[3px] bg-accent transition-opacity duration-300',
                    isActive ? 'opacity-100' : 'opacity-0',
                  )}
                />

                {/* Media showcase slot */}
                <div className="p-3.5 pb-0 sm:p-4 sm:pb-0">
                  <MediaFrame
                    asset={project.thumbnail}
                    placeholderLabel={primaryMedia?.placeholderLabel ?? project.name}
                    placeholderMeta={project.index}
                    placeholderVariant={primaryMedia?.kind === 'video' ? 'video' : 'project'}
                    aspectRatio={primaryMedia?.kind === 'image' ? primaryMedia.placeholderRatio : '16 / 9'}
                    className={cn(
                      'rounded-md bg-[#EFECE5]',
                      project.id === 'gridsift'
                        ? 'mx-auto h-[230px] w-[157px]'
                        : project.id === 'tlc-bot'
                          ? 'h-[210px] w-full'
                          : 'h-[220px] w-full',
                    )}
                  />
                </div>

                {/* Editorial card caption */}
                <div className="mt-auto flex flex-col gap-2 p-4 pt-3 sm:p-5 sm:pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums font-mono text-[0.7rem] font-semibold tracking-[0.08em] text-text-muted">
                      {project.index} / 0{projects.length}
                    </span>
                    <Badge tone={statusToBadgeTone(project.status)} withDot>
                      {project.status === 'live'
                        ? 'Live'
                        : project.status === 'in-development'
                          ? 'In Dev'
                          : 'Demo'}
                    </Badge>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-display text-lg font-bold tracking-[-0.025em] text-text-primary lg:text-[1.35rem]">
                        {project.name}
                      </span>
                      <span className="mt-0.5 truncate font-body text-[0.7rem] text-text-muted">
                        {project.category}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 font-body text-[0.7rem] font-semibold uppercase tracking-[0.08em] transition-colors',
                        isActive ? 'text-text-primary' : 'text-text-muted',
                      )}
                    >
                      {isActive ? 'Open' : 'Focus'}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
