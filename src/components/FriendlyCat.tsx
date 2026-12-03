import React, { useCallback, useEffect, useRef, useState } from 'react';

type PetGesture = 'purr' | 'wave' | 'belly' | 'chirp';
type CuteGesture = 'idle' | 'walking' | 'hop' | 'stretch' | 'nap' | PetGesture;

interface Position {
  x: number;
  y: number;
}

const CAT_W = 78;
const CAT_H = 60;
const EDGE_PAD = 24;
const HEADER_SAFE_TOP = 84;

const GESTURE_ORDER: PetGesture[] = [
  'purr',
  'wave',
  'belly',
  'chirp',
];

const GESTURE_LABELS: Record<PetGesture, string[]> = {
  purr: ['purrr ♥', 'so cozy~', 'happy kitty!'],
  wave: ['hi fren! *wave*', 'hewwo!', 'high five!'],
  belly: ['*belly rub!*', 'comfy roll~', 'toe beans!'],
  chirp: ['mrrp~ ♪', 'meow! ♥', '*happy chirp*'],
};

const PATROL_ORDER = ['walking', 'hop', 'walking', 'stretch', 'walking', 'nap'] as const;
const PATROL_POSES = {
  hop: { duration: 720, text: null },
  stretch: { duration: 1450, text: null },
  nap: { duration: 2250, text: 'zzz…' },
} as const;

const POSE_ANIMATIONS: Partial<Record<CuteGesture, string>> = {
  purr: 'animate-[catPurr_0.2s_ease-in-out_infinite]',
  walking: 'animate-[catPounce_0.42s_ease-in-out_infinite]',
  hop: 'animate-[friendlyCatHop_0.72s_ease-in-out]',
  stretch: 'animate-[friendlyCatStretch_1.45s_ease-in-out]',
};

function clampFriendlyPos(x: number, y: number): Position {
  if (typeof window === 'undefined') return { x: 28, y: 520 };
  const maxX = Math.max(EDGE_PAD, window.innerWidth - CAT_W - EDGE_PAD);
  const maxY = Math.max(
    HEADER_SAFE_TOP,
    window.innerHeight - CAT_H - EDGE_PAD
  );
  return {
    x: Math.round(Math.min(Math.max(EDGE_PAD, x), maxX)),
    y: Math.round(Math.min(Math.max(HEADER_SAFE_TOP, y), maxY)),
  };
}

function getInitialPosition(): Position {
  if (typeof window === 'undefined') return { x: 32, y: 500 };
  return clampFriendlyPos(32, window.innerHeight - CAT_H - 28);
}

function getPatrolPosition(index: number): Position {
  const viewportWidth = window.innerWidth;
  const bottom = window.innerHeight - CAT_H - EDGE_PAD;
  const left = EDGE_PAD;
  const center = (viewportWidth - CAT_W) / 2;
  const right = viewportWidth - CAT_W - EDGE_PAD;
  const perch = bottom * 0.55;
  const route = viewportWidth >= 900
    ? [[center, bottom], [right, bottom], [right, perch], [right, bottom],
       [center, bottom], [left, bottom], [left, perch], [left, bottom]]
    : [[center, bottom], [right, bottom], [center, bottom], [left, bottom]];
  const [x, y] = route[index % route.length];
  return clampFriendlyPos(x, y);
}

function playSoftChirp(gesture: PetGesture) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = gesture === 'purr' ? 'triangle' : 'sine';
    const baseFreq =
      gesture === 'purr'
        ? 340
        : gesture === 'wave'
          ? 580
          : gesture === 'belly'
            ? 460
            : 660;

    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // ignore audio restrictions
  }
}

