import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronRight,
  Eraser,
  Pencil,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { GuestbookEntry, GuestbookStroke } from '../types/portfolio';

interface GuestbookSectionProps {
  entries: GuestbookEntry[];
  onAddEntry: (entry: GuestbookEntry) => void;
}

interface RawPoint {
  x: number;
  y: number;
}

interface RawStroke {
  points: RawPoint[];
  color: string;
  width: number;
}

const CANVAS_W = 440;
const CANVAS_H = 160;

const INK_COLORS = [
  { id: 'white', label: 'White Ink', value: '#EDEDEF' },
  { id: 'emerald', label: 'Emerald', value: '#10B981' },
  { id: 'sky', label: 'Sky', value: '#60A5FA' },
  { id: 'amber', label: 'Amber', value: '#F59E0B' },
  { id: 'rose', label: 'Rose', value: '#FB7185' },
];

const STROKE_WIDTHS = [
  { id: 'fine', label: 'Fine', value: 2 },
  { id: 'medium', label: 'Medium', value: 3.2 },
  { id: 'bold', label: 'Bold', value: 4.8 },
];

const QUOTE_PALETTE = ['#10B981', '#60A5FA', '#F59E0B', '#FB7185', '#A78BFA'];

function pointsToSmoothSvgPath(points: RawPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.5).toFixed(1)} ${p.y.toFixed(1)}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

