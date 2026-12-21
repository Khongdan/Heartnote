"use client";

import { useEffect, useRef } from "react";
import type { CardEffects } from "@/lib/effects";

interface Props {
  effects: CardEffects;
  burstKey?: number;
}

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  alpha: number;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rot: number;
  rotSpeed: number;
  color: string;
}

interface Balloon {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  gravity: number;
  rect?: boolean;
  rot?: number;
  rotSpeed?: number;
}

export default function EffectsCanvas({ effects, burstKey = 0 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const spawnConfettiRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (effects.confetti && burstKey > 0) {
      spawnConfettiRef.current?.();
    }
  }, [burstKey, effects.confetti]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = vw;
      canvas.height = vh;
    };
    resize();
    window.addEventListener("resize", resize);

    const isMobile = vw < 640;
    const w = () => vw;
    const h = () => vh;

    const snow: SnowFlake[] = effects.snow
      ? Array.from({ length: isMobile ? 42 : 70 }, () => ({
          x: Math.random() * w(),
          y: Math.random() * h(),
          r: 1.5 + Math.random() * 3.5,
          speed: 0.6 + Math.random() * 1.4,
          drift: (Math.random() - 0.5) * 0.7,
          alpha: 0.35 + Math.random() * 0.65,
        }))
      : [];

    const petalColors = ["#facc15", "#fde047", "#fb7185", "#fda4af"];
    const petals: Petal[] = effects.petals
      ? Array.from({ length: 34 }, () => ({
          x: Math.random() * w(),
          y: Math.random() * h(),
          size: 6 + Math.random() * 7,
          speedY: 0.8 + Math.random() * 1.2,
          speedX: (Math.random() - 0.3) * 1.1,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.04,
          color: petalColors[Math.floor(Math.random() * petalColors.length)],
        }))
      : [];

    const balloonColors = ["#f43f5e", "#fbbf24", "#38bdf8", "#a855f7", "#34d399"];
    const balloons: Balloon[] = effects.balloons
      ? Array.from({ length: 14 }, () => ({
          x: Math.random() * w(),
          y: h() + Math.random() * h() * 0.6,
          r: 18 + Math.random() * 14,
          speed: 0.7 + Math.random() * 0.8,
          sway: Math.random() * Math.PI * 2,
          color: balloonColors[Math.floor(Math.random() * balloonColors.length)],
        }))
      : [];

    const spawnFirework = () => {
      const cx = w() * (0.15 + Math.random() * 0.7);
      const cy = h() * (0.12 + Math.random() * 0.38);
      const colors = ["#fde047", "#fb7185", "#f97316", "#38bdf8", "#a7f3d0", "#ffffff"];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = 34 + Math.floor(Math.random() * 18);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
        const speed = 1.6 + Math.random() * 3.8;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 2.2 + Math.random() * 2,
          gravity: 0.04,
        });
      }
    };

    const spawnConfettiBurst = () => {
      const colors = ["#f43f5e", "#fbbf24", "#38bdf8", "#a855f7", "#34d399", "#fb7185"];
      for (let i = 0; i < 65; i++) {
        particlesRef.current.push({
          x: w() * 0.5 + (Math.random() - 0.5) * 200,
          y: h() * 0.42,
          vx: (Math.random() - 0.5) * 9,
          vy: -4 - Math.random() * 7,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 5 + Math.random() * 6,
          gravity: 0.14,
          rect: true,
          rot: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.2,
        });
      }
    };

    spawnConfettiRef.current = spawnConfettiBurst;

    if (effects.confetti && burstKey > 0) {
      spawnConfettiBurst();
    }

    let fireworkTimer = 0;
    let rafId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, w(), h());

      // Snow
      for (const f of snow) {
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.y * 0.01) * 0.3;
        if (f.y > h() + 8) {
          f.y = -8;
          f.x = Math.random() * w();
        }
        if (f.x > w() + 8) f.x = -8;
        if (f.x < -8) f.x = w() + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
        ctx.fill();
      }

      // Petals (hoa mai / hoa đào)
      for (const p of petals) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.015) * 0.6;
        p.rot += p.rotSpeed;
        if (p.y > h() + 20) {
          p.y = -20;
          p.x = Math.random() * w();
        }
        if (p.x > w() + 20) p.x = -20;
        if (p.x < -20) p.x = w() + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Balloons
      for (const b of balloons) {
        b.y -= b.speed;
        b.sway += 0.018;
        const bx = b.x + Math.sin(b.sway) * 18;
        if (b.y < -b.r * 3) {
          b.y = h() + b.r * 2;
          b.x = Math.random() * w();
        }
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx, b.y + b.r * 1.15);
        ctx.lineTo(bx + Math.sin(b.sway * 1.5) * 6, b.y + b.r * 2.4);
        ctx.stroke();

        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(bx, b.y, b.r * 0.85, b.r * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath();
        ctx.ellipse(bx - b.r * 0.25, b.y - b.r * 0.35, b.r * 0.16, b.r * 0.28, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Periodic fireworks
      if (effects.fireworks) {
        fireworkTimer++;
        if (fireworkTimer > 90) {
          fireworkTimer = 0;
          spawnFirework();
        }
      }

      // Active particles (fireworks + confetti)
      const next: Particle[] = [];
      for (const pt of particlesRef.current) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += pt.gravity;
        pt.alpha -= pt.rect ? 0.008 : 0.015;
        if (pt.alpha <= 0.02 || pt.y > h() + 40) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fillStyle = pt.color;
        if (pt.rect) {
          pt.rot = (pt.rot ?? 0) + (pt.rotSpeed ?? 0);
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillRect(-pt.size / 2, -pt.size / 4, pt.size, pt.size * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        next.push(pt);
      }
      particlesRef.current = next;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effects.snow, effects.petals, effects.balloons, effects.fireworks, effects.confetti]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
