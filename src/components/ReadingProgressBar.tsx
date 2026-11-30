import React, { useEffect, useState } from 'react';

interface ReadingProgressBarProps {
  activeEssayId: string | null;
}

export const ReadingProgressBar: React.FC<ReadingProgressBarProps> = ({
  activeEssayId,
}) => {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const computeProgress = () => {
      rafId = 0;

      // If an essay reader modal is open, track its scroll progress
      if (activeEssayId) {
        const reader = document.querySelector<HTMLElement>(
          '[data-essay-reader="true"]'
        );
        if (reader) {
          const maxScroll = reader.scrollHeight - reader.clientHeight;
          const pct =
            maxScroll <= 4
              ? 1
              : Math.min(1, Math.max(0, reader.scrollTop / maxScroll));
          setProgress(pct);
          setIsVisible(true);
          return;
        }
      }

      // Otherwise track scroll progress specifically through the #writing section
      const writingEl = document.getElementById('writing');
      if (!writingEl) {
        setProgress(0);
        setIsVisible(false);
        return;
      }

      const rect = writingEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const enterThreshold = vh * 0.72;
      const exitThreshold = 110;
      const totalSpan = Math.max(
        1,
        rect.height + enterThreshold - exitThreshold
      );

      const raw = (enterThreshold - rect.top) / totalSpan;
      const clamped = Math.min(1, Math.max(0, raw));

      // Show bar while Writing section is in or past the active reading zone
      const inView = rect.top < vh * 0.85 && rect.bottom > 40;
      setProgress(clamped);
      setIsVisible(inView || (clamped > 0 && clamped < 1));
    };

    const scheduleCompute = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(computeProgress);
    };

    computeProgress();

    window.addEventListener('scroll', scheduleCompute, { passive: true });
    window.addEventListener('resize', scheduleCompute, { passive: true });

    const reader = activeEssayId
      ? document.querySelector<HTMLElement>('[data-essay-reader="true"]')
      : null;
    if (reader) {
      reader.addEventListener('scroll', scheduleCompute, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCompute);
      window.removeEventListener('resize', scheduleCompute);
      if (reader) {
        reader.removeEventListener('scroll', scheduleCompute);
      }
    };
  }, [activeEssayId]);

  const percent = Math.round(progress * 100);

  return (
    <div
      role="progressbar"
      aria-label="Writing reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={`fixed top-0 left-0 right-0 z-[60] h-[3px] pointer-events-none transition-opacity duration-300 ${
        isVisible && percent > 0 ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Subtle track */}
      <div className="absolute inset-0 bg-[#3A3A42]/45" />

      {/* Active accent fill */}
      <div
        className="h-full w-full origin-left bg-[var(--accent)] transition-transform duration-75 ease-out"
        style={{
          transform: `scaleX(${progress})`,
          boxShadow: '0 0 10px rgba(var(--accent-rgb), 0.75)',
        }}
      />
    </div>
  );
};
