import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Calendar, Check, Copy } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

interface HeroCardProps {
  onCopyEmail: () => void;
  onContactClick: () => void;
  onBookCall: () => void;
}

function getISTTimeString(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '00:00';
  }
}

export const HeroCard: React.FC<HeroCardProps> = ({
  onCopyEmail,
  onContactClick,
  onBookCall,
}) => {
  const [istTime, setIstTime] = useState<string>(() => getISTTimeString());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIstTime(getISTTimeString());
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopy = () => {
    onCopyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="Introduction"
      className="animate-fade-up pt-4"
      style={{ animationDelay: '30ms' }}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-[#8C8C96] mb-5">
        <span>{PROFILE_INFO.location}</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">IST {istTime}</span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5 text-[#E4E4EA]">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.85)] shrink-0"
          />
          <span>Open to work</span>
        </span>
      </div>

      <h1 className="text-[28px] sm:text-[34px] leading-[1.18] font-medium tracking-[-0.025em] text-[#F4F4F6] [text-wrap:balance]">
        Software developer exploring{' '}
        <span className="text-[var(--accent)]">backend engineering</span>, AI-powered tools, and{' '}
        <span className="underline decoration-[var(--accent)]/60 decoration-2 underline-offset-4">
          creative web experiences
        </span>
        .
      </h1>

      <p className="mt-4 text-[15px] leading-[1.7] text-[#B4B4BE] max-w-[58ch]">
        I&apos;m Ayush Kashyap, a third-year Computer Science student at VIT Bhopal. I enjoy building software, experimenting with new technologies, and turning unconventional ideas into real projects. I&apos;m particularly interested in backend systems, developer tooling, and open-source software.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-5 text-[13.5px]">
        <button
          type="button"
          onClick={onContactClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Get in touch
        </button>

        <button
          type="button"
          onClick={onBookCall}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2A2A2F] hover:bg-[#323238] border border-[#3A3A42] hover:border-[#4C4C56] text-[#F4F4F6] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Book a call</span>
        </button>

        <a
          href={PROFILE_INFO.socials.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#B4B4BE] hover:text-[#F4F4F6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          <span>GitHub</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C8C96]" />
        </a>

        <a
          href={PROFILE_INFO.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#B4B4BE] hover:text-[#F4F4F6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          <span>Resume</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C8C96]" />
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#8C8C96] hover:text-[#F4F4F6] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="text-[#F4F4F6]">Copied email</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy email</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
