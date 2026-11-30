import React from 'react';
import { AvatarMark } from './AvatarMark';

interface FloatingJumpDockProps {
  onOpenPalette: () => void;
}

export const FloatingJumpDock: React.FC<FloatingJumpDockProps> = ({
  onOpenPalette,
}) => {
  return (
    <div className="fixed bottom-5 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
      <button
        type="button"
        onClick={onOpenPalette}
        aria-label="Open quick navigation palette (Press /)"
        className="pointer-events-auto group inline-flex items-center justify-between gap-4 min-w-[230px] sm:min-w-[268px] pl-2.5 pr-3 py-2 rounded-full bg-[#18181B]/95 backdrop-blur-xl border border-white/[0.12] hover:border-white/[0.24] shadow-[0_12px_36px_rgba(0,0,0,0.65)] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <div className="flex items-center gap-2.5">
          <AvatarMark size={24} />
          <span className="text-[13px] text-[#8E8E98] group-hover:text-[#FAFAFA] transition-colors whitespace-nowrap">
            Jump to...
          </span>
        </div>

        <kbd className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/[0.06] border border-white/[0.1] font-mono text-[11px] text-[#FAFAFA]/85 group-hover:bg-white/[0.12] transition-colors">
          /
        </kbd>
      </button>
    </div>
  );
};
