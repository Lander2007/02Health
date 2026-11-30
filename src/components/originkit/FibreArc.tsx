"use client";

import React, { useEffect, useRef } from "react";

interface FibreArcProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
  background?: string;
  baseColor?: string;
  accentColor?: string;
  highlight?: string;
  bundle?: {
    curve?: number;
    spread?: number;
    thickness?: number;
    comb?: number;
  };
  className?: string;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.039, 0.094, 0.125];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function clampN(x: number, a: number, b: number) {
  return x < a ? a : x > b ? b : x;
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform vec3 uBg, uBase, uAccent, uHigh;
uniform float uCurve, uSpread, uThin, uComb, uReach;

float sat(float x){ return clamp(x, 0.0, 1.0); }
float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 34.56);
  return fract(p.x * p.y);
}

void main() {
  float ar = uRes.x / max(uRes.y, 1.0);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * vec2(ar, 1.0);
  vec2 apex = vec2(0.34, 0.18);
  vec2 pm = p - ((uMouse - 0.5) * vec2(ar, 1.0));
  float pmLen2 = dot(pm, pm);
  vec2 ps = p - pm * inversesqrt(pmLen2 + 1e-5) * (uComb * 0.10 * sat(uHover) * exp(-pmLen2 / max(uReach * uReach, 1e-4)));

  float core = 0.0, halo = 0.0;
  for (int i = 0; i < 18; i++) {
    float fi = float(i);
    float f = fi / 17.0;
    float jit = hash21(vec2(fi, 1.7));
    float k = uCurve * (0.55 + 1.30 * f + 0.10 * jit);
    float ax = apex.x + (f - 0.5) * uSpread * 0.18;
    float ay = apex.y + (f - 0.5) * uSpread * 0.14 + 0.012 * sin(uTime * 0.5 + fi);
    float dx = ps.x - ax;
    float yc = ay - k * dx * dx;
    float sl = -2.0 * k * dx;
    float dd = abs(ps.y - yc) * inversesqrt(1.0 + sl * sl);
    float w = uThin * (0.0022 + 0.0038 * jit);
    float c = w / (w + dd);
    float wHalo = w * 11.0;
    float h = wHalo / (wHalo + dd);
    core += c * c * c;
    halo += h * h * 0.105;
  }
  float env = mix(0.24, 1.0, sat((ps.x + 0.52) / 0.95));
  core *= env;
  halo *= env;
  vec3 col = uBg;
  col += uBase * halo * 1.55;
  col += mix(uAccent, uHigh, sat(core * 0.68)) * core * 1.32;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function FibreArc({
  sectionRef,
  background = "#0A1820",
  baseColor = "#173B4D",
  accentColor = "#42BFA5",
  highlight = "#E8F6F3",
  bundle = { curve: 20, spread: 100, thickness: 100, comb: 170 },
  className = "",
}: FibreArcProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observeTarget = sectionRef?.current ?? canvas;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const U: Record<string, WebGLUniformLocation | null> = {};
    [
      "uRes",
      "uTime",
      "uMouse",
      "uHover",
      "uBg",
      "uBase",
      "uAccent",
      "uHigh",
      "uCurve",
      "uSpread",
      "uThin",
      "uComb",
      "uReach",
    ].forEach((n) => {
      U[n] = gl.getUniformLocation(prog, n);
    });

    const bgRgb = hexToRgbNorm(background);
    const baseRgb = hexToRgbNorm(baseColor);
    const accentRgb = hexToRgbNorm(accentColor);
    const highRgb = hexToRgbNorm(highlight);

    const curveVal = clampN((bundle.curve ?? 20) / 48, 0.15, 1.4);
    const spreadVal = clampN((bundle.spread ?? 100) / 100, 0.2, 2.0);
    const thinVal = clampN((bundle.thickness ?? 100) / 100, 0.4, 2.0);
    const combVal = clampN((bundle.comb ?? 170) / 100, 0.3, 3.0);

    // Upload constant uniforms once instead of every frame
    gl.uniform3f(U.uBg, bgRgb[0], bgRgb[1], bgRgb[2]);
    gl.uniform3f(U.uBase, baseRgb[0], baseRgb[1], baseRgb[2]);
    gl.uniform3f(U.uAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
    gl.uniform3f(U.uHigh, highRgb[0], highRgb[1], highRgb[2]);
    gl.uniform1f(U.uCurve, curveVal);
    gl.uniform1f(U.uSpread, spreadVal);
    gl.uniform1f(U.uThin, thinVal);
    gl.uniform1f(U.uComb, combVal);
    gl.uniform1f(U.uReach, 0.24);

    // Cap internal buffer (~420,000 px max) via ResizeObserver (no per-frame layout reads)
    const syncSize = () => {
      const cssW = Math.max(1, canvas.clientWidth || window.innerWidth);
      const cssH = Math.max(1, canvas.clientHeight || window.innerHeight);
      const scale = Math.min(0.75, Math.sqrt(420000 / Math.max(1, cssW * cssH)));
      const bw = Math.max(1, Math.round(cssW * scale));
      const bh = Math.max(1, Math.round(cssH * scale));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
        gl.viewport(0, 0, bw, bh);
        gl.uniform2f(U.uRes, bw, bh);
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, onTarget: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      if (inside) {
        ptr.tx = clampN((e.clientX - r.left) / r.width, 0, 1);
        ptr.ty = clampN((e.clientY - r.top) / r.height, 0, 1);
        ptr.onTarget = 1;
      } else {
        ptr.onTarget = 0;
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let visible = false;
    let disposed = false;
    let raf = 0;
    let last = 0;
    let clock = 0;
    const motionScale = prefersReducedMotion ? 0.45 : 1;

    const render = (now: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;

      clock = (clock + dt * 1.1 * motionScale) % 3600;
      const k = 1 - Math.exp(-6 * dt);
      ptr.on += (ptr.onTarget - ptr.on) * k;
      ptr.x += ((ptr.onTarget > 0 ? ptr.tx : 0.5) - ptr.x) * k;
      ptr.y += ((ptr.onTarget > 0 ? ptr.ty : 0.5) - ptr.y) * k;

      gl.useProgram(prog);
      gl.uniform1f(U.uTime, clock);
      gl.uniform2f(U.uMouse, ptr.x, 1 - ptr.y);
      gl.uniform1f(U.uHover, Math.min(1, ptr.on) * 2.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      raf = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!disposed && !raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(render);
      }
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible) startLoop();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(observeTarget);

    const onVisibilityChange = () => {
      if (!document.hidden && visible) startLoop();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [accentColor, background, baseColor, bundle.comb, bundle.curve, bundle.spread, bundle.thickness, highlight, sectionRef]);

  return (
    <div
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{ overflow: "clip" }}
    >
      <div className="sticky top-0 w-full h-screen">
        <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A1820]/76 via-[#0A1820]/38 to-[#0A1820]/88" />
      </div>
    </div>
  );
}
