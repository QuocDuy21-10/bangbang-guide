"use client";

import { useEffect, useRef } from "react";

const SHOW_MS = 6000;
const COLORS = ["#fbbf24", "#ff4d4d", "#22d3ee", "#a855f7", "#4ade80", "#ffffff"];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

/** Six seconds over the whole screen; clicks go through it. */
export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let sparks: Spark[] = [];
    let start = 0;
    let last = 0;
    let nextBurst = 0;
    let frame = requestAnimationFrame(function draw(now) {
      start ||= now;
      last ||= now;
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (now >= nextBurst && now - start < SHOW_MS - 1500) {
        nextBurst = now + 250;
        const x = canvas.width * (0.15 + Math.random() * 0.7);
        const y = canvas.height * (0.1 + Math.random() * 0.4);
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        for (let i = 0; i < 110; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 340;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            color,
          });
        }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of sparks) {
        s.vy += 160 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt / 1.4;
        ctx.globalAlpha = Math.max(s.life, 0);
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, 4, 4);
      }
      sparks = sparks.filter((s) => s.life > 0);
      if (now - start < SHOW_MS) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
