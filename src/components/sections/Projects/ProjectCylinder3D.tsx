import type { RefObject } from 'react';
import { Badge, MediaFrame, statusToBadgeTone } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ProjectItem } from '@/types/portfolio';
import { CYLINDER_STEP_DEG } from './useCylinderController';
import type { CylinderGeometry } from './useCylinderController';

export interface ProjectCylinder3DProps {
  projects: readonly ProjectItem[];
  activeIndex: number;
  isDragging: boolean;
  geometry: CylinderGeometry;
  drumRef: RefObject<HTMLDivElement | null>;
  onFaceClick: (index: number) => void;
  pointerHandlers: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onLostPointerCapture: () => void;
  };
}

/**
 * Horizontal six-face CSS 3D cylinder (rotateY, 60deg spacing).
 *
 * Rendering hygiene:
 * - Drum translates Z by -radius so the active front face renders at crisp 1:1 scale.
 * - Zero backdrop-filter or dynamic blur filters on rotating 3D faces.
 * - Adjacent faces dim cleanly with a flat warm scrim; back faces use backface-hidden.
 * - No overflow: hidden on preserve-3d ancestors (Safari WebKit compatibility).
 */
export function ProjectCylinder3D({
  projects,
  activeIndex,
  isDragging,
  geometry,
  drumRef,
  onFaceClick,
  pointerHandlers,
}: ProjectCylinder3DProps) {
  const { faceWidth, radius, perspective } = geometry;
  const faceHeight = Math.round(faceWidth * 0.8);

  return (
    <div
      className={cn(
        'relative flex w-full select-none flex-col items-center justify-center py-4 touch-pan-y',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 48%',
        minHeight: `${faceHeight + 44}px`,
      }}
      data-cursor="project"
      data-cursor-label={isDragging ? 'DRAG' : undefined}
      {...pointerHandlers}
    >
      {/* Subtle grounded studio shadow beneath the 3D cylinder (zero blur filter) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-1/2 h-10 w-[min(78vw,680px)] -translate-x-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.16) 44%, transparent 72%)',
        }}
      />

      <div
        ref={drumRef}
        className="preserve-3d relative will-change-transform"
        style={{
          width: `${faceWidth}px`,
          height: `${faceHeight}px`,
          transform: `translate3d(0, 0, ${-radius}px) rotateY(${-activeIndex * CYLINDER_STEP_DEG}deg)`,
        }}
      >
        {projects.map((project, index) => {
          const isActive = index === activeIndex;
          const distance = Math.abs(index - activeIndex);
          const isAdjacent = distance === 1;
          const isBackFace = distance >= 2;
          const faceAngle = index * CYLINDER_STEP_DEG;
          const primaryMedia = project.media[0];

          return (
            <div
              key={project.id}
              className="backface-hidden absolute inset-0"
              style={{
                transform: `rotateY(${faceAngle}deg) translateZ(${radius}px)`,
                pointerEvents: isBackFace ? 'none' : 'auto',
              }}
            >
              <button
                type="button"
                onClick={() => onFaceClick(index)}
                data-cursor="project"
                data-cursor-label={isActive ? 'VIEW' : 'FOCUS'}
                aria-label={
                  isActive
                    ? `Open ${project.name} details`
                    : `Rotate ${project.name} to the front`
                }
                tabIndex={isBackFace ? -1 : 0}
                style={
                  isActive
                    ? {
                        boxShadow:
                          '0 30px 70px rgba(0, 0, 0, 0.52), 0 8px 20px rgba(0, 0, 0, 0.3)',
                      }
                    : isAdjacent
                      ? { boxShadow: '0 18px 40px rgba(0, 0, 0, 0.34)' }
                      : undefined
                }
                className={cn(
                  'group relative flex h-full w-full flex-col overflow-hidden rounded-lg border text-left transition-[border-color,box-shadow,background-color,opacity] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
                  isActive
                    ? 'border-white/40 bg-[#F7F7F2] opacity-100'
                    : isAdjacent
                      ? 'border-white/15 bg-[#D8DDE2] opacity-90 hover:bg-[#E4E8EC] hover:opacity-100'
                      : 'border-white/10 bg-[#C6CDD4] opacity-55',
                )}
              >
                {/* Crisp TLC Orange top accent hairline on active face */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 top-0 z-10 h-[3px] bg-accent transition-opacity duration-300',
                    isActive ? 'opacity-100' : 'opacity-0',
                  )}
                />

                {/* Restrained dark-studio scrim attenuation on side faces (no blur filters) */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 z-10 bg-[#111820] transition-opacity duration-300',
                    isActive ? 'opacity-0' : isAdjacent ? 'opacity-[0.18]' : 'opacity-[0.42]',
                  )}
                />

                {/* Media slot */}
                <div className="p-3 pb-0">
                  <MediaFrame
                    asset={project.thumbnail}
                    placeholderLabel={primaryMedia?.placeholderLabel ?? project.name}
                    placeholderMeta={project.index}
                    placeholderVariant={primaryMedia?.kind === 'video' ? 'video' : 'project'}
                    aspectRatio="16 / 9"
                    className="rounded-md"
                  />
                </div>

                {/* Editorial metadata footer */}
                <div className="mt-auto flex flex-col gap-2 p-4 pt-3">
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
                    <span className="font-display text-lg font-bold tracking-[-0.025em] text-text-primary lg:text-xl">
                      {project.name}
                    </span>
                    <span className="shrink-0 font-body text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-text-muted">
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
