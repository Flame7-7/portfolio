import React, { useEffect } from 'react';
import { ArrowUpRight, Github, Layers, ShieldAlert, X } from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { ProjectThumbnail } from './ProjectThumbnails';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectDrawer: React.FC<ProjectDrawerProps> = ({
  project,
  onClose,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl h-full bg-[#2A2A2F] border-l border-[#3A3A42] shadow-2xl overflow-y-auto p-6 sm:p-8 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#3A3A42]">
            <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#8C8C96]">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#B4B4BE]">{project.role}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study drawer"
              className="w-8 h-8 rounded-lg bg-[#323238] hover:bg-[#3A3A42] border border-[#3A3A42] text-[#B4B4BE] hover:text-[#F4F4F6] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-6">
            <h2
              id="drawer-project-title"
              className="text-[28px] font-semibold tracking-tight text-[#F4F4F6] [text-wrap:balance]"
            >
              {project.title}
            </h2>
            <p className="mt-2 text-[15px] leading-[1.65] text-[#B4B4BE]">
              {project.summary}
            </p>
          </div>

          <div className="mt-6">
            <ProjectThumbnail projectId={project.id} />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="p-3.5 rounded-lg bg-[#222226] border border-[#3A3A42]"
              >
                <div className="font-mono text-[11px] text-[#8C8C96]">
                  {metric.label}
                </div>
                <div className="mt-1 text-[17px] font-semibold text-[#F4F4F6] tabular-nums">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-[#3A3A42]">
            <div className="font-mono text-[11.5px] text-[var(--accent)] mb-2">
              Engineering Overview
            </div>
            <p className="text-[14.5px] leading-[1.65] text-[#F4F4F6]/90">
              {project.highlights}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#3A3A42]">
            <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#B4B4BE] mb-3">
              <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>System Architecture</span>
            </div>
            <ul className="space-y-2.5">
              {project.architecture.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[14px] leading-[1.6] text-[#F4F4F6]/85"
                >
                  <span className="font-mono text-[11.5px] text-[#8C8C96] mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-5 border-t border-[#3A3A42]">
            <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#B4B4BE] mb-3">
              <ShieldAlert className="w-3.5 h-3.5 text-[#B4B4BE]" />
              <span>Key Challenges Solved</span>
            </div>
            <ul className="space-y-2.5">
              {project.challenges.map((challenge, idx) => (
                <li
                  key={idx}
                  className="text-[13.5px] leading-[1.6] text-[#B4B4BE]"
                >
                  {challenge}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-5 border-t border-[#3A3A42]">
            <div className="font-mono text-[11.5px] text-[#8C8C96] mb-1.5">
              Core Stack
            </div>
            <div className="font-mono text-[12.5px] text-[#F4F4F6]">
              {project.stack.join(' · ')}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[#3A3A42] flex flex-wrap items-center gap-3">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4F4F6] text-[#1A1A1E] hover:bg-white text-[13.5px] font-medium transition-colors whitespace-nowrap"
          >
            <Github className="w-4 h-4" />
            Source Repository
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#222226] hover:bg-[#323238] border border-[#3A3A42] text-[#F4F4F6] text-[13.5px] font-medium transition-colors whitespace-nowrap"
            >
              Live Demo
              <ArrowUpRight className="w-4 h-4 text-[#8C8C96]" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
