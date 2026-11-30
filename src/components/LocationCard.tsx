import React from 'react';
import { CloudMoon, MapPin } from 'lucide-react';
import { BentoCard } from './BentoCard';
import { PROFILE_INFO } from '../data/portfolioData';

// Minimalist dot-matrix silhouette of India (grid coordinates normalized on 18x20 matrix)
const INDIA_DOT_ROWS: string[] = [
  '......00000.......',
  '.....0000000......',
  '....000000000.....',
  '....0000000000....',
  '...00000000000....',
  '..0000000000000.0.',
  '.00000000000000000',
  '.0000000000000000.',
  '..00000010000000..', // '1' marks Bhopal in Central India
  '...000000000000...',
  '....0000000000....',
  '....000000000.....',
  '.....00000000.....',
  '.....0000000......',
  '......000000......',
  '......00000.......',
  '.......0000.......',
  '.......000........',
  '........00........',
  '........0.........',
];

export const LocationCard: React.FC = () => {
  return (
    <BentoCard
      delayMs={100}
      className="col-span-12 lg:col-span-4 p-6 flex flex-col justify-between min-h-[340px]"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E8E98]">
          Location Telemetry
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FAFAFA]/85">
          <CloudMoon className="w-3.5 h-3.5 text-[var(--accent)]" />
          24°C · Clear
        </span>
      </div>

      {/* Dot-Matrix Radar Map Centered on Bhopal, India */}
      <div className="relative flex items-center justify-center my-4 py-2 select-none">
        {/* Subtle concentric radar rings */}
        <div
          aria-hidden="true"
          className="absolute w-44 h-44 rounded-full border border-white/[0.04]"
        />
        <div
          aria-hidden="true"
          className="absolute w-28 h-28 rounded-full border border-white/[0.06]"
        />

        {/* Dot Matrix Subcontinent */}
        <div
          className="relative grid gap-[5px]"
          style={{ gridTemplateColumns: 'repeat(18, 5px)' }}
          aria-label="Dot matrix map of India highlighting Bhopal"
        >
          {INDIA_DOT_ROWS.flatMap((row, rIdx) =>
            row.split('').map((cell, cIdx) => {
              const isBhopal = cell === '1';
              const isLand = cell === '0';

              if (!isLand && !isBhopal) {
                return (
                  <span
                    key={`${rIdx}-${cIdx}`}
                    className="w-[5px] h-[5px] rounded-full bg-white/[0.025]"
                  />
                );
              }

              if (isBhopal) {
                return (
                  <span
                    key={`${rIdx}-${cIdx}`}
                    className="relative flex items-center justify-center w-[5px] h-[5px]"
                  >
                    <span className="animate-radar-ping absolute w-4 h-4 rounded-full bg-[var(--accent)]/40" />
                    <span className="relative w-[7px] h-[7px] rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" />
                  </span>
                );
              }

              return (
                <span
                  key={`${rIdx}-${cIdx}`}
                  className="w-[5px] h-[5px] rounded-full bg-white/[0.22] transition-colors"
                />
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Coordinates & City */}
      <div className="pt-3 border-t border-white/[0.06] flex items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[15px] font-medium text-[#FAFAFA]">
            <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{PROFILE_INFO.location}</span>
          </div>
          <p className="font-mono text-[11px] text-[#8E8E98] mt-1 tracking-wide">
            {PROFILE_INFO.coordinates}
          </p>
        </div>

        <div className="text-right font-mono text-[11px] text-[#8E8E98]">
          <div>UTC +05:30</div>
          <div className="text-[#FAFAFA]/80">Central India</div>
        </div>
      </div>
    </BentoCard>
  );
};
