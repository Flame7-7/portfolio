import React from 'react';
import { Command, Menu, Search, X } from 'lucide-react';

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
  const [open, setOpen] = React.useState(false);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const header = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header ref={header} className="sticky top-0 z-40 w-full bg-[#141519]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-2 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 text-[14px] font-medium tracking-tight text-[#F4F4F6] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          <svg
            width="28"
            height="28"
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

        <button
          ref={toggle}
          type="button"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen(!open)}
          className="order-last md:hidden grid place-items-center size-11 rounded-lg hover:bg-white/5"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav
          id="primary-nav"
          aria-label="Primary Navigation"
          className={`${open ? 'flex' : 'hidden'} absolute top-full inset-x-0 flex-col bg-[#141519] px-5 py-3 border-b border-white/10 shadow-xl md:static md:flex md:flex-row md:bg-transparent md:p-0 md:border-0 md:shadow-none md:gap-8 text-sm`}
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  if (open) toggle.current?.focus();
                  setOpen(false);
                  onNavigate(link.id);
                }}
                className={`relative py-3 text-left transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded ${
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
          onClick={() => {
            setOpen(false);
            onOpenCommandPalette();
          }}
          aria-label="Open command menu"
          className="ml-auto md:ml-0 inline-flex items-center justify-center size-11 md:size-auto md:px-3 md:py-2 rounded-lg md:bg-white/5 hover:bg-[#323238] md:border md:border-white/15 hover:border-[#4C4C56] text-[12px] text-[#B4B4BE] hover:text-[#F4F4F6] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <Search className="md:hidden" size={18} />
          <span className="font-mono text-xs hidden md:inline-flex items-center gap-0.5 text-[#F4F4F6]">
            <Command className="w-3 h-3 text-[#8C8C96]" />K
          </span>
        </button>
      </div>
    </header>
  );
};
