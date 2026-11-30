"use client";

import React, { useEffect, useRef, useState } from "react";

type CanvasMode = "ascii" | "wave";

const GLYPHS = ["·", ":", "-", "+", "*", "O", "2", "%", "°", "~"];

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  glyph: string;
  phase: number;
}

export function AtmosphericDualCanvas() {
  const [mode, setMode] = useState<CanvasMode>("ascii");
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<CanvasMode>("ascii");
  modeRef.current = mode;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Precompute Fibonacci 3D sphere points for the ASCII Atmospheric Field
    const spherePoints: SpherePoint[] = [];
    const totalSpherePts = 320;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalSpherePts; i++) {
      const y = 1 - (i / (totalSpherePts - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      spherePoints.push({
        x: Math.cos(theta) * rAtY,
        y,
        z: Math.sin(theta) * rAtY,
        glyph: GLYPHS[i % GLYPHS.length],
        phase: i * 0.37,
      });
    }

    const pointer = { x: 0.5, y: 0.5, active: 0, ripple: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointer.x = (e.clientX - r.left) / r.width;
      pointer.y = (e.clientY - r.top) / r.height;
      pointer.active = 1;
      pointer.ripple = Math.min(1, pointer.ripple + 0.14);
    };
    const onPointerLeave = () => {
      pointer.active = 0;
    };

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);

    let width = 600;
    let height = 340;
    let dpr = 1;

    const syncSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(200, container.clientWidth);
      height = Math.max(220, container.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    let disposed = false;
    let rafId = 0;
    const start = performance.now();

    const drawAsciiSphere = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const radius = Math.min(width, height) * 0.36;
      const rotY = t * 0.38 + (pointer.x - 0.5) * 1.15 * pointer.active;
      const rotX = Math.sin(t * 0.25) * 0.25 + (pointer.y - 0.5) * 0.7 * pointer.active;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const projected: Array<{
        sx: number;
        sy: number;
        z: number;
        glyph: string;
        pulse: number;
      }> = [];

      for (let i = 0; i < spherePoints.length; i++) {
        const pt = spherePoints[i];
        const rippleScale =
          1 +
          0.07 * Math.sin(t * 2.2 + pt.phase) +
          pointer.ripple * 0.08 * Math.sin(pt.y * 8 - t * 5);

        const px = pt.x * rippleScale;
        const py = pt.y * rippleScale;
        const pz = pt.z * rippleScale;

        // Rotate Y then X
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        const perspective = 2.6 / (2.6 - z2);
        const sx = cx + x1 * radius * perspective;
        const sy = cy + y2 * radius * perspective;
        projected.push({
          sx,
          sy,
          z: z2,
          glyph: pt.glyph,
          pulse: 0.5 + 0.5 * Math.sin(t * 1.6 + pt.phase),
        });
      }

      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const depth = (p.z + 1.1) / 2.2;
        const fontSize = Math.round(9 + depth * 6);
        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;

        if (p.pulse > 0.78 && depth > 0.55) {
          ctx.fillStyle = `rgba(66, 191, 69, ${(0.45 + depth * 0.5).toFixed(2)})`;
        } else if (depth > 0.72) {
          ctx.fillStyle = `rgba(232, 246, 243, ${(0.42 + depth * 0.52).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(23, 59, 77, ${(0.45 + depth * 0.5).toFixed(2)})`;
        }

        ctx.fillText(p.glyph, p.sx, p.sy);
      }
    };

    const drawParticleWave = (t: number) => {
      const cols = 38;
      const rows = 14;
      const cx = width * 0.5;
      const cy = height * 0.56;
      const pxNorm = (pointer.x - 0.5) * 2;
      const pyNorm = (pointer.y - 0.5) * 2;

      for (let r = 0; r < rows; r++) {
        const rz = r / (rows - 1);
        const depthScale = 0.58 + rz * 0.52;
        for (let c = 0; c < cols; c++) {
          const nx = (c / (cols - 1)) * 2 - 1;
          const wave1 = Math.sin(nx * 3.4 - t * 1.85 + rz * 2.2);
          const wave2 = Math.cos(nx * 5.2 + t * 1.1 - rz * 3.0) * 0.45;
          const pointerDist = Math.hypot(nx - pxNorm, rz * 2 - 1 - pyNorm);
          const pointerLift =
            pointer.active * Math.exp(-pointerDist * pointerDist * 3.5) * 26;

          const sx = cx + nx * (width * 0.43) * depthScale;
          const sy =
            cy +
            (rz - 0.5) * (height * 0.48) +
            (wave1 + wave2) * 20 * depthScale -
            pointerLift;

          const packetPulse = Math.sin(nx * 2.4 - t * 3.0 + r * 0.4);
          const size = 1.4 + rz * 1.8 + (packetPulse > 0.85 ? 1.1 : 0);

          if (packetPulse > 0.84) {
            ctx.fillStyle = `rgba(66, 191, 69, ${(0.55 + rz * 0.42).toFixed(2)})`;
          } else if (rz > 0.65) {
            ctx.fillStyle = `rgba(232, 246, 243, ${(0.25 + rz * 0.45).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(23, 59, 77, ${(0.45 + rz * 0.45).toFixed(2)})`;
          }

          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const draw = (now: number) => {
      if (disposed) return;
      if (visible && !document.hidden) {
        const t = (now - start) * 0.001 * (prefersReducedMotion ? 0.45 : 1);
        pointer.ripple *= 0.94;

        ctx.clearRect(0, 0, width, height);

        // Clean technical crosshairs in deep chamber
        ctx.strokeStyle = "rgba(232, 246, 243, 0.06)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, height * 0.5);
        ctx.lineTo(width, height * 0.5);
        ctx.moveTo(width * 0.5, 0);
        ctx.lineTo(width * 0.5, height);
        ctx.stroke();

        if (modeRef.current === "ascii") {
          drawAsciiSphere(t);
        } else {
          drawParticleWave(t);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [mode]);

  return (
    <div className="border hairline-light bg-[#071217]">
      {/* Clean Underlined Editorial Mode Switcher (ZERO Pills) */}
      <div className="px-5 sm:px-7 py-4 border-b hairline-light flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-7" role="tablist" aria-label="Atmospheric Visualization Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "ascii"}
            onClick={() => setMode("ascii")}
            data-cursor="INTERACT"
            className={`pb-1.5 border-b-2 font-display font-semibold text-xs sm:text-sm transition-colors ${
              mode === "ascii"
                ? "border-[#42BF45] text-[#F6F7F9]"
                : "border-transparent text-[#E8F6F3]/50 hover:text-[#E8F6F3]"
            }`}
          >
            3D ASCII Atmospheric Field
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "wave"}
            onClick={() => setMode("wave")}
            data-cursor="INTERACT"
            className={`pb-1.5 border-b-2 font-display font-semibold text-xs sm:text-sm transition-colors ${
              mode === "wave"
                ? "border-[#42BF45] text-[#F6F7F9]"
                : "border-transparent text-[#E8F6F3]/50 hover:text-[#E8F6F3]"
            }`}
          >
            Particle Data-Flow Wave
          </button>
        </div>
        <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#E8F6F3]/50">
          {mode === "ascii"
            ? "Ambient Temperature, Humidity & Gas Indicator Field"
            : "ESP32 Sensor-to-JSON Packet Stream Simulation"}
        </span>
      </div>

      {/* Interactive High-DPI Stage */}
      <div
        ref={containerRef}
        data-cursor="INTERACT"
        className="relative w-full h-[270px] sm:h-[320px] lg:h-[360px]"
      >
        <canvas
          ref={canvasRef}
          aria-label={
            mode === "ascii"
              ? "Interactive 3D ASCII Atmospheric Field"
              : "Interactive Particle Data-Flow Wave"
          }
          className="w-full h-full block"
        />
      </div>
    </div>
  );
}
