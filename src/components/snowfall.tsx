"use client";

import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
  tint: number; // 0 = neutral snow, 1 = subtle cool accent tint
}

function createFlake(width: number, height: number, randomY: boolean): Snowflake {
  // Depth factor: 0 = distant tiny slow flake, 1 = closer slightly larger flake
  const depth = Math.random();
  const radius = 0.9 + depth * 1.9;
  const speedY = 14 + depth * 28;
  const driftX = 3 + depth * 7;
  const swayAmp = 8 + depth * 18;
  const swaySpeed = 0.45 + Math.random() * 0.75;
  const opacity = 0.16 + depth * 0.44;

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -radius * 2 - Math.random() * 24,
    radius,
    speedY,
    driftX,
    swayAmp,
    swaySpeed,
    phase: Math.random() * Math.PI * 2,
    opacity,
    tint: Math.random() > 0.72 ? 1 : 0,
  };
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let isDark = document.documentElement.classList.contains("dark");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const targetCount = () => {
      const area = width * height;
      return Math.max(34, Math.min(78, Math.round(area / 22000)));
    };

    let flakes: Snowflake[] = [];

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = targetCount();
      if (flakes.length === 0) {
        flakes = Array.from({ length: desired }, () =>
          createFlake(width, height, true)
        );
      } else if (flakes.length < desired) {
        for (let i = flakes.length; i < desired; i++) {
          flakes.push(createFlake(width, height, true));
        }
      } else if (flakes.length > desired) {
        flakes.length = desired;
      }
    };

    const drawFrame = (elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        const swayOffset =
          Math.sin(elapsedSec * flake.swaySpeed + flake.phase) * flake.swayAmp;
        const drawX = ((flake.x + swayOffset) % (width + 20) + (width + 20)) % (width + 20) - 10;

        const alpha = isDark ? flake.opacity : flake.opacity * 0.65;
        if (isDark) {
          ctx.fillStyle =
            flake.tint === 1
              ? `rgba(199, 210, 254, ${alpha.toFixed(3)})`
              : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle =
            flake.tint === 1
              ? `rgba(99, 102, 241, ${alpha.toFixed(3)})`
              : `rgba(100, 116, 139, ${alpha.toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(drawX, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;

    const tick = (now: number) => {
      // Cap delta time so returning from a background tab doesn't cause a sudden jump.
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsedSec += dt;

      for (const flake of flakes) {
        flake.y += flake.speedY * dt;
        flake.x += flake.driftX * dt;

        if (flake.y - flake.radius > height + 8) {
          flake.y = -flake.radius * 2 - Math.random() * 16;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 16) {
          flake.x = -12;
        }
      }

      drawFrame(elapsedSec);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        drawFrame(0);
        return;
      }
      if (document.visibilityState === "hidden") return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        window.cancelAnimationFrame(rafId);
      } else {
        start();
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      start();
    };

    const onResize = () => {
      syncCanvasSize();
      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        if (reducedMotion) {
          drawFrame(0);
        }
      }
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    syncCanvasSize();
    start();

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
