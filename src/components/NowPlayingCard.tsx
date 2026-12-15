import React, { useEffect, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { lofiAudio } from '../utils/lofiAudio';

const TRACK_DURATION_SEC = 186;

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const NowPlayingCard: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(54);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => (prev + 1 >= TRACK_DURATION_SEC ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      lofiAudio.stop();
    };
  }, []);

  const handleTogglePlay = () => {
    const nextState = lofiAudio.toggle();
    setIsPlaying(nextState);
  };

  return (
    <section
      aria-label="Audio Loop"
      className="animate-fade-up editorial-surface rounded-xl px-4 py-3.5 flex items-center justify-between gap-4"
      style={{ animationDelay: '70ms' }}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause ambient synth loop' : 'Play ambient synth loop'}
          className="size-11 rounded-lg bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] flex items-center justify-center shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          )}
        </button>

        <div className="min-w-0">
          <div className="sm:flex items-center gap-2 text-[13.5px] font-medium text-[#F4F4F6]">
            <span className="block">Across the Spider-Verse OST</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#8C8C96] shrink-0">·</span>
            <span className="text-[#B4B4BE] font-normal text-xs sm:text-[13.5px]">Daniel Pemberton</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#8C8C96] mt-0.5">
            <Volume2 className="w-3 h-3 text-[var(--accent)] shrink-0" />
            <span>{isPlaying ? 'Ambient synth active' : 'On rotation · Press play'}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div
          className={`hidden min-[380px]:flex items-end gap-[2.5px] h-3.5 ${
            isPlaying ? 'eq-playing' : ''
          }`}
          aria-hidden="true"
        >
          <span className="eq-bar eq-bar-1 w-[2px] h-3 rounded-full bg-[var(--accent)]" />
          <span className="eq-bar eq-bar-2 w-[2px] h-3.5 rounded-full bg-[var(--accent)]" />
          <span className="eq-bar eq-bar-3 w-[2px] h-2 rounded-full bg-[var(--accent)]" />
          <span className="eq-bar eq-bar-4 w-[2px] h-2.5 rounded-full bg-[var(--accent)]" />
        </div>

        <span className="font-mono text-[11.5px] text-[#8C8C96] tabular-nums hidden sm:inline">
          {formatTime(elapsed)} / {formatTime(TRACK_DURATION_SEC)}
        </span>
      </div>
    </section>
  );
};