export const FriendlyCat: React.FC = () => {
  const [pos, setPos] = useState<Position>(() => getInitialPosition());
  const [facingLeft, setFacingLeft] = useState(false);
  const [gesture, setGesture] = useState<CuteGesture>('idle');
  const [isHovered, setIsHovered] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const posRef = useRef(pos);
  posRef.current = pos;
  const gestureRef = useRef<CuteGesture>('idle');
  const positioner = useRef<HTMLDivElement>(null);
  const petIndex = useRef(0);
  const patrolIndex = useRef(0);
  const routeIndex = useRef(0);
  const gestureTimer = useRef(0);

  const showGesture = useCallback((next: CuteGesture, duration: number, text: string | null = null) => {
    window.clearTimeout(gestureTimer.current);
    gestureRef.current = next;
    setGesture(next);
    setBubbleText(text);
    gestureTimer.current = window.setTimeout(() => {
      gestureRef.current = 'idle';
      setGesture('idle');
      setBubbleText(null);
    }, duration);
  }, []);

  const pauseWalk = () => {
    if (gestureRef.current !== 'walking' || !positioner.current) return;
    const { left, top } = positioner.current.getBoundingClientRect();
    setPos(clampFriendlyPos(left, top));
    showGesture('idle', 0);
  };

  useEffect(() => {
    if (isHovered || isKeyboardFocused) return;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let patrolTimer: number;
    const patrol = () => {
      patrolTimer = window.setTimeout(patrol, 2750);
      if (motionPreference.matches || document.hidden || gestureRef.current !== 'idle') return;

      const action = PATROL_ORDER[patrolIndex.current++ % PATROL_ORDER.length];
      if (action !== 'walking') {
        const { duration, text } = PATROL_POSES[action];
        showGesture(action, duration, text);
        return;
      }

      const next = getPatrolPosition(routeIndex.current++);
      const current = posRef.current;
      if (next.x !== current.x) setFacingLeft(next.x < current.x);
      setPos(next);
      showGesture('walking', 1750);
    };
    patrolTimer = window.setTimeout(patrol, 1250);
    return () => window.clearTimeout(patrolTimer);
  }, [isHovered, isKeyboardFocused, showGesture]);

  useEffect(() => {
    let blinkTimer: number;
    const blinkInterval = window.setInterval(() => {
      if (document.hidden || gestureRef.current === 'nap') return;
      setIsBlinking(true);
      blinkTimer = window.setTimeout(() => setIsBlinking(false), 160);
    }, 3400);
    return () => {
      window.clearInterval(blinkInterval);
      window.clearTimeout(blinkTimer);
    };
  }, []);

  // Keep inside viewport on resize
  useEffect(() => {
    const handleResize = () => {
      setPos((prev) => clampFriendlyPos(prev.x, prev.y));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => () => window.clearTimeout(gestureTimer.current), []);

  const handlePet = () => {
    pauseWalk();
    const next = GESTURE_ORDER[petIndex.current++ % GESTURE_ORDER.length];
    const labels = GESTURE_LABELS[next];
    showGesture(next, 2200, labels[Math.floor(Math.random() * labels.length)]);
    setPetCount((count) => count + 1);
    playSoftChirp(next);
  };

  const isBelly = gesture === 'belly';
  const isNapping = gesture === 'nap';
  const isWaving = gesture === 'wave';
  const isPurring = gesture === 'purr';
  const isChirp = gesture === 'chirp';
  const isWalking = gesture === 'walking';
  const isPetting = isBelly || isWaving || isPurring || isChirp;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
    >
      <div
        ref={positioner}
        className={`absolute top-0 left-0 ${isWalking ? 'transition-transform duration-[1750ms] ease-in-out motion-reduce:transition-none' : ''}`}
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        }}
      >
        {/* Speech / reaction bubble */}
        {(bubbleText ||
          ((isHovered || isKeyboardFocused) && gesture === 'idle')) && (
          <div className="pointer-events-none absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 justify-center" aria-hidden="true">
            <div className="font-mono text-[11px] text-[#F4F4F6] bg-[#2A2A2F] border border-[#3A3A42] px-2.5 py-0.5 rounded-md shadow-lg whitespace-nowrap flex items-center gap-1.5">
              <span>{bubbleText || 'pet me!'}</span>
              {isPetting && (
                <span className="text-[10px] text-[var(--accent)] tabular-nums">
                  ×{petCount}
                </span>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handlePet}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'mouse') return;
            setIsHovered(true);
            pauseWalk();
          }}
          onPointerLeave={() => setIsHovered(false)}
          onFocus={(event) => {
            if (!event.currentTarget.matches(':focus-visible')) return;
            setIsKeyboardFocused(true);
            pauseWalk();
          }}
          onBlur={() => setIsKeyboardFocused(false)}
          aria-label="Pet the friendly cat"
          data-gesture={gesture}
          className="pointer-events-auto group relative flex items-center justify-center w-[78px] h-[60px] rounded-xl cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          {/* Subtle cozy glow behind kitty on hover or pet */}
          <span
            aria-hidden="true"
            className={`absolute inset-1 rounded-full blur-md transition-opacity duration-300 pointer-events-none ${
              isPetting || isHovered || isKeyboardFocused
                ? 'opacity-45'
                : 'opacity-10'
            }`}
            style={{ backgroundColor: 'rgba(var(--accent-rgb), 0.35)' }}
          />

          {/* Floating Hearts / Notes burst when petted */}
          {isPetting && (
            <div
              key={petCount}
              aria-hidden="true"
              className="absolute -top-2 inset-x-0 flex justify-center gap-2 pointer-events-none"
            >
              <span className="text-[11px] text-[#FB7185] animate-[catHeartFloat_1.1s_ease-out_forwards] motion-reduce:animate-none">
                {isChirp ? '♪' : isWaving ? '✦' : '♥'}
              </span>
              <span className="text-[9px] text-[var(--accent)] animate-[catHeartFloat_1.25s_ease-out_0.15s_forwards] opacity-0 motion-reduce:animate-none">
                {isChirp ? '♫' : '♥'}
              </span>
            </div>
          )}

          <svg
            viewBox="0 0 78 60"
            aria-hidden="true"
            className={`relative h-[60px] w-[78px] overflow-visible origin-[39px_51px] motion-reduce:animate-none ${POSE_ANIMATIONS[gesture] ?? ''}`}
            style={{ scale: facingLeft && !isBelly && !isNapping ? '-1 1' : undefined }}
          >
            {/* Soft ground shadow */}
            <ellipse
              cx="39"
              cy="53"
              rx={isBelly || isNapping ? '21' : '16'}
              ry="3"
              fill="rgba(0, 0, 0, 0.38)"
            />

            {isBelly || isNapping ? (
              /* CUTE BELLY ROLL POSE */
              <g className={`origin-[39px_51px] motion-reduce:animate-none ${isNapping ? 'animate-[catSleepBreath_1.7s_ease-in-out_infinite]' : 'animate-[catBellyWiggle_0.85s_ease-in-out_infinite]'}`}>
                <path
                  d="M 18 45 C 10 42, 9 30, 14 26"
                  fill="none"
                  stroke="#F5D0A9"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={isBelly ? 'origin-[18px_45px] animate-[catTailSwish_0.75s_ease-in-out_infinite] motion-reduce:animate-none' : undefined}
                />
                <ellipse
                  cx="39"
                  cy="41"
                  rx="17"
                  ry="11"
                  fill="#F6EFE2"
                  stroke="#3A3A42"
                  strokeWidth="1.4"
                />
                <path
                  d="M 25 36 C 29 33, 34 35, 32 42 C 28 45, 23 42, 25 36 Z"
                  fill="#F5B87A"
                />
                <path
                  d="M 45 31 Q 49 41 45 51"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="32"
                  cy="31"
                  rx="3.4"
                  ry="4.5"
                  fill="#F6EFE2"
                  stroke="#3A3A42"
                  strokeWidth="1.2"
                />
                <circle cx="32" cy="30" r="1.2" fill="#FB7185" />
                <ellipse
                  cx="43"
                  cy="30"
                  rx="3.4"
                  ry="4.5"
                  fill="#F6EFE2"
                  stroke="#3A3A42"
                  strokeWidth="1.2"
                />
                <circle cx="43" cy="29" r="1.2" fill="#FB7185" />

                <g transform="translate(52, 34) rotate(12)">
                  <path
                    d="M -9 0 L -9 -9 L -4 -5 L 4 -5 L 9 -9 L 9 0 C 10.5 3, 9.5 8, 5 9.5 L -5 9.5 C -9.5 8, -10.5 3, -9 0 Z"
                    fill="#F6EFE2"
                    stroke="#3A3A42"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  <path d="M -9 -9 L -4 -5 L -8.5 -4 Z" fill="#F5B87A" />
                  <path d="M 9 -9 L 4 -5 L 8.5 -4 Z" fill="#F5B87A" />
                  <path
                    d="M -5 1 Q -3.5 -1 -2 1"
                    fill="none"
                    stroke="#222226"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 2 1 Q 3.5 -1 5 1"
                    fill="none"
                    stroke="#222226"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <circle cx="-5.5" cy="3.5" r="1.4" fill="#FB7185" opacity="0.65" />
                  <circle cx="5.5" cy="3.5" r="1.4" fill="#FB7185" opacity="0.65" />
                  <path
                    d="M -2 4.5 Q -1 6 0 4.5 Q 1 6 2 4.5"
                    fill="none"
                    stroke="#3A3A42"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            ) : (
              /* SITTING / WALKING / WAVING / PURRING / CHIRPING POSE */
              <g>
                <path
                  d="M 22 46 C 12 45, 9 32, 16 26"
                  fill="none"
                  stroke="#F5B87A"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={`origin-[22px_46px] motion-reduce:animate-none ${
                    isHovered || isPetting
                      ? 'animate-[catTailSwish_0.7s_ease-in-out_infinite]'
                      : 'animate-[catTailSwish_2s_ease-in-out_infinite]'
                  }`}
                />

                <path
                  d="M 24 49 L 24 35 C 24 29, 30 27, 39 27 C 48 27, 52 31, 52 38 L 52 49 C 52 51, 48.5 51, 48.5 49 L 48.5 45 L 28.5 45 L 28.5 49 C 28.5 51, 24 51, 24 49 Z"
                  fill="#F6EFE2"
                  stroke="#3A3A42"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />

                <path
                  d="M 25 36 C 28 33, 33 34, 32 40 C 29 42, 25 40, 25 36 Z"
                  fill="#F5B87A"
                />

                <path
                  d="M 30 30.5 Q 39 33 48 30.5"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
                <circle
                  cx="39"
                  cy="33"
                  r="2.1"
                  fill="#FBBF24"
                  stroke="#3A3A42"
                  strokeWidth="0.9"
                />

                {isWaving && (
                  <g className="origin-[49px_38px] animate-[catWavePaw_0.45s_ease-in-out_infinite] motion-reduce:animate-none">
                    <path
                      d="M 49 38 L 57 29"
                      stroke="#F6EFE2"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 49 38 L 57 29"
                      stroke="#3A3A42"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      opacity="0.3"
                    />
                    <circle
                      cx="57.5"
                      cy="28.5"
                      r="2.6"
                      fill="#F6EFE2"
                      stroke="#3A3A42"
                      strokeWidth="1.1"
                    />
                    <circle cx="57.5" cy="28.5" r="1" fill="#FB7185" />
                  </g>
                )}

                <g
                  className={`origin-[39px_26px] motion-reduce:animate-none ${
                    isChirp ? 'animate-[catHeadTilt_1s_ease-in-out_infinite]' : ''
                  }`}
                >
                  <path
                    d="M 28 24 L 27 12 L 33 17 L 45 17 L 51 12 L 50 24 C 52 26.5, 51.5 31.5, 47 32.5 L 31 32.5 C 26.5 31.5, 26 26.5, 28 24 Z"
                    fill="#F6EFE2"
                    stroke="#3A3A42"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  <path d="M 27.3 12.6 L 32.5 17 L 28 19 Z" fill="#F5B87A" />
                  <path d="M 50.7 12.6 L 45.5 17 L 50 19 Z" fill="#F5B87A" />
                  <path
                    d="M 28.5 14.5 L 31.2 17 L 28.6 18 Z"
                    fill="#FB7185"
                    opacity="0.7"
                  />
                  <path
                    d="M 49.5 14.5 L 46.8 17 L 49.4 18 Z"
                    fill="#FB7185"
                    opacity="0.7"
                  />

                  {isPurring || isBlinking ? (
                    <>
                      <path
                        d="M 32 24.5 Q 34 22.2 36 24.5"
                        fill="none"
                        stroke="#222226"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 42 24.5 Q 44 22.2 46 24.5"
                        fill="none"
                        stroke="#222226"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </>
                  ) : (
                    <>
                      <circle cx="34" cy="24" r="1.9" fill="#222226" />
                      <circle cx="44" cy="24" r="1.9" fill="#222226" />
                      <circle cx="33.4" cy="23.3" r="0.65" fill="#FFFFFF" />
                      <circle cx="43.4" cy="23.3" r="0.65" fill="#FFFFFF" />
                    </>
                  )}

                  <circle
                    cx="31"
                    cy="27"
                    r="1.6"
                    fill="#FB7185"
                    opacity={
                      isPetting || isHovered
                        ? '0.75'
                        : '0.42'
                    }
                  />
                  <circle
                    cx="47"
                    cy="27"
                    r="1.6"
                    fill="#FB7185"
                    opacity={
                      isPetting || isHovered
                        ? '0.75'
                        : '0.42'
                    }
                  />

                  <polygon points="39,26.2 37.8,25 40.2,25" fill="#FB7185" />
                  <path
                    d="M 36.8 27.6 Q 38 29 39 27.4 Q 40 29 41.2 27.6"
                    fill="none"
                    stroke="#3A3A42"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
};
