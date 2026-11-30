import React, { useCallback, useEffect, useRef, useState } from 'react';

type CuteGesture = 'idle' | 'walking' | 'purr' | 'wave' | 'belly' | 'chirp';

interface Position {
  x: number;
  y: number;
}

const CAT_W = 78;
const CAT_H = 60;
const EDGE_PAD = 24;
const HEADER_SAFE_TOP = 84;

const GESTURE_ORDER: Exclude<CuteGesture, 'idle' | 'walking'>[] = [
  'purr',
  'wave',
  'belly',
  'chirp',
];

const GESTURE_LABELS: Record<
  Exclude<CuteGesture, 'idle' | 'walking'>,
  string[]
> = {
  purr: ['purrr ♥', 'so cozy~', 'happy kitty!'],
  wave: ['hi fren! *wave*', 'hewwo!', 'high five!'],
  belly: ['*belly rub!*', 'comfy roll~', 'toe beans!'],
  chirp: ['mrrp~ ♪', 'meow! ♥', '*happy chirp*'],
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

function playSoftChirp(gesture: Exclude<CuteGesture, 'idle' | 'walking'>) {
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
  const [isBlinking, setIsBlinking] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [heartBurstKey, setHeartBurstKey] = useState(0);

  const posRef = useRef(pos);
  posRef.current = pos;
  const gestureRef = useRef(gesture);
  gestureRef.current = gesture;
  const hoveredRef = useRef(isHovered);
  hoveredRef.current = isHovered;

  const gestureIdxRef = useRef(0);
  const recoverTimerRef = useRef<number | null>(null);
  const walkStopTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  // Gentle wandering stroll around the lower/side area so it feels alive & easy to pet
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const strollInterval = window.setInterval(() => {
      // Pause wandering while user is hovering or petting it
      if (
        hoveredRef.current ||
        (gestureRef.current !== 'idle' && gestureRef.current !== 'walking')
      ) {
        return;
      }

      const curr = posRef.current;
      const stepX = (Math.random() - 0.45) * 140;
      const stepY = (Math.random() - 0.5) * 75;
      const minY = Math.max(HEADER_SAFE_TOP, window.innerHeight * 0.52);
      const rawNextY = Math.max(minY, curr.y + stepY);
      const next = clampFriendlyPos(curr.x + stepX, rawNextY);

      if (Math.hypot(next.x - curr.x, next.y - curr.y) < 12) return;

      setFacingLeft(next.x < curr.x);
      setPos(next);
      setGesture('walking');

      if (walkStopTimerRef.current) window.clearTimeout(walkStopTimerRef.current);
      walkStopTimerRef.current = window.setTimeout(() => {
        setGesture((prev) => (prev === 'walking' ? 'idle' : prev));
      }, 1500);
    }, 3600);

    return () => window.clearInterval(strollInterval);
  }, []);

  // Natural blinking
  useEffect(() => {
    const blinkInterval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 3400);
    return () => window.clearInterval(blinkInterval);
  }, []);

  // Keep inside viewport on resize
  useEffect(() => {
    const handleResize = () => {
      setPos((prev) => clampFriendlyPos(prev.x, prev.y));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    return () => {
      if (recoverTimerRef.current) window.clearTimeout(recoverTimerRef.current);
      if (walkStopTimerRef.current) window.clearTimeout(walkStopTimerRef.current);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const handlePet = useCallback(() => {
    if (walkStopTimerRef.current) window.clearTimeout(walkStopTimerRef.current);

    const nextGesture =
      GESTURE_ORDER[gestureIdxRef.current % GESTURE_ORDER.length];
    gestureIdxRef.current += 1;

    setGesture(nextGesture);
    setPetCount((c) => c + 1);
    setHeartBurstKey((k) => k + 1);
    playSoftChirp(nextGesture);

    const pool = GESTURE_LABELS[nextGesture];
    setBubbleText(pool[Math.floor(Math.random() * pool.length)]);

    if (recoverTimerRef.current) window.clearTimeout(recoverTimerRef.current);
    recoverTimerRef.current = window.setTimeout(() => {
      setGesture('idle');
    }, 2600);

    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubbleText(null);
    }, 2200);
  }, []);

  const isHappyEyes = gesture === 'purr' || gesture === 'belly';
  const isBelly = gesture === 'belly';
  const isWaving = gesture === 'wave';
  const isPurring = gesture === 'purr';
  const isChirp = gesture === 'chirp';
  const isWalking = gesture === 'walking';

  return (
    <div
      aria-hidden="false"
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
    >
      <div
        className="absolute top-0 left-0 will-change-transform transition-transform duration-[1500ms] ease-in-out motion-reduce:transition-none"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        }}
      >
        {/* Speech / reaction bubble */}
        {(bubbleText ||
          (isHovered && (gesture === 'idle' || gesture === 'walking'))) && (
          <div className="mb-1 flex items-center justify-center pointer-events-none">
            <div className="font-mono text-[11px] text-[#F4F4F6] bg-[#2A2A2F] border border-[#3A3A42] px-2.5 py-0.5 rounded-md shadow-lg whitespace-nowrap flex items-center gap-1.5">
              <span>{bubbleText || 'pet me!'}</span>
              {petCount > 0 && bubbleText && (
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
          onMouseEnter={() => {
            setIsHovered(true);
            if (gesture === 'walking') setGesture('idle');
          }}
          onMouseLeave={() => setIsHovered(false)}
          aria-label="Friendly cat that wanders gently and performs cute gestures when petted"
          className="pointer-events-auto group relative flex items-center justify-center w-[78px] h-[60px] rounded-xl cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          {/* Subtle cozy glow behind kitty on hover or pet */}
          <span
            aria-hidden="true"
            className={`absolute inset-1 rounded-full blur-md transition-opacity duration-300 pointer-events-none ${
              (gesture !== 'idle' && gesture !== 'walking') || isHovered
                ? 'opacity-45'
                : 'opacity-10'
            }`}
            style={{ backgroundColor: 'rgba(var(--accent-rgb), 0.35)' }}
          />

          {/* Floating Hearts / Notes burst when petted */}
          {gesture !== 'idle' && gesture !== 'walking' && (
            <div
              key={heartBurstKey}
              aria-hidden="true"
              className="absolute -top-2 inset-x-0 flex justify-center gap-2 pointer-events-none"
            >
              <span className="text-[11px] text-[#FB7185] animate-[catHeartFloat_1.1s_ease-out_forwards]">
                {isChirp ? '♪' : isWaving ? '✦' : '♥'}
              </span>
              <span className="text-[9px] text-[var(--accent)] animate-[catHeartFloat_1.25s_ease-out_0.15s_forwards] opacity-0">
                {isChirp ? '♫' : '♥'}
              </span>
            </div>
          )}

          <svg
            viewBox="0 0 78 60"
            className={`relative w-[78px] h-[60px] overflow-visible ${
              isPurring
                ? 'animate-[catPurr_0.2s_ease-in-out_infinite] motion-reduce:animate-none'
                : isWalking
                  ? 'animate-[catPounce_0.55s_ease-in-out_infinite] motion-reduce:animate-none'
                  : ''
            }`}
            style={{
              transform: facingLeft && !isBelly ? 'scaleX(-1)' : undefined,
            }}
          >
            {/* Soft ground shadow */}
            <ellipse
              cx="39"
              cy="53"
              rx={isBelly ? '21' : '16'}
              ry="3"
              fill="rgba(0, 0, 0, 0.38)"
            />

            {isBelly ? (
              /* CUTE BELLY ROLL POSE */
              <g className="origin-[39px_42px] animate-[catBellyWiggle_0.85s_ease-in-out_infinite] motion-reduce:animate-none">
                <path
                  d="M 18 45 C 10 42, 9 30, 14 26"
                  fill="none"
                  stroke="#F5D0A9"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className="origin-[18px_45px] animate-[catTailSwish_0.75s_ease-in-out_infinite] motion-reduce:animate-none"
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
                    isHovered || (gesture !== 'idle' && gesture !== 'walking')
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

                  {isHappyEyes || isBlinking ? (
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
                      (gesture !== 'idle' && gesture !== 'walking') || isHovered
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
                      (gesture !== 'idle' && gesture !== 'walking') || isHovered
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
