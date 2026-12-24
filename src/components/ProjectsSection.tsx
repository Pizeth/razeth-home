import { useState, useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/razethData';
import type { Translations } from '../data/translations';
import { ProjectSchematic } from './ProjectSchematic';

interface ProjectsSectionProps {
  t: Translations['projects'];
  requestedProjectId?: string | null;
  onClearRequestedProject?: () => void;
}

export function ProjectsSection({
  t,
  requestedProjectId,
  onClearRequestedProject,
}: ProjectsSectionProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filters: Array<{ id: ProjectCategory; label: string }> = [
    { id: 'all', label: t.filters.all },
    { id: 'systems', label: t.filters.systems },
    { id: 'infrastructure', label: t.filters.infrastructure },
    { id: 'creative', label: t.filters.creative },
  ];

  const visibleProjects =
    filter === 'all' ? PROJECTS : PROJECTS.filter((item) => item.category === filter);

  useEffect(() => {
    if (!requestedProjectId) return;
    const match = PROJECTS.find((p) => p.id === requestedProjectId);
    if (match) {
      setFilter('all');
      setActiveProject(match);
    }
    onClearRequestedProject?.();
  }, [requestedProjectId, onClearRequestedProject]);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  return (
    <section
      id="projects"
      className="w-full py-24 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--surface-base)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
              {t.eyebrow}
            </p>
            <h2 className="font-display text-3xl lg:text-[42px] font-bold leading-[1.1] text-[var(--ink-primary)]">
              {t.headline}
            </h2>
            <p className="text-sm lg:text-[15px] leading-relaxed text-[var(--ink-muted)]">
              {t.subcopy}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl neu-inset-sm self-start lg:self-auto"
          >
            {filters.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetrical neumorphic project grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleProjects.map((project, idx) => {
            const isLead = filter === 'all' && idx === 0;
            const isWideLast = filter === 'all' && idx === 6;
            const spanClass = isLead || isWideLast ? 'lg:col-span-2' : 'lg:col-span-1';

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveProject(project)}
                className={`group text-left flex flex-col justify-between rounded-3xl neu-card overflow-hidden cursor-pointer ${spanClass}`}
              >
                <div className="p-3 pb-0">
                  <div className="rounded-2xl overflow-hidden neu-inset-sm">
                    <ProjectSchematic type={project.schematic} />
                  </div>
                </div>

                <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                      <span className="text-[var(--accent-main)] tabular-nums">
                        {project.index}
                      </span>
                      <span className="mx-2 opacity-50" aria-hidden="true">
                        /
                      </span>
                      <span>{project.domain}</span>
                      <span className="mx-2 opacity-50" aria-hidden="true">
                        ·
                      </span>
                      <span>{project.stage}</span>
                    </p>

                    <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-main)] transition-colors duration-150">
                      {project.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)] max-w-[60ch]">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] text-[var(--ink-muted)] truncate">
                      {project.stack.slice(0, 3).join(' · ')}
                    </span>
                    <span className="text-xs font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-main)] transition-colors whitespace-nowrap shrink-0">
                      {t.inspectBrief}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Specification sheet modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70"
          onClick={() => setActiveProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <div
            className="w-full max-w-2xl rounded-3xl neu-surface overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 pb-0">
              <div className="rounded-2xl overflow-hidden neu-inset-sm">
                <ProjectSchematic type={activeProject.schematic} />
              </div>
            </div>

            <div className="p-7 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                    <span className="text-[var(--accent-main)] tabular-nums">
                      {activeProject.index}
                    </span>
                    <span className="mx-2 opacity-50" aria-hidden="true">
                      /
                    </span>
                    <span>{activeProject.domain}</span>
                    <span className="mx-2 opacity-50" aria-hidden="true">
                      ·
                    </span>
                    <span>{activeProject.stage}</span>
                  </p>
                  <h3
                    id="project-modal-title"
                    className="font-display text-2xl font-bold text-[var(--ink-primary)]"
                  >
                    {activeProject.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label={t.close}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl neu-btn text-[var(--ink-muted)] hover:text-[var(--ink-primary)] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                  {t.architecturalFocus}
                </p>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {activeProject.architecturalFocus}
                </p>
              </div>

              <ul className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
                {activeProject.details.map((detail, idx) => (
                  <li key={detail} className="flex items-baseline gap-3 text-sm text-[var(--ink-primary)]">
                    <span className="font-mono text-[11px] text-[var(--accent-main)] tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <p className="font-mono text-xs text-[var(--ink-muted)] pt-4 border-t border-[var(--border-hairline)]">
                {activeProject.stack.join(' · ')}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="min-h-[42px] px-5 py-2 rounded-xl neu-btn text-sm font-medium text-[var(--ink-primary)] cursor-pointer"
                >
                  {t.close}
                </button>

                {activeProject.externalLink && (
                  <a
                    href={activeProject.externalLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-xl neu-accent-btn text-white text-sm font-medium whitespace-nowrap"
                  >
                    <span>{activeProject.externalLink.label}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
