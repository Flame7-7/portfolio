import React from 'react';
import {
  Bot,
  BrainCircuit,
  Cpu,
  Network,
  ScanSearch,
  Sparkles,
  Workflow,
  Activity,
} from 'lucide-react';

interface SkillItem {
  name: string;
  icon: React.ReactNode;
}

const ROW_ONE_STACK: SkillItem[] = [
  {
    name: 'MongoDB',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.5C12 2.5 7 8.2 7 13.5C7 17.2 9.4 19.8 11.4 20.6L12 22L12.6 20.6C14.6 19.8 17 17.2 17 13.5C17 8.2 12 2.5 12 2.5Z"
          fill="#10AA50"
        />
        <path d="M12 6.5V20.5" stroke="#085C2A" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Git',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="12"
          y="2.2"
          width="13.8"
          height="13.8"
          rx="2.5"
          transform="rotate(45 12 2.2)"
          fill="#F05033"
        />
        <circle cx="10.2" cy="9.5" r="1.4" fill="#FFF" />
        <circle cx="10.2" cy="14.8" r="1.4" fill="#FFF" />
        <circle cx="14.8" cy="12" r="1.4" fill="#FFF" />
        <path
          d="M10.2 6.8V14.8M10.2 9.5L14.8 12"
          stroke="#FFF"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: 'Python',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M11.9 3C8.6 3 8.8 4.4 8.8 4.4V6.6H12V7.3H7.4C7.4 7.3 5 7 5 10.6C5 14.2 7.1 14 7.1 14H8.4V12.2C8.4 12.2 8.3 10 10.5 10H14.2C14.2 10 16.2 10 16.2 8V4.8C16.2 4.8 16.5 3 11.9 3ZM10.1 4.4C10.5 4.4 10.8 4.7 10.8 5.1C10.8 5.5 10.5 5.8 10.1 5.8C9.7 5.8 9.4 5.5 9.4 5.1C9.4 4.7 9.7 4.4 10.1 4.4Z"
          fill="#3776AB"
        />
        <path
          d="M12.1 21C15.4 21 15.2 19.6 15.2 19.6V17.4H12V16.7H16.6C16.6 16.7 19 17 19 13.4C19 9.8 16.9 10 16.9 10H15.6V11.8C15.6 11.8 15.7 14 13.5 14H9.8C9.8 14 7.8 14 7.8 16V19.2C7.8 19.2 7.5 21 12.1 21ZM13.9 19.6C13.5 19.6 13.2 19.3 13.2 18.9C13.2 18.5 13.5 18.2 13.9 18.2C14.3 18.2 14.6 18.5 14.6 18.9C14.6 19.3 14.3 19.6 13.9 19.6Z"
          fill="#FFD43B"
        />
      </svg>
    ),
  },
  {
    name: 'React',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="1.9" fill="#61DAFB" />
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#61DAFB" strokeWidth="1.3" />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.5"
          transform="rotate(60 12 12)"
          stroke="#61DAFB"
          strokeWidth="1.3"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.5"
          transform="rotate(120 12 12)"
          stroke="#61DAFB"
          strokeWidth="1.3"
        />
      </svg>
    ),
  },
  {
    name: 'Node.js',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.6L20 7.2V16.8L12 21.4L4 16.8V7.2L12 2.6Z"
          fill="#5FA04E"
        />
        <path
          d="M12 6.8V17.2M8.8 9.2L15.2 14.8"
          stroke="#1D2A19"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: 'Express',
    icon: (
      <span className="font-mono text-[12px] font-semibold tracking-tighter text-[#B4B4BE]">
        ex
      </span>
    ),
  },
  {
    name: 'FastAPI',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#05998B" />
        <path
          d="M13 6.5L8.5 13H12L11 17.5L15.5 11H12L13 6.5Z"
          fill="#111817"
        />
      </svg>
    ),
  },
  {
    name: 'PostgreSQL',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="7" ry="3" stroke="#60A5FA" strokeWidth="1.5" />
        <path
          d="M5 6.5V12C5 13.7 8.1 15 12 15C15.9 15 19 13.7 19 12V6.5"
          stroke="#60A5FA"
          strokeWidth="1.5"
        />
        <path
          d="M5 12V17.5C5 19.2 8.1 20.5 12 20.5C15.9 20.5 19 19.2 19 17.5V12"
          stroke="#60A5FA"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    name: 'Docker',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="10" width="3" height="2.6" rx="0.4" fill="#38BDF8" />
        <rect x="8.8" y="10" width="3" height="2.6" rx="0.4" fill="#38BDF8" />
        <rect x="12.6" y="10" width="3" height="2.6" rx="0.4" fill="#38BDF8" />
        <rect x="8.8" y="6.6" width="3" height="2.6" rx="0.4" fill="#38BDF8" />
        <rect x="12.6" y="6.6" width="3" height="2.6" rx="0.4" fill="#38BDF8" />
        <path
          d="M3.5 13.8H19.5C19.5 17.4 16.4 19.5 11.6 19.5C6.8 19.5 3.5 17.2 3.5 13.8Z"
          fill="#0EA5E9"
        />
      </svg>
    ),
  },
  {
    name: 'Kubernetes',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <polygon
          points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
          fill="#326CE5"
        />
        <circle cx="12" cy="12" r="2.6" stroke="#FFF" strokeWidth="1.4" />
        <path
          d="M12 6.2V9.4M12 14.6V17.8M7 9.2L9.7 10.7M14.3 13.3L17 14.8M17 9.2L14.3 10.7M9.7 13.3L7 14.8"
          stroke="#FFF"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: 'Next.js',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#18181B" stroke="#71717A" strokeWidth="1.2" />
        <path
          d="M8.5 16V8.5L16.5 18.2M15.5 8.5V13.2"
          stroke="#F4F4F6"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Solidity',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3L17.5 11.5L12 14.5L6.5 11.5L12 3Z" fill="#A1A1AA" />
        <path d="M12 21L6.5 12.5L12 15.5L17.5 12.5L12 21Z" fill="#71717A" />
      </svg>
    ),
  },
];

