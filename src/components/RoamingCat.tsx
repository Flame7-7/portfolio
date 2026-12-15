import React, { useCallback, useEffect, useRef, useState } from 'react';

type CatActivity = 'idle' | 'ball' | 'eating' | 'sleeping' | 'fleeing';

interface Position {
  x: number;
  y: number;
}

const CAT_BOX_W = 72;
const CAT_BOX_H = 52;
const EDGE_PADDING = 28;
const HEADER_SAFE_TOP = 76;
const FLEE_RADIUS = 115;

const FLEE_REACTIONS = ['nope!', 'no touch!', 'too close!', '*hiss*', 'don’t!'];
const ACTIVITIES: Exclude<CatActivity, 'fleeing'>[] = [
  'ball',
  'eating',
  'sleeping',
  'idle',
];

function clampPos(x: number, y: number): Position {
  if (typeof window === 'undefined') return { x: 140, y: 240 };
  const maxX = Math.max(EDGE_PADDING, window.innerWidth - CAT_BOX_W - EDGE_PADDING);
  const maxY = Math.max(
    HEADER_SAFE_TOP,
    window.innerHeight - CAT_BOX_H - EDGE_PADDING
  );
  return {
    x: Math.round(Math.min(Math.max(maxX - Math.max(0, (window.innerWidth - 1210) / 2), x), maxX)),
    y: Math.round(Math.min(Math.max(HEADER_SAFE_TOP, y), maxY)),
  };
}

function getRandomViewportPosition(): Position {
  if (typeof window === 'undefined') return { x: 140, y: 240 };
  const maxX = Math.max(EDGE_PADDING, window.innerWidth - CAT_BOX_W - EDGE_PADDING);
  const maxY = Math.max(
    HEADER_SAFE_TOP,
    window.innerHeight - CAT_BOX_H - EDGE_PADDING
  );
  return {
    x: Math.round(maxX - Math.random() * Math.max(0, (window.innerWidth - 1210) / 2)),
    y: Math.round(HEADER_SAFE_TOP + Math.random() * (maxY - HEADER_SAFE_TOP)),
  };
}

function getEscapePosition(
  curr: Position,
  pointerX: number,
  pointerY: number
): Position {
  const cx = curr.x + CAT_BOX_W / 2;
  const cy = curr.y + CAT_BOX_H / 2;
  let dx = cx - pointerX;
  let dy = cy - pointerY;
  const dist = Math.hypot(dx, dy);

  if (dist < 1) {
    const angle = Math.random() * Math.PI * 2;
    dx = Math.cos(angle);
    dy = Math.sin(angle);
  } else {
    dx /= dist;
    dy /= dist;
  }

  const jumpDistance = 190 + Math.random() * 110;
  const candidate = clampPos(
    curr.x + dx * jumpDistance,
    curr.y + dy * jumpDistance
  );

  // If cornered near the cursor, leap to a distant random location on screen
  const distAfter = Math.hypot(
    candidate.x + CAT_BOX_W / 2 - pointerX,
    candidate.y + CAT_BOX_H / 2 - pointerY
  );
  if (distAfter < FLEE_RADIUS + 40) {
    let best = getRandomViewportPosition();
    for (let i = 0; i < 6; i++) {
      const alt = getRandomViewportPosition();
      const altDist = Math.hypot(
        alt.x + CAT_BOX_W / 2 - pointerX,
        alt.y + CAT_BOX_H / 2 - pointerY
      );
      const bestDist = Math.hypot(
        best.x + CAT_BOX_W / 2 - pointerX,
        best.y + CAT_BOX_H / 2 - pointerY
      );
      if (altDist > bestDist) best = alt;
    }
    return best;
  }

  return candidate;
}

interface RoamingCatProps {
  spawnSignal?: number;
}

