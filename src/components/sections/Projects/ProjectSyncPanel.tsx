import { Badge, Button, Icon, statusToBadgeTone } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ProjectItem } from '@/types/portfolio';

export interface ProjectSyncPanelProps {
  projects: readonly ProjectItem[];
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (index: number) => void;
  onOpenProject: (projectId: string) => void;
}

/**
 * Synchronized active-product metadata band below the cylinder / carousel.
 * Keeps title, status, category, description, CTA, arrows and dot controls
 * strictly locked to the active index.
 */
export function ProjectSyncPanel({
  projects,
  activeIndex,
  onPrev,
  onNext,
  onSelectIndex,
  onOpenProject,
}: ProjectSyncPanelProps) {
  const project = projects[activeIndex] ?? projects[0];
  if (!project) {
    return null;
  }

  const isFirst = activeIndex === 0;
  const isLast = activeIndex === projects.length - 1;

  return (
    <div className="editorial-container">
      <div className="flex flex-col gap-6 border-t border-white/12 pt-6 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
        {/* Active Product Copy */}
        <div
          key={project.id}
          className="animate-panel-reveal flex flex-col gap-3 lg:col-span-7"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.1em] text-accent">
              {project.index} / 0{projects.length}
            </span>
            <Badge
              tone={statusToBadgeTone(project.status)}
              surface="dark"
              withDot
            >
              {project.statusLabel}
            </Badge>
            <span className="font-body text-xs font-medium uppercase tracking-[0.1em] text-[#F7F7F2]/72">
              {project.category}
            </span>
          </div>

          <h3 className="font-display-tight text-[clamp(1.65rem,3vw,2.5rem)] font-bold text-[#F7F7F2]">
            {project.name}
          </h3>

          <p className="max-w-2xl font-body text-sm leading-relaxed text-[#F7F7F2]/78 sm:text-[0.975rem]">
            {project.shortDescription}
          </p>

          {project.subProducts && project.subProducts.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {project.subProducts.map((sub) => (
                <span
                  key={sub.id}
                  className="inline-flex items-center gap-1.5 rounded-pill border border-white/18 bg-[#19232D] px-3 py-1 font-mono text-xs font-semibold text-[#F7F7F2]"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {sub.name}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Synchronized Controls & Primary CTA */}
        <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() => onOpenProject(project.id)}
            >
              View Product
              <Icon name="arrow-up-right" size={16} />
            </Button>

            <div className="flex items-center gap-2" role="group" aria-label="Product navigation">
              <button
                type="button"
                data-cursor="button"
                onClick={onPrev}
                disabled={isFirst}
                aria-label="Previous product"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-white/22 bg-[#19232D] text-[#F7F7F2] transition-colors hover:border-white/40 hover:bg-[#23303E] disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon name="arrow-left" size={17} />
              </button>
              <button
                type="button"
                data-cursor="button"
                onClick={onNext}
                disabled={isLast}
                aria-label="Next product"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-white/22 bg-[#19232D] text-[#F7F7F2] transition-colors hover:border-white/40 hover:bg-[#23303E] disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon name="arrow-right" size={17} />
              </button>
            </div>
          </div>

          {/* Indicator Dots */}
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Select a product"
          >
            {projects.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${item.index} ${item.name}`}
                  onClick={() => onSelectIndex(index)}
                  className={cn(
                    'h-2 rounded-pill transition-[width,background-color] duration-250 ease-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent',
                    isActive
                      ? 'w-7 bg-accent'
                      : 'w-2 bg-white/30 hover:bg-white/60',
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