const ROW_TWO_CAPABILITIES: SkillItem[] = [
  {
    name: 'Web Scraping',
    icon: <ScanSearch className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: 'Claude Code',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4M8.5 3.6L15.5 20.4M20.4 8.5L3.6 15.5"
          stroke="#D97757"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: 'AI Agents',
    icon: <Bot className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: 'Generative AI',
    icon: <Sparkles className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: 'LLMs',
    icon: <BrainCircuit className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: 'RAG Pipelines',
    icon: <Workflow className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: 'Distributed Systems',
    icon: <Network className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: 'Observability',
    icon: <Activity className="w-4 h-4 text-[#D4D4DC]" />,
  },
  {
    name: '8086 & Emulation',
    icon: <Cpu className="w-4 h-4 text-[#D4D4DC]" />,
  },
];

export const SkillsSection: React.FC = () => {
  return (
    <section
      id="skills"
      aria-label="Skills"
      className="animate-fade-up scroll-mt-20"
      style={{ animationDelay: '140ms' }}
    >
      {/* Viewfinder corner-bracket Skills heading matching reference */}
      <div className="mb-6">
        <div className="relative inline-flex items-center justify-center px-3.5 py-1.5 bg-[#1B1B1F]">
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-[#D4D4DC]"
          />
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-[#D4D4DC]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-[#D4D4DC]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-[#D4D4DC]"
          />
          <h2 className="text-[13.5px] font-medium tracking-tight text-[#F4F4F6]">
            Skills
          </h2>
        </div>
      </div>

      {/* Dual-row horizontal icon + label marquee with faded edges */}
      <div className="skills-marquee-group space-y-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        {/* Track 1 */}
        <div className="flex w-max animate-marquee-left">
          {[0, 1].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx === 1}
              className="flex items-center gap-8 pr-8"
            >
              {ROW_ONE_STACK.map((skill) => (
                <div
                  key={`${copyIdx}-${skill.name}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-[13.5px] font-medium text-[#E4E4EA] hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 shrink-0">
                    {skill.icon}
                  </span>
                  <span>{skill.name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Track 2 */}
        <div className="flex w-max animate-marquee-right">
          {[0, 1].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx === 1}
              className="flex items-center gap-8 pr-8"
            >
              {ROW_TWO_CAPABILITIES.map((skill) => (
                <div
                  key={`${copyIdx}-${skill.name}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-[13.5px] font-medium text-[#D4D4DC] hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 shrink-0">
                    {skill.icon}
                  </span>
                  <span>{skill.name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
