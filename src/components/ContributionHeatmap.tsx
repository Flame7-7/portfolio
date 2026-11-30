import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

type HeatmapYear = 2026 | 2025 | 2024;

interface DayCell {
  dateStr: string;
  label: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const YEARS: HeatmapYear[] = [2026, 2025, 2024];

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateYearData(year: HeatmapYear): {
  weeks: DayCell[][];
  monthMarkers: { weekIndex: number; label: string }[];
  total: number;
  longestStreak: number;
} {
  const weeks: DayCell[][] = [];
  const monthMarkers: { weekIndex: number; label: string }[] = [];

  const start = new Date(Date.UTC(year, 0, 1));
  const dayOffset = start.getUTCDay();
  const gridStart = new Date(start);
  gridStart.setUTCDate(start.getUTCDate() - dayOffset);

  let total = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let lastMonth = -1;

  for (let w = 0; w < 52; w++) {
    const weekCol: DayCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(gridStart);
      cellDate.setUTCDate(gridStart.getUTCDate() + w * 7 + d);

      const m = cellDate.getUTCMonth();
      const dayNum = cellDate.getUTCDate();
      const cellYear = cellDate.getUTCFullYear();

      if (d === 0 && cellYear === year && m !== lastMonth) {
        monthMarkers.push({ weekIndex: w, label: MONTHS[m] });
        lastMonth = m;
      }

      const seedBase = year * 1000 + w * 7 + d;
      const r1 = seededNoise(seedBase);
      const sprintWave = Math.sin((w / 52) * Math.PI * 5 + (year - 2024)) * 0.5 + 0.5;
      const weekdayBoost = d >= 1 && d <= 5 ? 0.16 : -0.08;
      const score = r1 * 0.65 + sprintWave * 0.35 + weekdayBoost;

      let count = 0;
      let level: 0 | 1 | 2 | 3 | 4 = 0;

      if (cellYear !== year) {
        count = 0;
        level = 0;
      } else if (score > 0.88) {
        count = 10 + Math.floor(seededNoise(seedBase + 3) * 7);
        level = 4;
      } else if (score > 0.72) {
        count = 6 + Math.floor(seededNoise(seedBase + 5) * 4);
        level = 3;
      } else if (score > 0.54) {
        count = 3 + Math.floor(seededNoise(seedBase + 7) * 3);
        level = 2;
      } else if (score > 0.38) {
        count = 1 + Math.floor(seededNoise(seedBase + 9) * 2);
        level = 1;
      }

      total += count;
      if (count > 0) {
        currentStreak += 1;
        if (currentStreak > longestStreak) longestStreak = currentStreak;
      } else {
        currentStreak = 0;
      }

      const iso = cellDate.toISOString().slice(0, 10);
      const formatted = `${MONTHS[m]} ${dayNum}, ${cellYear}`;

      weekCol.push({
        dateStr: iso,
        label: formatted,
        count,
        level,
      });
    }
    weeks.push(weekCol);
  }

  return { weeks, monthMarkers, total, longestStreak };
}

function getLevelStyle(level: 0 | 1 | 2 | 3 | 4): React.CSSProperties {
  switch (level) {
    case 1:
      return { backgroundColor: 'rgba(var(--accent-rgb), 0.28)' };
    case 2:
      return { backgroundColor: 'rgba(var(--accent-rgb), 0.50)' };
    case 3:
      return { backgroundColor: 'rgba(var(--accent-rgb), 0.76)' };
    case 4:
      return { backgroundColor: 'var(--accent)' };
    case 0:
    default:
      return { backgroundColor: '#222226' };
  }
}

