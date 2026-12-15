import React from 'react';
import { ArrowUpRight, Cat, AudioLines, HeartPulse, Cpu } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { ProjectItem } from '../types/portfolio';

const artwork = {
  meowcall: { Icon: Cat, color: '#b2a1ff' },
  logsage: { Icon: AudioLines, color: '#7fd6fa' },
  medchain: { Icon: HeartPulse, color: '#ff9e9e' },
  'webemu-8086': { Icon: Cpu, color: '#ffc17b' },
};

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

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {PROJECTS.map((project) => {
          const { Icon, color } = artwork[project.id as keyof typeof artwork] ?? artwork["webemu-8086"];
          const leadMetric = project.metrics[0];
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="w-full flex flex-col p-5 sm:p-6 rounded-2xl bg-[#1D1E23] hover:bg-[#222329] border border-[#3A3A42] hover:border-[rgba(var(--accent-rgb),0.45)] text-left group cursor-pointer transition-all duration-200 relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span className="flex items-center justify-between w-full mb-5">
                <span className="flex items-center gap-3">
                  <span className="grid place-items-center size-11 rounded-xl" style={{ color, backgroundColor: color + '1c' }}>
                    <Icon size={25} strokeWidth={1.7} />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold tracking-tight">{project.title}</span>
                    <span className="block font-mono text-xs text-[#aaaab6]">{project.year}</span>
                  </span>
                </span>
                <ArrowUpRight className="size-5 text-[#aaaab6] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
              <span aria-hidden="true" className="flex items-center gap-1 w-full h-10 mb-4" style={{ color }}>
                {Array.from({ length: 58 }, (_, i) => {
                  const wave = Math.sin(i * 0.32) * Math.cos(i * 0.11);
                  const height = Icon === Cat ? Math.abs(wave)
                    : Icon === AudioLines ? ((i * 37) % 53) / 53 * Math.abs(Math.sin(i / 7))
                    : Icon === HeartPulse ? [0.2, 0.55, 1, 0.4, 0.15][i % 15] ?? 0
                    : Math.floor(i / 5) % 2 ? 0.65 : 0.2;
                  return <span key={i} className="flex-1 bg-current rounded-sm" style={{ height: 3 + 35 * height, opacity: 0.28 + height * 0.72 }} />;
                })}
              </span>
              <p className="flex-1 text-[15px] leading-[1.6] text-[#B4B4BE]">
                {project.summary}
              </p>

              <span className="mt-4 font-mono text-xs leading-5 text-[#aaaab6]">{project.stack.slice(0, 3).join(" · ")}</span> {leadMetric && (
                <div className="w-full mt-4 pt-4 flex-wrap border-t border-[#3A3A42]/60 flex items-center justify-between gap-3 font-mono text-[11.5px]">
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