export const RoamingCat: React.FC<RoamingCatProps> = ({ spawnSignal = 0 }) => {
  const [pos, setPos] = useState<Position>(() => getRandomViewportPosition());
  const [facingLeft, setFacingLeft] = useState<boolean>(() => Math.random() > 0.5);
  const [activity, setActivity] = useState<CatActivity>(() => {
    const startPool: Exclude<CatActivity, 'fleeing'>[] = ['ball', 'eating', 'sleeping'];
    return startPool[Math.floor(Math.random() * startPool.length)];
  });
  const [isBlinking, setIsBlinking] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);

  const posRef = useRef<Position>(pos);
  posRef.current = pos;

  const lastFleeAtRef = useRef<number>(0);
  const fleeRecoverTimerRef = useRef<number | null>(null);
  const reactionTimerRef = useRef<number | null>(null);

  const pickNextActivity = useCallback((exclude?: CatActivity) => {
    const pool = ACTIVITIES.filter((a) => a !== exclude);
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  const triggerReaction = useCallback((text: string, duration = 1200) => {
    setReaction(text);
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => setReaction(null), duration);
  }, []);

  const fleeFrom = useCallback(
    (pointerX: number, pointerY: number, customText?: string) => {
      const now = Date.now();
      if (now - lastFleeAtRef.current < 420) return;
      lastFleeAtRef.current = now;

      const curr = posRef.current;
      const next = getEscapePosition(curr, pointerX, pointerY);
      setFacingLeft(next.x < curr.x);
      setPos(next);
      setActivity('fleeing');

      const msg =
        customText ||
        FLEE_REACTIONS[Math.floor(Math.random() * FLEE_REACTIONS.length)];
      triggerReaction(msg, 1100);

      if (fleeRecoverTimerRef.current) {
        window.clearTimeout(fleeRecoverTimerRef.current);
      }
      fleeRecoverTimerRef.current = window.setTimeout(() => {
        setActivity(pickNextActivity('fleeing'));
      }, 950);
    },
    [pickNextActivity, triggerReaction]
  );

  // Respawn externally (Command Palette / terminal)
  useEffect(() => {
    if (spawnSignal <= 0) return;
    const next = getRandomViewportPosition();
    setFacingLeft(next.x < posRef.current.x);
    setPos(next);
    const nextAct = pickNextActivity();
    setActivity(nextAct);
    triggerReaction(
      nextAct === 'ball'
        ? 'ball!'
        : nextAct === 'eating'
          ? 'snack time'
          : nextAct === 'sleeping'
            ? 'sleepy...'
            : 'meow.',
      1300
    );
  }, [spawnSignal, pickNextActivity, triggerReaction]);

  // Shy evasion: flee whenever pointer gets too close
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const curr = posRef.current;
      const cx = curr.x + CAT_BOX_W / 2;
      const cy = curr.y + CAT_BOX_H / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < FLEE_RADIUS) {
        fleeFrom(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [fleeFrom]);

  // Cycle between ball-chasing, eating, sleeping, and idle animations
  useEffect(() => {
    const cycleInterval = window.setInterval(() => {
      setActivity((prev) => {
        if (prev === 'fleeing') return prev;
        return pickNextActivity(prev);
      });
    }, 8500);
    return () => window.clearInterval(cycleInterval);
  }, [pickNextActivity]);

  // Natural blinking when awake
  useEffect(() => {
    const blinkInterval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 3800);
    return () => window.clearInterval(blinkInterval);
  }, []);

  // Keep inside viewport on resize
  useEffect(() => {
    const handleResize = () => {
      setPos((prev) => clampPos(prev.x, prev.y));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    return () => {
      if (fleeRecoverTimerRef.current) window.clearTimeout(fleeRecoverTimerRef.current);
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    };
  }, []);

  const isSleeping = activity === 'sleeping';
  const isEating = activity === 'eating';
  const isPlayingBall = activity === 'ball';
  const isFleeing = activity === 'fleeing';

  return (
    <div
      aria-hidden="false"
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden max-[1200px]:opacity-25"
    >
      <div
        className="absolute top-0 left-0 will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        }}
      >
        {reaction && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[11px] text-[#F4F4F6] bg-[#2A2A2F] border border-[#3A3A42] px-2 py-0.5 rounded-md whitespace-nowrap shadow-md pointer-events-none">
            {reaction}
          </div>
        )}

        <button
          type="button"
          onPointerDown={(e) => fleeFrom(e.clientX, e.clientY, 'no touch!')}
          onClick={(e) => fleeFrom(e.clientX, e.clientY, 'no touch!')}
          aria-label="Shy roaming cat that runs away when approached"
          className="pointer-events-auto relative flex items-center justify-center w-[72px] h-[52px] cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg"
        >
          <svg
            viewBox="0 0 72 52"
            className="w-[72px] h-[52px] overflow-visible"
            style={{
              transform: facingLeft ? 'scaleX(-1)' : undefined,
            }}
          >
            {/* Ground shadow */}
            <ellipse
              cx={isSleeping ? '28' : '26'}
              cy="46"
              rx={isSleeping ? '16' : '13'}
              ry="2.8"
              fill="rgba(0, 0, 0, 0.35)"
            />

            {/* ACTIVITY PROP 1: Bouncing ball (when playing with ball) */}
            {isPlayingBall && (
              <g className="animate-[catBallBounce_0.95s_ease-in-out_infinite] motion-reduce:animate-none">
                <circle
                  cx="54"
                  cy="41"
                  r="4.5"
                  fill="var(--accent)"
                  stroke="#F4F4F6"
                  strokeWidth="1.2"
                />
                <path
                  d="M 51.5 39.5 Q 54 41 56.5 39.5"
                  fill="none"
                  stroke="#222226"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* ACTIVITY PROP 2: Food bowl (when eating) */}
            {isEating && (
              <g>
                {/* Kibble dots */}
                <circle cx="48" cy="39.5" r="1.2" fill="var(--accent)" />
                <circle cx="51" cy="39" r="1.2" fill="var(--accent)" />
                <circle cx="54" cy="39.7" r="1.2" fill="var(--accent)" />
                {/* Bowl */}
                <path
                  d="M 43 40 L 59 40 L 57 45.5 L 45 45.5 Z"
                  fill="#323238"
                  stroke="#F4F4F6"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* ACTIVITY PROP 3: Floating Zzz (when sleeping) */}
            {isSleeping && (
              <g
                className="font-mono font-bold fill-[var(--accent)]"
                style={{
                  transform: facingLeft ? 'scaleX(-1)' : undefined,
                  transformOrigin: '44px 18px',
                }}
              >
                <text
                  x="40"
                  y="20"
                  fontSize="8"
                  className="animate-[catZzzFloat_2.2s_ease-out_infinite] motion-reduce:animate-none"
                >
                  z
                </text>
                <text
                  x="46"
                  y="14"
                  fontSize="10"
                  className="animate-[catZzzFloat_2.2s_ease-out_0.75s_infinite] motion-reduce:animate-none"
                >
                  Z
                </text>
              </g>
            )}

            {/* CAT BODY: Sleeping curled loaf vs Awake/Active stance */}
            {isSleeping ? (
              <g className="origin-[28px_44px] animate-[catSleepBreath_3s_ease-in-out_infinite] motion-reduce:animate-none">
                {/* Curled body */}
                <path
                  d="M 13 43 C 12 31, 22 27, 33 28 C 40 29, 44 35, 42 43 Z"
                  fill="#2A2A2F"
                  stroke="#F4F4F6"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Curled tail wrapped around */}
                <path
                  d="M 41 42 C 46 41, 47 35, 42 33"
                  fill="none"
                  stroke="#F4F4F6"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Resting head */}
                <path
                  d="M 16 33 L 16 26 L 20 29 L 25 29 L 29 26 L 29 33 C 30.5 35, 30.5 39, 27 40.5 L 18 40.5 C 14.5 39, 14.5 35, 16 33 Z"
                  fill="#2A2A2F"
                  stroke="#F4F4F6"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Peaceful closed eyes */}
                <path
                  d="M 19 35.5 Q 20.5 37 22 35.5"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <path
                  d="M 24.5 35.5 Q 26 37 27.5 35.5"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g
                className={
                  isPlayingBall
                    ? 'animate-[catPounce_0.95s_ease-in-out_infinite] motion-reduce:animate-none'
                    : isFleeing
                      ? '-translate-y-1.5 transition-transform duration-150'
                      : ''
                }
              >
                {/* Tail */}
                <path
                  d={
                    isFleeing
                      ? 'M 14 36 C 6 33, 5 20, 9 16'
                      : 'M 14 38 C 7 36, 6 26, 10 23'
                  }
                  fill="none"
                  stroke="#F4F4F6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className="origin-[14px_38px] animate-[catTailSwish_2.1s_ease-in-out_infinite] motion-reduce:animate-none"
                />

                {/* Body */}
                <path
                  d="M 15 43 L 15 31 C 15 27, 19 25, 26 25 C 32 25, 36 28, 36 33 L 36 43 C 36 44.5, 33 44.5, 33 43 L 33 39 L 18 39 L 18 43 C 18 44.5, 15 44.5, 15 43 Z"
                  fill="#2A2A2F"
                  stroke="#F4F4F6"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />

                {/* Paw batting forward when playing with ball */}
                {isPlayingBall && (
                  <path
                    d="M 35 37 L 43 39"
                    fill="none"
                    stroke="#F4F4F6"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                )}

                {/* Head & Ears (bobs down when eating) */}
                <g
                  className={
                    isEating
                      ? 'origin-[29px_28px] animate-[catEatBob_0.75s_ease-in-out_infinite] motion-reduce:animate-none'
                      : ''
                  }
                >
                  <path
                    d="M 23 27 L 23 18 L 27.5 22 L 33.5 22 L 38 18 L 38 27 C 39.5 29, 39.5 33, 36.5 34.5 L 24.5 34.5 C 21.5 33, 21.5 29, 23 27 Z"
                    fill="#2A2A2F"
                    stroke="#F4F4F6"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />

                  {/* Eyes */}
                  {isBlinking ? (
                    <>
                      <line
                        x1="26"
                        y1="28.5"
                        x2="28.5"
                        y2="28.5"
                        stroke="var(--accent)"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <line
                        x1="33"
                        y1="28.5"
                        x2="35.5"
                        y2="28.5"
                        stroke="var(--accent)"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </>
                  ) : (
                    <>
                      <circle
                        cx="27.2"
                        cy="28.5"
                        r={isFleeing || isPlayingBall ? '1.6' : '1.35'}
                        fill="var(--accent)"
                      />
                      <circle
                        cx="34.2"
                        cy="28.5"
                        r={isFleeing || isPlayingBall ? '1.6' : '1.35'}
                        fill="var(--accent)"
                      />
                    </>
                  )}

                  {/* Nose */}
                  <circle cx="30.7" cy="31.2" r="0.85" fill="#B4B4BE" />
                </g>
              </g>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
};
