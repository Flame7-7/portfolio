import React, { useEffect } from 'react';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import { ESSAYS } from '../data/portfolioData';
import { EssayItem } from '../types/portfolio';

interface WritingSectionProps {
  selectedEssay: EssayItem | null;
  onSelectEssay: (essay: EssayItem | null) => void;
}

export const WritingSection: React.FC<WritingSectionProps> = ({
  selectedEssay,
  onSelectEssay,
}) => {
  useEffect(() => {
    if (!selectedEssay) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectEssay(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEssay, onSelectEssay]);

  return (
    <>
      <section
        id="writing"
        aria-label="Writing"
        className="animate-fade-up scroll-mt-20"
        style={{ animationDelay: '160ms' }}
      >
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#3A3A42]">
          <h2 className="text-[14px] font-medium tracking-tight text-[#F4F4F6]">
            Writing
          </h2>
          <span className="font-mono text-[12px] text-[#8C8C96] tabular-nums">
            {ESSAYS.length}
          </span>
        </div>

        <div className="divide-y divide-[#3A3A42]/70">
          {ESSAYS.map((essay) => (
            <button
              key={essay.id}
              type="button"
              onClick={() => onSelectEssay(essay)}
              className="w-full py-3.5 text-left group cursor-pointer transition-colors duration-150 hover:bg-[#2A2A2F]/80 -mx-3 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[14.5px] font-medium text-[#F4F4F6] group-hover:text-white transition-colors">
                  {essay.title}
                </h3>
                <span className="inline-flex items-center gap-1 font-mono text-[12px] text-[#8C8C96] group-hover:text-[#F4F4F6] shrink-0 transition-colors tabular-nums">
                  <span>{essay.date}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <p className="mt-1 text-[13.5px] leading-[1.55] text-[#8C8C96] group-hover:text-[#B4B4BE] transition-colors line-clamp-1">
                {essay.excerpt}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Editorial Essay Reader Modal */}
      {selectedEssay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-reader-title"
          onClick={() => onSelectEssay(null)}
        >
          <article
            data-essay-reader="true"
            className="w-full max-w-2xl max-h-[85vh] rounded-xl bg-[#2A2A2F] border border-[#3A3A42] shadow-2xl overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#3A3A42]">
              <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#B4B4BE]">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{selectedEssay.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedEssay.date}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedEssay.readTime}</span>
              </div>

              <button
                type="button"
                onClick={() => onSelectEssay(null)}
                aria-label="Close essay reader"
                className="w-8 h-8 rounded-lg bg-[#323238] hover:bg-[#3A3A42] border border-[#3A3A42] text-[#B4B4BE] hover:text-[#F4F4F6] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2
              id="essay-reader-title"
              className="mt-6 text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#F4F4F6] leading-snug [text-wrap:balance]"
            >
              {selectedEssay.title}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#B4B4BE]">
              {selectedEssay.excerpt}
            </p>

            <div className="mt-7 space-y-6">
              {selectedEssay.sections.map((sec, idx) => (
                <section key={idx} className="space-y-2.5">
                  <h3 className="text-[16px] font-semibold text-[#F4F4F6]">
                    {sec.heading}
                  </h3>
                  <p className="text-[14.5px] leading-[1.7] text-[#F4F4F6]/85">
                    {sec.body}
                  </p>
                  {sec.code && (
                    <pre className="p-4 rounded-lg bg-[#222226] border border-[#3A3A42] font-mono text-[12px] leading-[1.6] text-[#F4F4F6]/90 overflow-x-auto">
                      <code>{sec.code}</code>
                    </pre>
                  )}
                </section>
              ))}
            </div>
          </article>
        </div>
      )}
    </>
  );
};
