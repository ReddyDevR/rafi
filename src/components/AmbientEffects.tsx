"use client";

import React, { useEffect, useRef, useState } from "react";

interface AmbientEffectsProps {
  intensity?: "high" | "subtle";
  showHearts?: boolean;
  showPetals?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  type: "gold" | "petal" | "heart";
  rotation: number;
  vr: number;
  swayPhase: number;
}

export default function AmbientEffects({
  intensity = "subtle",
  showHearts = true,
  showPetals = true,
}: AmbientEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const count = intensity === "high" ? 68 : 34;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      let type: Particle["type"] = "gold";
      if (showPetals && i % 5 === 0) type = "petal";
      else if (showHearts && i % 9 === 0) type = "heart";

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy:
          type === "petal"
            ? 0.45 + Math.random() * 0.65
            : -(0.18 + Math.random() * 0.4),
        size:
          type === "petal"
            ? 5 + Math.random() * 5
            : type === "heart"
            ? 6 + Math.random() * 5
            : 1.2 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.55,
        type,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.02,
        swayPhase: Math.random() * Math.PI * 2,
      };
    });

    const drawHeart = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      alpha: number
    ) => {
      c.save();
      c.translate(x, y);
      c.scale(size / 12, size / 12);
      c.beginPath();
      c.moveTo(0, 3);
      c.bezierCurveTo(-6, -3, -10, 4, 0, 11);
      c.bezierCurveTo(10, 4, 6, -3, 0, 3);
      c.fillStyle = `rgba(232, 180, 184, ${alpha * 0.65})`;
      c.fill();
      c.restore();
    };

    const drawPetal = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      rot: number,
      alpha: number
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      c.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2);
      const grad = c.createLinearGradient(-size, 0, size, 0);
      grad.addColorStop(0, `rgba(244, 212, 216, ${alpha * 0.7})`);
      grad.addColorStop(1, `rgba(212, 175, 55, ${alpha * 0.4})`);
      c.fillStyle = grad;
      c.fill();
      c.restore();
    };

    let tick = 0;
    const render = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(tick + p.swayPhase) * 0.25;
        p.y += p.vy;
        p.rotation += p.vr;

        if (p.type === "petal" && p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.type !== "petal" && p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        if (p.type === "gold") {
          const glow = ctx.createRadialGradient(
            p.x,
            p.y,
            0,
            p.x,
            p.y,
            p.size * 3.5
          );
          glow.addColorStop(0, `rgba(243, 229, 171, ${p.alpha})`);
          glow.addColorStop(0.5, `rgba(212, 175, 55, ${p.alpha * 0.45})`);
          glow.addColorStop(1, "rgba(212, 175, 55, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === "petal") {
          drawPetal(ctx, p.x, p.y, p.size, p.rotation, p.alpha);
        } else {
          drawHeart(ctx, p.x, p.y, p.size, p.alpha);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [intensity, showHearts, showPetals]);

  return (
    <>
      {/* Mouse-following warm golden aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-500"
        style={{
          background: `radial-gradient(520px circle at ${mousePos.x}px ${mousePos.y}px, rgba(212, 175, 55, 0.08), transparent 65%)`,
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />
    </>
  );
}