export const ContributionHeatmap: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<HeatmapYear>(2026);
  const [inspectedDay, setInspectedDay] = useState<DayCell | null>(null);

  const { weeks, monthMarkers, total, longestStreak } = useMemo(
    () => generateYearData(selectedYear),
    [selectedYear]
  );

  const handleYearChange = (yr: HeatmapYear) => {
    setSelectedYear(yr);
    setInspectedDay(null);
  };

  return (
    <section
      id="activity"
      aria-label="Contribution Activity"
      className="animate-fade-up scroll-mt-20"
      style={{ animationDelay: '125ms' }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-[#3A3A42] mb-4">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-[14px] font-medium tracking-tight text-[#F4F4F6]">
            Activity
          </h2>
          <a
            href={PROFILE_INFO.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-mono text-[12px] text-[#8C8C96] hover:text-[#F4F4F6] transition-colors whitespace-nowrap"
          >
            <span>@Flame7-7</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        <div
          role="tablist"
          aria-label="Select contribution year"
          className="flex items-center gap-1 p-0.5 rounded-md bg-[#2A2A2F] border border-[#3A3A42]"
        >
          {YEARS.map((yr) => {
            const isActive = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleYearChange(yr)}
                className={`px-2 py-0.5 rounded font-mono text-[11.5px] transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                  isActive
                    ? 'bg-[#3A3A42] text-[#F4F4F6]'
                    : 'text-[#8C8C96] hover:text-[#F4F4F6]'
                }`}
              >
                {yr}
              </button>
            );
          })}
        </div>
      </div>

      <div className="editorial-surface rounded-xl p-4 sm:p-5">
        {/* Scrollable wrapper on very narrow screens; fits cleanly in 660px desktop */}
        <div className="overflow-x-auto pb-1">
          <div className="inline-block min-w-full">
            {/* Month Labels */}
            <div className="relative h-4 mb-1.5 ml-[26px]">
              {monthMarkers.map((marker) => (
                <span
                  key={`${marker.label}-${marker.weekIndex}`}
                  className="absolute top-0 font-mono text-[10px] text-[#8C8C96] select-none"
                  style={{ left: `${marker.weekIndex * 10.5}px` }}
                >
                  {marker.label}
                </span>
              ))}
            </div>

            {/* Day Labels + 52x7 Heatmap Matrix */}
            <div className="flex items-start gap-2">
              <div
                aria-hidden="true"
                className="flex flex-col justify-between h-[72px] pt-[9px] pb-[9px] font-mono text-[9.5px] text-[#8C8C96] select-none w-[18px] shrink-0"
              >
                <span>M</span>
                <span>W</span>
                <span>F</span>
              </div>

              <div
                className="flex gap-[2px]"
                role="grid"
                aria-label={`${selectedYear} contribution heatmap`}
                onMouseLeave={() => setInspectedDay(null)}
              >
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[2px]">
                    {week.map((day) => {
                      const isSelected = inspectedDay?.dateStr === day.dateStr;
                      return (
                        <button
                          key={day.dateStr}
                          type="button"
                          onMouseEnter={() => setInspectedDay(day)}
                          onFocus={() => setInspectedDay(day)}
                          onClick={() => setInspectedDay(day)}
                          aria-label={`${day.count} contributions on ${day.label}`}
                          className={`w-[8.5px] h-[8.5px] rounded-[2px] border transition-transform duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F4F6] ${
                            day.level === 0
                              ? 'border-[#34343C]'
                              : 'border-transparent'
                          } ${isSelected ? 'scale-125 ring-1 ring-[#F4F4F6]/80' : ''}`}
                          style={getLevelStyle(day.level)}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Metadata & Legend Row */}
        <div className="mt-3.5 pt-3 border-t border-[#3A3A42] flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-[#8C8C96]">
          <div className="tabular-nums truncate">
            {inspectedDay ? (
              <span>
                <span className="text-[#F4F4F6] font-medium">
                  {inspectedDay.count}{' '}
                  {inspectedDay.count === 1 ? 'contribution' : 'contributions'}
                </span>{' '}
                on {inspectedDay.label}
              </span>
            ) : (
              <span>
                <span className="text-[#F4F4F6] font-medium">{total}</span>{' '}
                contributions in {selectedYear} · {longestStreak}d longest streak
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10.5px]">Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                aria-hidden="true"
                className={`w-[8.5px] h-[8.5px] rounded-[2px] ${
                  lvl === 0 ? 'border border-[#34343C]' : ''
                }`}
                style={getLevelStyle(lvl)}
              />
            ))}
            <span className="text-[10.5px]">More</span>
          </div>
        </div>
      </div>
    </section>
  );
};
