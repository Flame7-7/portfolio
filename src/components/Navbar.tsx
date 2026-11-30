import React from 'react';
import { Command } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenCommandPalette: () => void;
}

const NAV_LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'writing', label: 'Writing' },
  { id: 'guestbook', label: 'Guestbook' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenCommandPalette,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#222226]/90 backdrop-blur-md border-b border-[#3A3A42]">
      <div className="max-w-[660px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 text-[14px] font-medium tracking-tight text-[#F4F4F6] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="6"
              fill="#2A2A2F"
              stroke="#464652"
              strokeWidth="1.25"
            />
            <path
              d="M7 16.5L11.5 7.5L14.2 13M9 13.5H13.5"
              stroke="#F4F4F6"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16.5" cy="15.5" r="1.75" fill="var(--accent)" />
          </svg>
          <span>Ayush Kashyap</span>
        </a>

        {/* Zone 2: Minimal Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden sm:flex items-center gap-6 text-[13px]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded ${
                  isActive
                    ? 'text-[#F4F4F6]'
                    : 'text-[#A0A0AB] hover:text-[#F4F4F6]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[var(--accent)] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Open command menu (Cmd+K)"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2A2A2F] hover:bg-[#323238] border border-[#3A3A42] hover:border-[#4C4C56] text-[12px] text-[#B4B4BE] hover:text-[#F4F4F6] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span className="font-mono text-[11px] inline-flex items-center gap-0.5 text-[#F4F4F6]">
            <Command className="w-3 h-3 text-[#8C8C96]" />K
          </span>
        </button>
      </div>
    </header>
  );
};
