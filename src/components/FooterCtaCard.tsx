import React, { useState } from 'react';
import { ArrowUpRight, Calendar, Check, Copy } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

interface FooterCtaCardProps {
  onCopyEmail: () => void;
  onBookCall: () => void;
}

const SOCIAL_LINKS = [
  { label: 'GitHub', href: PROFILE_INFO.socials.github },
  { label: 'Resume', href: PROFILE_INFO.resumeUrl },
  { label: 'LinkedIn', href: PROFILE_INFO.socials.linkedin },
  { label: 'X', href: PROFILE_INFO.socials.twitter },
  { label: 'LeetCode', href: PROFILE_INFO.socials.leetcode },
];

export const FooterCtaCard: React.FC<FooterCtaCardProps> = ({
  onCopyEmail,
  onBookCall,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer
      id="contact"
      className="animate-fade-up pt-8 pb-4 border-t border-[#3A3A42] scroll-mt-20"
      style={{ animationDelay: '240ms' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[14px] font-medium text-[#F4F4F6]">
            Get in touch
          </div>
          <p className="text-[13.5px] text-[#8C8C96]">
            Available for select engineering work and collaborations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2A2A2F] hover:bg-[#323238] border border-[#3A3A42] hover:border-[#4C4C56] text-[#B4B4BE] hover:text-[#F4F4F6] font-mono text-[12px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="text-[#F4F4F6]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#8C8C96]" />
                <span>{PROFILE_INFO.email}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onBookCall}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2A2A2F] hover:bg-[#323238] border border-[#3A3A42] hover:border-[#4C4C56] text-[#F4F4F6] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Book a call</span>
          </button>

          <a
            href={`mailto:${PROFILE_INFO.email}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] text-[12.5px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>Email</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="mt-8 pt-5 border-t border-[#3A3A42]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-[13px] text-[#8C8C96] hover:text-[#F4F4F6] transition-colors whitespace-nowrap"
            >
              <span>{social.label}</span>
              <ArrowUpRight className="w-3 h-3 opacity-70" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3 font-mono text-[11.5px] text-[#8C8C96]">
          <span>© 2026 Ayush Kashyap</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            Press
            <kbd className="px-1.5 py-0.5 rounded bg-[#2A2A2F] border border-[#3A3A42] text-[10.5px] text-[#B4B4BE]">
              /
            </kbd>
            to jump
          </span>
        </div>
      </div>
    </footer>
  );
};
