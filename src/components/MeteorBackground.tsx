import React, { useEffect, useRef } from 'react';

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  radius: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  tint: 'white' | 'accent' | 'amber';
  points: { dx: number; dy: number }[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
}

interface StarSpeck {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

function makeAsteroidPolygon(radius: number): { dx: number; dy: number }[] {
  const vertices = 7;
  const pts: { dx: number; dy: number }[] = [];
  for (let i = 0; i < vertices; i++) {
    const angle = (i / vertices) * Math.PI * 2;
    const jitter = 0.68 + Math.random() * 0.48;
    pts.push({
      dx: Math.cos(angle) * radius * jitter,
      dy: Math.sin(angle) * radius * jitter,
    });
  }
  return pts;
}

export const MeteorBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Subtle faint ambient starfield dust
    const stars: StarSpeck[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.05,
      alpha: 0.08 + Math.random() * 0.16,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.008 + Math.random() * 0.015,
    }));

    const meteors: Meteor[] = [];
    const sparks: Spark[] = [];

    const readAccentRgb = (): string => {
      const val = getComputedStyle(document.documentElement)
        .getPropertyValue('--accent-rgb')
        .trim();
      return val || '16, 185, 129';
    };

    const spawnMeteor = (initial = false) => {
      // Fall diagonally from top/right toward bottom/left (like a natural meteor shower)
      const angle = (128 + (Math.random() - 0.5) * 14) * (Math.PI / 180);
      const speed = 4.2 + Math.random() * 4.4;
      const isLargerAsteroid = Math.random() > 0.68;
      const radius = isLargerAsteroid
        ? 2.4 + Math.random() * 1.8
        : 1.1 + Math.random() * 1.1;

      const startX = initial
        ? Math.random() * (width + 260)
        : width * 0.15 + Math.random() * (width * 1.05);
      const startY = initial
        ? Math.random() * (height * 0.65)
        : -40 - Math.random() * 120;

      const tintRoll = Math.random();
      const tint: Meteor['tint'] =
        tintRoll > 0.72 ? 'accent' : tintRoll > 0.45 ? 'amber' : 'white';

      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: isLargerAsteroid
          ? 95 + Math.random() * 75
          : 55 + Math.random() * 55,
        radius,
        alpha: 0,
        maxAlpha: isLargerAsteroid ? 0.52 : 0.34,
        life: 0,
        maxLife: 90 + Math.floor(Math.random() * 85),
        tint,
        points: makeAsteroidPolygon(radius),
      });
    };

    // Seed 3 initial meteors staggered
    for (let i = 0; i < 3; i++) {
      spawnMeteor(true);
    }

    let frameId = 0;
    let spawnCooldown = 28;
    let accentRgb = readAccentRgb();
    let frameCounter = 0;

    const renderStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        ctx.fillStyle = `rgba(244, 244, 246, ${star.alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      renderStatic();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const tick = () => {
      frameCounter += 1;
      if (frameCounter % 60 === 0) {
        accentRgb = readAccentRgb();
      }

      ctx.clearRect(0, 0, width, height);

      // Draw faint twinkling dust specks
      for (const star of stars) {
        star.twinklePhase += star.twinkleSpeed;
        const a = star.alpha * (0.65 + 0.35 * Math.sin(star.twinklePhase));
        ctx.fillStyle = `rgba(244, 244, 246, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spawn new meteors periodically (keep subtle, ~3-5 active at once)
      spawnCooldown -= 1;
      if (spawnCooldown <= 0 && meteors.length < 6) {
        spawnMeteor(false);
        spawnCooldown = 36 + Math.floor(Math.random() * 52);
      }

      // Update & render falling meteors/asteroids
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;

        const progress = m.life / m.maxLife;
        if (progress < 0.18) {
          m.alpha = (progress / 0.18) * m.maxAlpha;
        } else if (progress > 0.72) {
          m.alpha = Math.max(0, ((1 - progress) / 0.28) * m.maxAlpha);
        } else {
          m.alpha = m.maxAlpha;
        }

        // Emit subtle trailing ember spark
        if (Math.random() < 0.24 && sparks.length < 40) {
          sparks.push({
            x: m.x + (Math.random() - 0.5) * 2,
            y: m.y + (Math.random() - 0.5) * 2,
            vx: -m.vx * 0.14 + (Math.random() - 0.5) * 0.45,
            vy: -m.vy * 0.14 + (Math.random() - 0.5) * 0.45,
            size: 0.7 + Math.random() * 0.9,
            life: 0,
            maxLife: 18 + Math.floor(Math.random() * 14),
          });
        }

        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speedMag) * m.length;
        const tailY = m.y - (m.vy / speedMag) * m.length;

        const coreRgb =
          m.tint === 'accent'
            ? accentRgb
            : m.tint === 'amber'
            ? '251, 191, 36'
            : '228, 228, 236';

        // Luminous atmospheric tail
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(${coreRgb}, ${(m.alpha * 0.95).toFixed(3)})`);
        grad.addColorStop(0.28, `rgba(${coreRgb}, ${(m.alpha * 0.35).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${coreRgb}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.1, m.radius * 0.85);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Soft outer glow around asteroid head
        ctx.fillStyle = `rgba(${coreRgb}, ${(m.alpha * 0.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Tumbling jagged rocky asteroid body
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.life * 0.05);
        ctx.fillStyle = `rgba(244, 244, 246, ${(m.alpha * 0.92).toFixed(3)})`;
        ctx.beginPath();
        m.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.dx, pt.dy);
          else ctx.lineTo(pt.dx, pt.dy);
        });
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        if (
          m.life >= m.maxLife ||
          m.x < -160 ||
          m.y > height + 160
        ) {
          meteors.splice(i, 1);
        }
      }

      // Update & render trailing ember sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        const a = Math.max(0, (1 - s.life / s.maxLife) * 0.35);
        ctx.fillStyle = `rgba(244, 244, 246, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();

        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 opacity-50 pointer-events-none select-none"
    />
  );
};
