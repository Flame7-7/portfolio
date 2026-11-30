import React, { useState } from 'react';
import {
  Braces,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Server,
  Terminal,
  Zap,
} from 'lucide-react';
import { TECH_STACK } from '../data/portfolioData';
import { TechCategory, TechStackItem } from '../types/portfolio';

const FILTER_TABS: { id: TechCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'languages', label: 'Languages' },
  { id: 'systems', label: 'Systems' },
  { id: 'frontend', label: 'Frontend' },
];

function getTechIcon(id: string) {
  switch (id) {
    case 'cpp':
      return <Cpu className="w-4 h-4" />;
    case 'python':
      return <Braces className="w-4 h-4" />;
    case 'java':
      return <Code2 className="w-4 h-4" />;
    case 'typescript':
      return <Zap className="w-4 h-4" />;
    case 'react':
      return <Layers className="w-4 h-4" />;
    case 'nextjs':
      return <Globe className="w-4 h-4" />;
    case 'nodejs':
      return <Server className="w-4 h-4" />;
    case 'postgresql':
      return <Database className="w-4 h-4" />;
    case 'git':
      return <GitBranch className="w-4 h-4" />;
    case 'linux':
    default:
      return <Terminal className="w-4 h-4" />;
  }
}

export const TechStackCard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TechCategory>('all');
  const [selectedTech, setSelectedTech] = useState<TechStackItem>(TECH_STACK[0]);

  const filteredItems =
    activeTab === 'all'
      ? TECH_STACK
      : TECH_STACK.filter((item) => item.category === activeTab);

  return (
    <section
      id="stack"
      aria-label="Technical Stack"
      className="animate-fade-up scroll-mt-20"
      style={{ animationDelay: '220ms' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 pb-3 border-b border-[#242429] mb-5">
        <h2 className="text-[18px] font-semibold tracking-tight text-[#EDEDEF]">
          Stack &amp; Tooling
        </h2>

        <div
          role="tablist"
          aria-label="Filter technologies"
          className="flex items-center gap-1 p-1 rounded-lg bg-[#161619] border border-[#242429] self-start sm:self-auto"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#242429] text-[#EDEDEF]'
                    : 'text-[#71717A] hover:text-[#EDEDEF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="editorial-surface rounded-xl p-5">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {filteredItems.map((tech) => {
            const isSelected = selectedTech.id === tech.id;
            return (
              <button
                key={tech.id}
                type="button"
                onClick={() => setSelectedTech(tech)}
                onMouseEnter={() => setSelectedTech(tech)}
                className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isSelected
                    ? 'bg-[#1C1C20] border-[#36363E] text-[#EDEDEF]'
                    : 'bg-[#111113] border-[#242429] text-[#A1A1AA] hover:border-[#36363E] hover:text-[#EDEDEF]'
                }`}
              >
                <span
                  className={`shrink-0 transition-colors ${
                    isSelected
                      ? 'text-[var(--accent)]'
                      : 'text-[#71717A] group-hover:text-[#EDEDEF]'
                  }`}
                >
                  {getTechIcon(tech.id)}
                </span>
                <span className="text-[13px] font-medium whitespace-nowrap truncate">
                  {tech.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#242429] flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] text-[var(--accent)]">
              {selectedTech.name}
            </span>
            <span aria-hidden="true" className="text-[#71717A]">
              ·
            </span>
            <span className="text-[#A1A1AA]">{selectedTech.detail}</span>
          </div>
          <span className="font-mono text-[11.5px] text-[#71717A] tabular-nums">
            {filteredItems.length} of {TECH_STACK.length}
          </span>
        </div>
      </div>
    </section>
  );
};
