'use client';

import React, { useEffect, useRef } from 'react';

export type ConfettiVariant = 'streak' | 'victory' | 'milestone';

interface ConfettiCanvasProps {
  /** Increment `triggerKey` to emit a new burst */
  triggerKey: number;
  variant?: ConfettiVariant;
  /** Scales particle volume (e.g., 1 for normal, 1.5 for 5+ streak / champion win) */
  intensity?: number;
}

type ParticleShape = 'rect' | 'ribbon' | 'circle' | 'star';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  width: number;
  height: number;
  color: string;
  shape: ParticleShape;
  rotation: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  gravity: number;
  drag: number;
  wobblePhase: number;
  wobbleSpeed: number;
  life: number;
  maxLife: number;
}

const PALETTES: Record<ConfettiVariant, string[]> = {
  victory: [
    '#FBBF24', // amber gold
    '#FDE68A', // champagne gold
    '#5B3CE6', // royal indigo
    '#8B5CF6', // violet
    '#10B981', // emerald
    '#38BDF8', // sky
    '#F43F5E', // rose
    '#FFFFFF', // bright highlight
  ],
  streak: [
    '#FBBF24',
    '#F59E0B',
    '#FB7185',
    '#F43F5E',
    '#FDE68A',
    '#34D399',
  ],
  milestone: [
    '#FBBF24',
    '#FDE68A',
    '#A78BFA',
    '#38BDF8',
    '#10B981',
    '#FFFFFF',
  ],
};

function drawStar(ctx: CanvasRenderingContext2D, outerR: number, innerR: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export default function ConfettiCanvas({
  triggerKey,
  variant = 'victory',
  intensity = 1,
}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const lastTriggerRef = useRef<number>(0);

  useEffect(() => {
    if (triggerKey <= 0 || triggerKey === lastTriggerRef.current) return;
    lastTriggerRef.current = triggerKey;

    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const scale = Math.max(0.5, Math.min(2, intensity));
    const palette = PALETTES[variant];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const spawnBurst = (
      originX: number,
      originY: number,
      count: number,
      angleCenterDeg: number,
      spreadDeg: number,
      speedMin: number,
      speedMax: number,
    ) => {
      const shapes: ParticleShape[] = ['rect', 'ribbon', 'circle', 'star'];
      const actualCount = reducedMotion ? Math.max(8, Math.round(count * 0.25)) : count;
      for (let i = 0; i < actualCount; i++) {
        const angleRad =
          ((angleCenterDeg + (Math.random() - 0.5) * spreadDeg) * Math.PI) / 180;
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        const shape =
          variant === 'milestone' && Math.random() < 0.4
            ? 'star'
            : shapes[Math.floor(Math.random() * shapes.length)];
        const size = 5 + Math.random() * 6;
        particlesRef.current.push({
          x: originX + (Math.random() - 0.5) * 18,
          y: originY + (Math.random() - 0.5) * 14,
          vx: Math.cos(angleRad) * speed,
          vy: Math.sin(angleRad) * speed,
          size,
          width: shape === 'ribbon' ? size * 0.65 : size * 1.15,
          height: shape === 'ribbon' ? size * 2.15 : size * 0.72,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.22,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.08 + Math.random() * 0.14,
          gravity: reducedMotion ? 0.08 : 0.22 + Math.random() * 0.11,
          drag: 0.986,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.05 + Math.random() * 0.06,
          life: 0,
          maxLife: reducedMotion ? 55 + Math.random() * 20 : 120 + Math.random() * 75,
        });
      }
    };

    const w = window.innerWidth;
    const h = window.innerHeight;
    const mobileFactor = w < 640 ? 0.78 : 1;

    if (variant === 'victory') {
      const c1 = Math.round(52 * scale * mobileFactor);
      spawnBurst(w * 0.14, h * 0.74, c1, -62, 52, 9.5, 17.5);
      spawnBurst(w * 0.86, h * 0.74, c1, -118, 52, 9.5, 17.5);

      const t1 = window.setTimeout(() => {
        const cw = window.innerWidth;
        const ch = window.innerHeight;
        spawnBurst(cw * 0.5, ch * 0.34, Math.round(44 * scale * mobileFactor), -90, 145, 5.5, 12.5);
      }, 220);

      const t2 = window.setTimeout(() => {
        const cw = window.innerWidth;
        const ch = window.innerHeight;
        spawnBurst(cw * 0.08, ch * 0.45, Math.round(30 * scale * mobileFactor), -35, 48, 8.5, 14.5);
        spawnBurst(cw * 0.92, ch * 0.45, Math.round(30 * scale * mobileFactor), -145, 48, 8.5, 14.5);
      }, 520);

      timersRef.current.push(t1, t2);
    } else if (variant === 'streak') {
      const c = Math.round(34 * scale * mobileFactor);
      spawnBurst(w * 0.12, h * 0.68, c, -58, 48, 8.5, 15);
      spawnBurst(w * 0.88, h * 0.68, c, -122, 48, 8.5, 15);
    } else {
      const c = Math.round(40 * scale * mobileFactor);
      spawnBurst(w * 0.5, h * 0.38, c, -90, 165, 4.8, 12);
    }

    const step = () => {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      ctx.clearRect(0, 0, cw, ch);

      const next: ConfettiParticle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife || p.y > ch + 40) continue;

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.wobblePhase += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobblePhase) * 0.7;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.tilt += p.tiltSpeed;

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.68 ? Math.max(0, 1 - (progress - 0.68) / 0.32) : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.22, Math.abs(Math.cos(p.tilt))));
        ctx.fillStyle = p.color;

        if (p.shape === 'rect' || p.shape === 'ribbon') {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(ctx, p.size * 0.7, p.size * 0.3);
        }
        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, cw, ch);
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
    };
  }, [triggerKey, variant, intensity]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
}
