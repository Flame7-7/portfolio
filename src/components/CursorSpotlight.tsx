import React, { useEffect, useState } from 'react';

export const CursorSpotlight: React.FC = () => {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;

    const handleMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setPos({ x: latestX, y: latestY });
        rafId = 0;
      });
    };

    const handleLeave = () => setPos(null);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Top ambient editorial glow */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full blur-3xl opacity-70 transition-colors duration-500"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(var(--accent-rgb), 0.14) 0%, rgba(var(--accent-rgb), 0.04) 48%, transparent 75%)',
        }}
      />

      {/* Interactive cursor-following soft spotlight */}
      {pos && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(520px circle at ${pos.x}px ${pos.y}px, rgba(var(--accent-rgb), 0.075), transparent 65%)`,
          }}
        />
      )}
    </div>
  );
};
