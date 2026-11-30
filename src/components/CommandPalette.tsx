import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Cat,
  Check,
  Code2,
  Compass,
  Copy,
  Mail,
  Palette,
  Search,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { AccentTheme } from '../types/portfolio';
import {
  ESSAYS,
  PROFILE_INFO,
  PROJECTS,
  SKILLS_SUMMARY,
} from '../data/portfolioData';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onCopyEmail: () => void;
  onBookCall: () => void;
  accentTheme: AccentTheme;
  onChangeAccent: (theme: AccentTheme) => void;
  onSelectProjectById: (projectId: string) => void;
  onSelectEssayById: (essayId: string) => void;
  onSpawnCat: () => void;
}

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface TerminalLine {
  id: string;
  type: 'input' | 'output';
  text: string;
}

const ACCENT_OPTIONS: { id: AccentTheme; label: string; color: string }[] = [
  { id: 'emerald', label: 'Emerald Accent', color: '#10B981' },
  { id: 'cobalt', label: 'Cobalt Accent', color: '#60A5FA' },
  { id: 'amber', label: 'Amber Accent', color: '#F59E0B' },
  { id: 'rose', label: 'Rose Accent', color: '#FB7185' },
  { id: 'mono', label: 'Monochrome Accent', color: '#E4E4E7' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onCopyEmail,
  onBookCall,
  accentTheme,
  onChangeAccent,
  onSelectProjectById,
  onSelectEssayById,
  onSpawnCat,
}) => {
  const [mode, setMode] = useState<'commands' | 'terminal'>('commands');
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [termInput, setTermInput] = useState('');
  const [termHistory, setTermHistory] = useState<TerminalLine[]>([
    {
      id: 'init-1',
      type: 'output',
      text: 'ayush.sh — interactive portfolio shell. Type "help" for available commands.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const termInputRef = useRef<HTMLInputElement | null>(null);
  const termEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
      return;
    }
    const focusTimer = window.setTimeout(() => {
      if (mode === 'commands') {
        inputRef.current?.focus();
      } else {
        termInputRef.current?.focus();
      }
    }, 20);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen, mode]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termHistory]);

  const actions = useMemo<PaletteAction[]>(() => {
    const baseActions: PaletteAction[] = [
      {
        id: 'toggle-terminal',
        group: 'Mode',
        label: 'Switch to Interactive Terminal Mode',
        hint: 'whoami · projects · skills',
        icon: <Terminal className="w-4 h-4 text-[var(--accent)]" />,
        run: () => setMode('terminal'),
      },
      {
        id: 'book-call',
        group: 'Quick Actions',
        label: 'Book a Call',
        hint: '15–30 min',
        icon: <Calendar className="w-4 h-4 text-[var(--accent)]" />,
        run: () => {
          onClose();
          onBookCall();
        },
      },
      {
        id: 'copy-email',
        group: 'Quick Actions',
        label: 'Copy Email Address',
        hint: PROFILE_INFO.email,
        icon: <Copy className="w-4 h-4" />,
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: 'spawn-cat',
        group: 'Quick Actions',
        label: 'Spawn Cat Somewhere New',
        hint: 'meow',
        icon: <Cat className="w-4 h-4 text-[var(--accent)]" />,
        run: () => {
          onSpawnCat();
          onClose();
        },
      },
      {
        id: 'open-resume',
        group: 'Quick Actions',
        label: 'Open Resume PDF',
        hint: 'Resume.pdf',
        icon: <ArrowUpRight className="w-4 h-4 text-[var(--accent)]" />,
        run: () => {
          window.open(PROFILE_INFO.resumeUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'send-email',
        group: 'Quick Actions',
        label: 'Compose Email',
        hint: 'mailto:',
        icon: <Mail className="w-4 h-4" />,
        run: () => {
          window.location.href = `mailto:${PROFILE_INFO.email}`;
          onClose();
        },
      },
      {
        id: 'nav-work',
        group: 'Navigation',
        label: 'Jump to Featured Projects',
        hint: '#work',
        icon: <Compass className="w-4 h-4" />,
        run: () => {
          onNavigate('work');
          onClose();
        },
      },
      {
        id: 'nav-activity',
        group: 'Navigation',
        label: 'Jump to Contribution Activity',
        hint: '#activity',
        icon: <Activity className="w-4 h-4" />,
        run: () => {
          onNavigate('activity');
          onClose();
        },
      },
      {
        id: 'nav-lab',
        group: 'Navigation',
        label: 'Jump to Lab',
        hint: '#lab',
        icon: <Sparkles className="w-4 h-4" />,
        run: () => {
          onNavigate('lab');
          onClose();
        },
      },
      {
        id: 'nav-writing',
        group: 'Navigation',
        label: 'Jump to Writing',
        hint: '#writing',
        icon: <BookOpen className="w-4 h-4" />,
        run: () => {
          onNavigate('writing');
          onClose();
        },
      },
      {
        id: 'nav-guestbook',
        group: 'Navigation',
        label: 'Jump to Guestbook',
        hint: '#guestbook',
        icon: <Compass className="w-4 h-4" />,
        run: () => {
          onNavigate('guestbook');
          onClose();
        },
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Jump to Contact',
        hint: '#contact',
        icon: <Mail className="w-4 h-4" />,
        run: () => {
          onNavigate('contact');
          onClose();
        },
      },
      ...PROJECTS.map((project) => ({
        id: `project-${project.id}`,
        group: 'Projects',
        label: `Open Case Study: ${project.title}`,
        hint: project.stack.join(' · '),
        icon: <Code2 className="w-4 h-4" />,
        run: () => {
          onSelectProjectById(project.id);
          onClose();
        },
      })),
      ...ESSAYS.map((essay) => ({
        id: `essay-${essay.id}`,
        group: 'Writing',
        label: `Read Note: ${essay.title}`,
        hint: essay.readTime,
        icon: <BookOpen className="w-4 h-4" />,
        run: () => {
          onSelectEssayById(essay.id);
          onClose();
        },
      })),
      {
        id: 'social-github',
        group: 'Social Profiles',
        label: 'Open GitHub Profile',
        hint: 'github.com',
        icon: <ArrowUpRight className="w-4 h-4" />,
        run: () => {
          window.open(PROFILE_INFO.socials.github, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'social-linkedin',
        group: 'Social Profiles',
        label: 'Open LinkedIn Profile',
        hint: 'linkedin.com',
        icon: <ArrowUpRight className="w-4 h-4" />,
        run: () => {
          window.open(PROFILE_INFO.socials.linkedin, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'social-twitter',
        group: 'Social Profiles',
        label: 'Open X / Twitter Profile',
        hint: 'x.com',
        icon: <ArrowUpRight className="w-4 h-4" />,
        run: () => {
          window.open(PROFILE_INFO.socials.twitter, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'social-leetcode',
        group: 'Social Profiles',
        label: 'Open LeetCode Profile',
        hint: 'leetcode.com',
        icon: <ArrowUpRight className="w-4 h-4" />,
        run: () => {
          window.open(PROFILE_INFO.socials.leetcode, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      ...ACCENT_OPTIONS.map((theme) => ({
        id: `theme-${theme.id}`,
        group: 'Accent Theme',
        label: `Theme: ${theme.label}`,
        hint: accentTheme === theme.id ? 'Active' : undefined,
        icon:
          accentTheme === theme.id ? (
            <Check className="w-4 h-4" style={{ color: theme.color }} />
          ) : (
            <Palette className="w-4 h-4" style={{ color: theme.color }} />
          ),
        run: () => {
          onChangeAccent(theme.id);
        },
      })),
    ];
    return baseActions;
  }, [accentTheme, onBookCall, onChangeAccent, onClose, onCopyEmail, onNavigate, onSelectEssayById, onSelectProjectById, onSpawnCat]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (mode !== 'commands') return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredActions.length === 0 ? 0 : (prev + 1) % filteredActions.length
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredActions.length === 0
            ? 0
            : (prev - 1 + filteredActions.length) % filteredActions.length
        );
      } else if (e.key === 'Enter' && filteredActions[selectedIndex]) {
        e.preventDefault();
        filteredActions[selectedIndex].run();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, mode, filteredActions, selectedIndex, onClose]);

  const executeTerminalCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    const nextLines: TerminalLine[] = [
      { id: `in-${Date.now()}`, type: 'input', text: `$ ${raw.trim()}` },
    ];

    if (cmd === 'clear') {
      setTermHistory([]);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      setMode('commands');
      return;
    }

    let response = '';
    switch (cmd) {
      case 'help':
        response =
          'Commands: whoami | projects | skills | contact | call | cat | clear | exit';
        break;
      case 'call':
        onClose();
        onBookCall();
        response = 'Opening booking modal...';
        break;
      case 'cat':
        onSpawnCat();
        response = '=^._.^=  cat relocated to a new corner of the screen.';
        break;
      case 'whoami':
        response = `${PROFILE_INFO.name} — ${PROFILE_INFO.shortRole} based in ${PROFILE_INFO.location}. Building resilient systems and tactile web software.`;
        break;
      case 'projects':
        response = PROJECTS.map(
          (p, i) => `${i + 1}. ${p.title} (${p.stack.join(', ')}) — ${p.summary}`
        ).join('\n');
        break;
      case 'skills':
        response = SKILLS_SUMMARY.map(
          (s) => `${s.label}: ${s.items.join(', ')}`
        ).join('\n');
        break;
      case 'contact':
        response = `Email: ${PROFILE_INFO.email}\nPhone: ${PROFILE_INFO.phone}\nGitHub: ${PROFILE_INFO.socials.github}`;
        break;
      default:
        response = `command not found: ${cmd}. Try "help", "whoami", "projects", "skills", or "contact".`;
    }

    nextLines.push({
      id: `out-${Date.now() + 1}`,
      type: 'output',
      text: response,
    });

    setTermHistory((prev) => [...prev, ...nextLines]);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[#2A2A2F] border border-[#3A3A42] shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#3A3A42] bg-[#222226]/70">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#222226] border border-[#3A3A42]">
            <button
              type="button"
              onClick={() => setMode('commands')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
                mode === 'commands'
                  ? 'bg-[#3A3A42] text-[#F4F4F6]'
                  : 'text-[#8C8C96] hover:text-[#F4F4F6]'
              }`}
            >
              <Search className="w-3 h-3" />
              Command Menu
            </button>
            <button
              type="button"
              onClick={() => setMode('terminal')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
                mode === 'terminal'
                  ? 'bg-[#3A3A42] text-[#F4F4F6]'
                  : 'text-[#8C8C96] hover:text-[#F4F4F6]'
              }`}
            >
              <Terminal className="w-3 h-3" />
              Terminal
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="w-7 h-7 rounded-lg hover:bg-[#3A3A42] text-[#8C8C96] hover:text-[#F4F4F6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'commands' ? (
          <>
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#3A3A42]">
              <Search className="w-4 h-4 text-[#8C8C96] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, project, or theme..."
                className="w-full bg-transparent text-[14px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
              />
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2 space-y-0.5">
              {filteredActions.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-[#8C8C96]">
                  No commands match &ldquo;{query}&rdquo;
                </div>
              ) : (
                filteredActions.map((action, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => action.run()}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#3A3A42] text-[#F4F4F6]'
                          : 'text-[#B4B4BE] hover:bg-[#323238]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="shrink-0 text-[#F4F4F6]/80">
                          {action.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#F4F4F6] truncate">
                            {action.label}
                          </div>
                          <div className="font-mono text-[10.5px] text-[#8C8C96]">
                            {action.group}
                          </div>
                        </div>
                      </div>

                      {action.hint && (
                        <span className="font-mono text-[11px] text-[#8C8C96] shrink-0 max-w-[180px] truncate">
                          {action.hint}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[#3A3A42] bg-[#222226]/60 flex items-center justify-between font-mono text-[11px] text-[#8C8C96]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Execute</span>
                <span>/ or ⌘K Toggle</span>
              </div>
              <span>ESC Close</span>
            </div>
          </>
        ) : (
          <div className="p-4 bg-[#222226] font-mono text-[12.5px]">
            <div className="flex flex-wrap items-center gap-1.5 pb-3 mb-3 border-b border-[#3A3A42]">
              {['whoami', 'projects', 'skills', 'contact', 'clear'].map(
                (cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => executeTerminalCommand(cmd)}
                    className="px-2 py-0.5 rounded bg-[#2A2A2F] hover:bg-[#323238] border border-[#3A3A42] text-[11px] text-[#F4F4F6]/85 cursor-pointer transition-colors"
                  >
                    {cmd}
                  </button>
                )
              )}
            </div>

            <div className="h-60 overflow-y-auto space-y-2.5 pr-1">
              {termHistory.map((line) => (
                <div
                  key={line.id}
                  className={
                    line.type === 'input'
                      ? 'text-[var(--accent)] font-medium'
                      : 'text-[#F4F4F6]/85 whitespace-pre-wrap leading-relaxed'
                  }
                >
                  {line.text}
                </div>
              ))}
              <div ref={termEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeTerminalCommand(termInput);
                setTermInput('');
              }}
              className="mt-3 pt-3 border-t border-[#3A3A42] flex items-center gap-2"
            >
              <span className="text-[var(--accent)]">ayush@local:~$</span>
              <input
                ref={termInputRef}
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder="type a command (e.g. whoami)..."
                className="flex-1 bg-transparent text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
