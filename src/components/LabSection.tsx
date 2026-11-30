import React, { useEffect, useRef, useState } from 'react';
import { Cpu, Grid, Play, RotateCcw, Sparkles } from 'lucide-react';

type LabTab = 'register' | 'lattice' | 'bfs';

/* -------------------------------------------------------------------------- */
/* Experiment 1: Interactive 8-Bit Register & ALU Flags Toy                   */
/* -------------------------------------------------------------------------- */
const RegisterLabToy: React.FC = () => {
  const [bits, setBits] = useState<number[]>([0, 1, 0, 0, 1, 0, 1, 1]); // 0x4B ('K')

  const toggleBit = (index: number) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b)));
  };

  const decimal = bits.reduce((acc, bit, idx) => acc + bit * (1 << (7 - idx)), 0);
  const hex = `0x${decimal.toString(16).toUpperCase().padStart(2, '0')}`;
  const ascii =
    decimal >= 32 && decimal <= 126 ? `'${String.fromCharCode(decimal)}'` : 'CTRL';

  const zf = decimal === 0 ? 1 : 0;
  const sf = bits[0];
  const pf = bits.reduce((sum, b) => sum + b, 0) % 2 === 0 ? 1 : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13.5px] text-[#B4B4BE]">
          Toggle register bits to inspect live hexadecimal, ASCII, and CPU status flags.
        </p>
        <span className="font-mono text-[12px] text-[#F4F4F6] tabular-nums shrink-0">
          AL = {hex}
        </span>
      </div>

      <div className="grid grid-cols-8 gap-1.5">
        {bits.map((bit, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggleBit(idx)}
            aria-label={`Toggle bit ${7 - idx}`}
            className={`h-12 rounded-lg font-mono text-[14px] font-semibold border transition-colors duration-150 cursor-pointer flex flex-col items-center justify-center ${
              bit === 1
                ? 'bg-[var(--accent)]/15 border-[var(--accent)]/60 text-[#F4F4F6]'
                : 'bg-[#222226] border-[#3A3A42] text-[#8C8C96] hover:border-[#4C4C56] hover:text-[#F4F4F6]'
            }`}
          >
            <span>{bit}</span>
            <span className="text-[9px] opacity-60 mt-0.5">b{7 - idx}</span>
          </button>
        ))}
      </div>

      <div className="pt-3 border-t border-[#3A3A42] flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] tabular-nums">
        <div className="text-[#8C8C96]">
          DEC <span className="text-[#F4F4F6]">{decimal}</span>
          <span aria-hidden="true" className="mx-2">·</span>
          ASCII <span className="text-[#F4F4F6]">{ascii}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={zf ? 'text-[var(--accent)]' : 'text-[#8C8C96]'}>
            ZF:{zf}
          </span>
          <span className={sf ? 'text-[var(--accent)]' : 'text-[#8C8C96]'}>
            SF:{sf}
          </span>
          <span className={pf ? 'text-[var(--accent)]' : 'text-[#8C8C96]'}>
            PF:{pf}
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Experiment 2: Interactive Spring Dot-Lattice Sandbox (Canvas 60fps)        */
/* -------------------------------------------------------------------------- */
const SpringLatticeToy: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = 20;
    const rows = 6;
    const width = 560;
    const height = 148;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    interface Dot {
      ox: number;
      oy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }

    const dots: Dot[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ox = 24 + (c / (cols - 1)) * (width - 48);
        const oy = 22 + (r / (rows - 1)) * (height - 44);
        dots.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0 });
      }
    }

    let rafId = 0;
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--accent')
          .trim() || '#10B981';

      const ptr = pointerRef.current;

      for (const dot of dots) {
        if (ptr.active) {
          const dx = dot.x - ptr.x;
          const dy = dot.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 76 && dist > 0.1) {
            const force = ((76 - dist) / 76) * 3.8;
            dot.vx += (dx / dist) * force;
            dot.vy += (dy / dist) * force;
          }
        }

        dot.vx += (dot.ox - dot.x) * 0.12;
        dot.vy += (dot.oy - dot.y) * 0.12;
        dot.vx *= 0.8;
        dot.vy *= 0.8;
        dot.x += dot.vx;
        dot.y += dot.vy;

        const disp = Math.hypot(dot.x - dot.ox, dot.y - dot.oy);
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, disp > 2 ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = disp > 2.5 ? accent : 'rgba(237, 237, 239, 0.28)';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 560,
      y: ((e.clientY - rect.top) / rect.height) * 148,
      active: true,
    };
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13.5px] text-[#B4B4BE]">
          Move pointer across the lattice to apply radial repulsion with Hooke&apos;s spring damping.
        </p>
        <span className="font-mono text-[12px] text-[#8C8C96] shrink-0">
          60 fps
        </span>
      </div>

      <div className="rounded-lg bg-[#222226] border border-[#3A3A42] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          className="w-full h-[148px] block cursor-crosshair"
        />
      </div>

      <div className="pt-3 border-t border-[#3A3A42] flex items-center justify-between font-mono text-[12px] text-[#8C8C96]">
        <span>Spring constant k = 0.12</span>
        <span>Damping = 0.80</span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Experiment 3: Live BFS Pathfinding Mini-Grid                               */
/* -------------------------------------------------------------------------- */
const GRID_ROWS = 5;
const GRID_COLS = 14;
const START_CELL = 2 * GRID_COLS + 1;
const END_CELL = 2 * GRID_COLS + 12;
const DEFAULT_WALLS = [18, 32, 46, 22, 36, 50];

const PathfindingLabToy: React.FC = () => {
  const [walls, setWalls] = useState<Set<number>>(() => new Set(DEFAULT_WALLS));
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const [path, setPath] = useState<Set<number>>(new Set());
  const [isRunning, setIsRunning] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const toggleWall = (idx: number) => {
    if (isRunning || idx === START_CELL || idx === END_CELL) return;
    setVisited(new Set());
    setPath(new Set());
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const resetGrid = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsRunning(false);
    setVisited(new Set());
    setPath(new Set());
    setWalls(new Set(DEFAULT_WALLS));
  };

  const runBfs = () => {
    if (isRunning) return;
    setVisited(new Set());
    setPath(new Set());
    setIsRunning(true);

    const queue: number[] = [START_CELL];
    const seen = new Set<number>([START_CELL]);
    const parent = new Map<number, number>();
    const order: number[] = [];
    let found = false;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      order.push(curr);
      if (curr === END_CELL) {
        found = true;
        break;
      }
      const r = Math.floor(curr / GRID_COLS);
      const c = curr % GRID_COLS;
      const dirs = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];
      for (const [nr, nc] of dirs) {
        if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
        const nextIdx = nr * GRID_COLS + nc;
        if (seen.has(nextIdx) || walls.has(nextIdx)) continue;
        seen.add(nextIdx);
        parent.set(nextIdx, curr);
        queue.push(nextIdx);
      }
    }

    const shortest: number[] = [];
    if (found) {
      let cur: number | undefined = END_CELL;
      while (cur !== undefined) {
        shortest.push(cur);
        cur = parent.get(cur);
      }
    }

    let step = 0;
    const tick = () => {
      if (step < order.length) {
        const node = order[step];
        setVisited((prev) => new Set(prev).add(node));
        step += 1;
        timerRef.current = window.setTimeout(tick, 24);
      } else {
        setPath(new Set(shortest));
        setIsRunning(false);
      }
    };
    tick();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13.5px] text-[#B4B4BE]">
          Click grid cells to place obstacles, then run Breadth-First Search.
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetGrid}
            aria-label="Reset pathfinding grid"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#222226] hover:bg-[#323238] border border-[#3A3A42] text-[12px] font-mono text-[#B4B4BE] hover:text-[#F4F4F6] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
          <button
            type="button"
            onClick={runBfs}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] font-mono text-[12px] font-medium cursor-pointer disabled:opacity-60 transition-colors"
          >
            <Play className="w-3 h-3 fill-current" />
            Run BFS
          </button>
        </div>
      </div>

      <div
        className="grid gap-1.5 p-2.5 rounded-lg bg-[#222226] border border-[#3A3A42]"
        style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, idx) => {
          const isStart = idx === START_CELL;
          const isEnd = idx === END_CELL;
          const isWall = walls.has(idx);
          const isPath = path.has(idx);
          const isVisited = visited.has(idx);

          let bg = 'bg-[#323238] hover:bg-[#42424A]';
          if (isWall) bg = 'bg-[#646470]';
          else if (isStart) bg = 'bg-[#F4F4F6]';
          else if (isEnd) bg = 'bg-[var(--accent)]';
          else if (isPath) bg = 'bg-[var(--accent)]/85';
          else if (isVisited) bg = 'bg-[var(--accent)]/25';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleWall(idx)}
              aria-label={`Grid cell ${idx}`}
              className={`aspect-square rounded-[4px] transition-colors duration-150 cursor-pointer ${bg}`}
            />
          );
        })}
      </div>

      <div className="pt-3 border-t border-[#3A3A42] flex items-center justify-between font-mono text-[12px] text-[#8C8C96] tabular-nums">
        <span>Start (white) → Target (accent)</span>
        <span className="text-[#F4F4F6]">
          {path.size > 0 ? `${path.size - 1} shortest hops` : `${visited.size} visited`}
        </span>
      </div>
    </div>
  );
};

