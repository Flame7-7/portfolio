import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

type ContributionLevel = 0 | 1 | 2 | 3 | 4;

interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

interface ContributionSnapshot {
  login: string;
  asOf: string;
  years: Record<string, ContributionDay[]>;
}

interface DayCell extends ContributionDay {
  label: string;
}

const GITHUB_LOGIN = new URL(PROFILE_INFO.socials.github).pathname.split('/').filter(Boolean)[0];
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_LABEL = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const DAY_LABEL = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function buildGrid(year: number, days: ContributionDay[]) {
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  const gridStart = start - new Date(start).getUTCDay() * DAY_MS;
  const daysByDate = new Map(days.map((day) => [day.date, day]));
  const weeks: (DayCell | null)[][] = [];
  const monthMarkers: { weekIndex: number; label: string }[] = [];
  let total = 0;
  let streak = 0;
  let longestStreak = 0;

  for (let weekStart = gridStart; weekStart < end; weekStart += 7 * DAY_MS) {
    const week: (DayCell | null)[] = [];
    for (let weekday = 0; weekday < 7; weekday++) {
      const time = weekStart + weekday * DAY_MS;
      if (time < start || time >= end) {
        week.push(null);
        continue;
      }

      const date = new Date(time);
      if (date.getUTCDate() === 1) {
        monthMarkers.push({ weekIndex: weeks.length, label: MONTH_LABEL.format(date) });
      }

      const day = daysByDate.get(date.toISOString().slice(0, 10));
      if (!day) {
        week.push(null);
        streak = 0;
        continue;
      }

      total += day.count;
      streak = day.count > 0 ? streak + 1 : 0;
      longestStreak = Math.max(longestStreak, streak);
      week.push({ ...day, label: DAY_LABEL.format(date) });
    }
    weeks.push(week);
  }

  return { weeks, monthMarkers, total, longestStreak };
}

function getLevelStyle(level: ContributionLevel): React.CSSProperties {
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
  const [snapshot, setSnapshot] = useState<ContributionSnapshot | null | undefined>();
  const [requestedYear, setRequestedYear] = useState<number | null>(null);
  const [inspectedDay, setInspectedDay] = useState<DayCell | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadContributions() {
      try {
        const response = await fetch(import.meta.env.BASE_URL + 'github-contributions.json', { signal: controller.signal });
        if (!response.ok) throw new Error('GitHub activity data is unavailable');
        const data: ContributionSnapshot = await response.json();
        if (controller.signal.aborted) return;
        const matchesProfile = data?.login?.toLowerCase() === GITHUB_LOGIN?.toLowerCase();
        setSnapshot(matchesProfile && data.years && /^\d{4}-\d{2}-\d{2}$/.test(data.asOf) ? data : null);
      } catch {
        if (!controller.signal.aborted) setSnapshot(null);
      }
    }
    void loadContributions();
    return () => controller.abort();
  }, []);

  const years = snapshot ? Object.keys(snapshot.years).map(Number).sort((a, b) => b - a) : [];
  const selectedYear = requestedYear ?? years[0];
  const days = snapshot?.years[selectedYear];
  const grid = useMemo(() => days ? buildGrid(selectedYear, days) : null, [selectedYear, days]);

  const handleYearChange = (year: number) => {
    setRequestedYear(year);
    setInspectedDay(null);
  };

  return (
    <section
      id="activity"
      aria-label="GitHub Contribution Activity"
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
            <span>@{GITHUB_LOGIN}</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        {years.length > 0 && (
          <div
            role="tablist"
            aria-label="Select contribution year"
            className="flex items-center gap-1 p-0.5 rounded-md bg-[#2A2A2F] border border-[#3A3A42]"
          >
            {years.map((yr) => {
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
        )}
      </div>

      {grid ? (
        <div className="editorial-surface rounded-xl p-4 sm:p-5">
          {/* Scrollable wrapper on very narrow screens; fits cleanly in 660px desktop */}
          <div className="overflow-x-auto pb-1">
            <div className="inline-block min-w-full">
              {/* Month Labels */}
              <div className="relative h-4 mb-1.5 ml-[26px]">
                {grid.monthMarkers.map((marker) => (
                  <span
                    key={`${marker.label}-${marker.weekIndex}`}
                    className="absolute top-0 font-mono text-[10px] text-[#8C8C96] select-none"
                    style={{ left: `${marker.weekIndex * 10.25}px` }}
                  >
                    {marker.label}
                  </span>
                ))}
              </div>

              {/* Day Labels + Contribution grid */}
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
                  {grid.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[2px]">
                      {week.map((day, weekday) => {
                        if (!day) return <span key={weekday} className="size-[8.25px]" aria-hidden="true" />;
                        const isSelected = inspectedDay?.date === day.date;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() => setInspectedDay(day)}
                            onFocus={() => setInspectedDay(day)}
                            onClick={() => setInspectedDay(day)}
                            aria-label={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${day.label}`}
                            className={`size-[8.25px] rounded-[2px] border transition-transform duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F4F6] ${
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
                <span className="text-[#F4F4F6] font-medium">{grid.total}</span>{' '}
                contributions in {selectedYear} · {grid.longestStreak}d longest streak
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10.5px]">Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                aria-hidden="true"
                className={`size-[8.25px] rounded-[2px] ${
                  lvl === 0 ? 'border border-[#34343C]' : ''
                }`}
                style={getLevelStyle(lvl)}
              />
            ))}
            <span className="text-[10.5px]">More</span>
          </div>
        </div>
        <p className="mt-2 font-mono text-[10.5px] text-[#8C8C96]">
          Updated {snapshot?.asOf && DAY_LABEL.format(new Date(snapshot.asOf))}
        </p>
      </div>
      ) : (
        <p className="editorial-surface rounded-xl p-4 sm:p-5 text-[13px] text-[#B4B4BE]" role="status">
          {snapshot === undefined ? 'Loading GitHub activity…' : 'GitHub activity unavailable. View the contribution calendar on GitHub.'}
        </p>
      )}
    </section>
  );
};