const GuestbookSignatureCard: React.FC<{ entry: GuestbookEntry }> = ({
  entry,
}) => {
  return (
    <article className="h-[184px] rounded-xl bg-[#2A2A2F] border border-[#3A3A42] hover:border-[#4C4C56] transition-colors p-4 flex flex-col justify-between overflow-hidden">
      <div className="h-[72px] w-full flex items-start justify-start overflow-hidden">
        <svg
          viewBox={`0 0 ${entry.viewBoxWidth} ${entry.viewBoxHeight}`}
          className="h-full w-auto max-w-full overflow-visible"
          aria-label={`Hand-drawn signature by ${entry.name}`}
        >
          {entry.strokes.map((stroke, idx) => (
            <path
              key={idx}
              d={stroke.d}
              fill="none"
              stroke={stroke.color}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </div>

      <div className="pt-2">
        <p className="text-[13.5px] leading-[1.45] text-[#F4F4F6] line-clamp-2">
          <span
            aria-hidden="true"
            className="mr-1.5 font-semibold"
            style={{ color: entry.quoteColor }}
          >
            &ldquo;
          </span>
          {entry.message}
        </p>
        <div className="mt-2 font-mono text-[11.5px] text-[#8C8C96] truncate">
          {entry.name} · {entry.createdAt}
        </div>
      </div>
    </article>
  );
};

export const GuestbookSection: React.FC<GuestbookSectionProps> = ({
  entries,
  onAddEntry,
}) => {
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [isAllModalOpen, setIsAllModalOpen] = useState(false);

  const [rawStrokes, setRawStrokes] = useState<RawStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<RawStroke | null>(null);
  const [inkColor, setInkColor] = useState<string>('#EDEDEF');
  const [strokeWidth, setStrokeWidth] = useState<number>(3.2);
  const [noteInput, setNoteInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const visibleEntries = entries.slice(0, 3);

  const redrawCanvas = useCallback(
    (strokesToDraw: RawStroke[], currentStroke: RawStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
        canvas.width = CANVAS_W * dpr;
        canvas.height = CANVAS_H * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(20, CANVAS_H - 34);
      ctx.lineTo(CANVAS_W - 20, CANVAS_H - 34);
      ctx.stroke();
      ctx.setLineDash([]);

      const all = currentStroke
        ? [...strokesToDraw, currentStroke]
        : strokesToDraw;

      all.forEach((stroke) => {
        if (stroke.points.length === 0) return;
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (stroke.points.length === 1) {
          ctx.beginPath();
          ctx.arc(
            stroke.points[0].x,
            stroke.points[0].y,
            stroke.width / 2,
            0,
            Math.PI * 2
          );
          ctx.fill();
          return;
        }

        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length - 1; i++) {
          const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
          const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(
            stroke.points[i].x,
            stroke.points[i].y,
            midX,
            midY
          );
        }
        const last = stroke.points[stroke.points.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      });
    },
    []
  );

  useEffect(() => {
    if (isSignModalOpen) {
      redrawCanvas(rawStrokes, activeStroke);
    }
  }, [isSignModalOpen, rawStrokes, activeStroke, redrawCanvas]);

  useEffect(() => {
    if (!isSignModalOpen && !isAllModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSignModalOpen(false);
        setIsAllModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSignModalOpen, isAllModalOpen]);

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): RawPoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setFormError(null);
    const pt = getPointerPoint(e);
    setActiveStroke({ points: [pt], color: inkColor, width: strokeWidth });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getPointerPoint(e);
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null
    );
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (activeStroke && activeStroke.points.length > 0) {
      setRawStrokes((prev) => [...prev, activeStroke]);
    }
    setActiveStroke(null);
  };

  const handleUndo = () => {
    setRawStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setRawStrokes([]);
    setActiveStroke(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNote = noteInput.trim();
    const trimmedName = nameInput.trim();

    if (rawStrokes.length === 0) {
      setFormError('Draw a signature or quick doodle first.');
      return;
    }
    if (!trimmedNote) {
      setFormError('Add a short note (up to 60 characters).');
      return;
    }
    if (!trimmedName) {
      setFormError('Enter your name to sign.');
      return;
    }

    const svgStrokes: GuestbookStroke[] = rawStrokes.map((s) => ({
      d: pointsToSmoothSvgPath(s.points),
      color: s.color,
      width: s.width,
    }));

    const newEntry: GuestbookEntry = {
      id: `gb-${Date.now()}`,
      name: trimmedName,
      message: trimmedNote,
      quoteColor:
        inkColor !== '#EDEDEF'
          ? inkColor
          : QUOTE_PALETTE[entries.length % QUOTE_PALETTE.length],
      strokes: svgStrokes,
      viewBoxWidth: CANVAS_W,
      viewBoxHeight: CANVAS_H,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAddEntry(newEntry);
    setRawStrokes([]);
    setNoteInput('');
    setNameInput('');
    setFormError(null);
    setIsSignModalOpen(false);
  };

  return (
    <section
      id="guestbook"
      aria-label="Guestbook"
      className="animate-fade-up scroll-mt-20"
      style={{ animationDelay: '280ms' }}
    >
      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#3A3A42] mb-4">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-[14px] font-medium tracking-tight text-[#F4F4F6]">
            Guestbook
          </h2>
          <span className="font-mono text-[12px] text-[#8C8C96] tabular-nums">
            {entries.length}
          </span>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => setIsAllModalOpen(true)}
            className="inline-flex items-center gap-1 font-mono text-[12px] text-[#8C8C96] hover:text-[#F4F4F6] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            <span>View all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Narrow 2-column grid (3 recent signatures + 1 interactive Sign card) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {visibleEntries.map((entry) => (
          <GuestbookSignatureCard key={entry.id} entry={entry} />
        ))}

        <button
          type="button"
          onClick={() => setIsSignModalOpen(true)}
          className="group h-[184px] rounded-xl bg-[#2A2A2F]/50 hover:bg-[#2A2A2F] border border-dashed border-[#4C4C56] hover:border-[#646470] transition-colors duration-150 p-4 flex flex-col justify-between text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <div className="w-9 h-9 rounded-lg bg-[#323238] border border-[#3A3A42] group-hover:border-[#4C4C56] flex items-center justify-center text-[#F4F4F6] transition-colors">
            <Pencil className="w-4 h-4 text-[#B4B4BE] group-hover:text-[var(--accent)] transition-colors" />
          </div>

          <div>
            <div className="text-[15px] font-semibold text-[#F4F4F6]">
              Leave a note
            </div>
            <div className="text-[13px] text-[#8C8C96] mt-0.5">
              {entries.length ? 'Sign it in your own hand' : 'Be the first to sign'}
            </div>
          </div>
        </button>
      </div>

      {/* Sign the Guestbook Modal */}
      {isSignModalOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sign-guestbook-title"
          onClick={() => setIsSignModalOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-xl bg-[#2A2A2F] border border-[#3A3A42] shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#3A3A42]">
              <div>
                <h3
                  id="sign-guestbook-title"
                  className="text-[18px] font-semibold text-[#F4F4F6]"
                >
                  Sign the Guestbook
                </h3>
                <p className="text-[13px] text-[#B4B4BE] mt-0.5">
                  Draw a signature or doodle, then leave a short note.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsSignModalOpen(false)}
                aria-label="Close sign guestbook modal"
                className="w-8 h-8 rounded-lg bg-[#323238] hover:bg-[#3A3A42] border border-[#3A3A42] text-[#B4B4BE] hover:text-[#F4F4F6] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setInkColor(c.value)}
                      aria-label={c.label}
                      className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                        inkColor === c.value
                          ? 'scale-110 border-white ring-2 ring-white/25'
                          : 'border-white/20 opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.value }}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {STROKE_WIDTHS.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => setStrokeWidth(sw.value)}
                      className={`px-2 py-1 rounded-md font-mono text-[11px] border transition-colors cursor-pointer ${
                        strokeWidth === sw.value
                          ? 'bg-[#3A3A42] border-[#4C4C56] text-[#F4F4F6]'
                          : 'bg-transparent border-[#3A3A42] text-[#8C8C96] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {sw.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative rounded-lg bg-[#222226] border border-[#3A3A42] overflow-hidden">
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ touchAction: 'none' }}
                  className="w-full h-40 cursor-crosshair block"
                />

                {rawStrokes.length === 0 && !activeStroke && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[12px] text-[#8C8C96]">
                    Draw your signature here
                  </div>
                )}

                <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={rawStrokes.length === 0}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2A2A2F] border border-[#3A3A42] text-[11px] font-mono text-[#F4F4F6] hover:bg-[#323238] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={rawStrokes.length === 0}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2A2A2F] border border-[#3A3A42] text-[11px] font-mono text-[#F4F4F6] hover:bg-[#323238] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Eraser className="w-3 h-3" />
                    Clear
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="guestbook-note"
                    className="font-mono text-[11.5px] text-[#B4B4BE]"
                  >
                    Short Note
                  </label>
                  <span className="font-mono text-[11.5px] text-[#8C8C96] tabular-nums">
                    {noteInput.length}/60
                  </span>
                </div>
                <input
                  id="guestbook-note"
                  type="text"
                  maxLength={60}
                  value={noteInput}
                  onChange={(e) => {
                    setNoteInput(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Write a message"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#222226] border border-[#3A3A42] focus:border-[#5C5C68] text-[13.5px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="guestbook-name"
                  className="block font-mono text-[11.5px] text-[#B4B4BE] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="guestbook-name"
                  type="text"
                  maxLength={36}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#222226] border border-[#3A3A42] focus:border-[#5C5C68] text-[13.5px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
                />
              </div>

              {formError && (
                <p className="text-[12.5px] text-rose-400 font-medium">
                  {formError}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSignModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-[#323238] hover:bg-[#3A3A42] border border-[#3A3A42] text-[13px] font-medium text-[#F4F4F6] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Pin Signature
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}

      {/* Read All Signatures Modal */}
      {isAllModalOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-guestbook-title"
          onClick={() => setIsAllModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[84vh] rounded-xl bg-[#2A2A2F] border border-[#3A3A42] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#3A3A42]">
              <div>
                <h3
                  id="all-guestbook-title"
                  className="text-[18px] font-semibold text-[#F4F4F6]"
                >
                  All Guestbook Signatures
                </h3>
                <p className="font-mono text-[11.5px] text-[#8C8C96] mt-0.5 tabular-nums">
                  {entries.length} visitor notes signed
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsAllModalOpen(false);
                    setIsSignModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] text-[12.5px] font-semibold cursor-pointer transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Sign Guestbook
                </button>
                <button
                  type="button"
                  onClick={() => setIsAllModalOpen(false)}
                  aria-label="Close all guestbook signatures modal"
                  className="w-8 h-8 rounded-lg bg-[#323238] hover:bg-[#3A3A42] border border-[#3A3A42] text-[#B4B4BE] hover:text-[#F4F4F6] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {entries.map((entry) => (
                <GuestbookSignatureCard key={entry.id} entry={entry} />
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
};