const LAB_TABS: { id: LabTab; label: string; icon: React.ReactNode }[] = [
  { id: 'register', label: '01. 8-Bit Register', icon: <Cpu className="w-3.5 h-3.5" /> },
  { id: 'lattice', label: '02. Spring Lattice', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'bfs', label: '03. BFS Solver', icon: <Grid className="w-3.5 h-3.5" /> },
];

export const LabSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<LabTab>('register');

  return (
    <section
      id="lab"
      aria-label="Interactive Lab"
      className="animate-fade-up scroll-mt-20"
      style={{ animationDelay: '190ms' }}
    >
      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#3A3A42] mb-4">
        <h2 className="text-[14px] font-medium tracking-tight text-[#F4F4F6]">
          Lab
        </h2>
        <span className="font-mono text-[12px] text-[#8C8C96]">
          interactive sandboxes
        </span>
      </div>

      <div className="editorial-surface rounded-xl p-5 space-y-5">
        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Interactive experiments"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#222226] border border-[#3A3A42]"
        >
          {LAB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[12.5px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#3A3A42] text-[#F4F4F6]'
                    : 'text-[#8C8C96] hover:text-[#F4F4F6]'
                }`}
              >
                <span className={isActive ? 'text-[var(--accent)]' : ''}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Experiment Canvas */}
        <div>
          {activeTab === 'register' && <RegisterLabToy />}
          {activeTab === 'lattice' && <SpringLatticeToy />}
          {activeTab === 'bfs' && <PathfindingLabToy />}
        </div>
      </div>
    </section>
  );
};
