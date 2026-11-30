import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { ProjectItem } from '../types/portfolio';

interface ProjectsGridProps {
  onSelectProject: (project: ProjectItem) => void;
}

export const ProjectsGrid: React.FC<ProjectsGridProps> = ({ onSelectProject }) => {
  return (
    <section
      id="work"
      aria-label="Featured Projects"
      className="animate-fade-up scroll-mt-20"
      style={{ animationDelay: '100ms' }}
    >
      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#3A3A42]">
        <h2 className="text-[14px] font-medium tracking-tight text-[#F4F4F6]">
          Featured Projects
        </h2>
        <span className="font-mono text-[12px] text-[#8C8C96] tabular-nums">
          {PROJECTS.length}
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {PROJECTS.map((project, idx) => {
          const leadMetric = project.metrics[0];
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="w-full p-4 rounded-xl bg-[#2A2A2F]/75 hover:bg-[#2E2E35] border border-[#3A3A42] hover:border-[rgba(var(--accent-rgb),0.45)] text-left group cursor-pointer transition-all duration-200 relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {/* Subtle left accent bar on hover */}
              <span
                aria-hidden="true"
                className="absolute left-0 top-3 bottom-3 w-[2.5px] rounded-r bg-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              />

              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-[#8C8C96] group-hover:text-[var(--accent)] transition-colors tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="text-[15px] font-medium text-[#F4F4F6] group-hover:text-white transition-colors">
                    {project.title}
                  </h3>
                  <span className="font-mono text-[11.5px] text-[#8C8C96] truncate">
                    {project.stack.slice(0, 3).join(' · ')}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 font-mono text-[12px] text-[#8C8C96] group-hover:text-[#F4F4F6] shrink-0 transition-colors tabular-nums">
                  <span>{project.year}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                </span>
              </div>

              <p className="mt-1.5 text-[14px] leading-[1.6] text-[#B4B4BE]">
                {project.summary}
              </p>

              {leadMetric && (
                <div className="mt-2.5 pt-2.5 border-t border-[#3A3A42]/60 flex items-center justify-between gap-3 font-mono text-[11.5px]">
                  <span className="text-[#8C8C96]">{project.category}</span>
                  <span className="text-[#D4D4DC]">
                    <span className="text-[var(--accent)] font-medium tabular-nums">
                      {leadMetric.value}
                    </span>{' '}
                    <span className="text-[#8C8C96]">{leadMetric.label}</span>
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};
