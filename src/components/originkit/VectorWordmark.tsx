"use client";

import React, { useEffect, useRef } from "react";

interface VectorWordmarkProps {
  text?: string;
  background?: string;
  textColor?: string;
  shade?: string;
  accent?: string;
  reach?: number;
  speed?: number;
  damping?: number;
  handles?: {
    size?: number;
    spread?: number;
    labels?: boolean;
  };
  className?: string;
}

function parseColorRgba(color: string): [number, number, number, number] {
  const c = color.trim();
  const rgbaMatch = c.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (rgbaMatch) {
    return [
      parseFloat(rgbaMatch[1]) / 255,
      parseFloat(rgbaMatch[2]) / 255,
      parseFloat(rgbaMatch[3]) / 255,
      rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
    ];
  }
  const clean = c.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.91, 0.965, 0.953, 1];
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
    1,
  ];
}

function clampN(x: number, a: number, b: number) {
  return x < a ? a : x > b ? b : x;
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `
precision highp float;
uniform sampler2D uMap;
uniform vec2 uRes;
uniform vec2 uAtlas;
uniform vec2 uPtr;
uniform float uReach;
uniform vec3 uText;
uniform vec3 uShade;
uniform vec4 uAccent;
uniform vec2 uV0, uV1, uV2;
uniform float uHalf;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec2 blurRG(vec2 uv, float e) {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float th = radians(fi / 6.0 * 360.0);
    vec2 off = vec2(cos(th), sin(th)) * (hash(vec2(fi, uv.x + uv.y)) + e);
    sum += texture2D(uMap, uv + off * e);
  }
  return (sum / 6.0).rg;
}

vec2 segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a, ap = p - a;
  float t = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
  return vec2(length(ap - ab * t), t);
}

float stroke(float d, float lw, float px) {
  return 1.0 - smoothstep(lw, lw + px, d);
}

float dashedLine(vec2 p, vec2 a, vec2 b, float lw, float px) {
  vec2 s = segment(p, a, b);
  float dash = step(0.5, fract(s.y * length(b - a) * 95.0));
  return stroke(s.x, lw, px) * dash;
}

float boxEdge(vec2 p, vec2 c, float h, float lw, float px) {
  vec2 q = abs(p - c) - vec2(h);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  return stroke(abs(d), lw, px);
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 E = (vUv * uRes - (uRes - uAtlas) * 0.5) / uAtlas;
  float inside = step(0.0, E.x) * step(E.x, 1.0) * step(0.0, E.y) * step(E.y, 1.0);
  vec2 safeUv = clamp(E, 0.0, 1.0);

  float b = clamp(1.0 - E.y * 3.2, 0.0, 1.0) * 0.008;
  vec2 soft = blurRG(safeUv, b);
  vec2 sharp = blurRG(safeUv, b * 0.1);

  float d = length((vUv - uPtr) / vec2(1.0, aspect));
  float k = 1.0 - pow(smoothstep(0.0, max(uReach, 1e-4), d), 3.0);

  float mask = mix(soft.r, sharp.g, k) * inside;
  vec3 fill = mix(uShade, uText, smoothstep(0.0, 1.0, E.y));

  vec2 P = vec2(vUv.x * aspect, vUv.y);
  float px = 1.0 / max(uRes.y, 1.0);
  float lw = px * 0.45;
  float lines = max(
    max(dashedLine(P, uV0, uV1, lw, px), dashedLine(P, uV1, uV2, lw, px)),
    dashedLine(P, uV2, uV0, lw, px)
  );
  float boxes = max(
    max(boxEdge(P, uV0, uHalf, lw, px), boxEdge(P, uV1, uHalf, lw, px)),
    boxEdge(P, uV2, uHalf, lw, px)
  );
  float A = max(lines, boxes) * uAccent.a * (1.0 - vUv.y * 0.42);

  vec4 card = vec4(fill * mask, mask);
  vec4 comp = vec4(uAccent.rgb * A, A) + card * (1.0 - A);
  gl_FragColor = comp * pow(clamp(E.y, 0.0, 1.0), 0.58);
}`;

export function VectorWordmark({
  text = "O2Health",
  background = "#0B1D26",
  textColor = "#E8F6F3",
  shade = "#173B4D",
  accent = "rgba(66, 191, 69, 0.55)",
  reach = 290,
  speed = 50,
  damping = 60,
  handles = { size: 96, spread: 27, labels: true },
  className = "",
}: VectorWordmarkProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const label0Ref = useRef<HTMLDivElement>(null);
  const label1Ref = useRef<HTMLDivElement>(null);
  const label2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const labels = [label0Ref.current, label1Ref.current, label2Ref.current];
    if (!host || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const attrs: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
    };
    const gl =
      (canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null);
    if (!gl) return;

    const isGL2 =
      typeof WebGL2RenderingContext !== "undefined" &&
      gl instanceof WebGL2RenderingContext;

    const compileSh = (type: number, src: string) => {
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

    const vs = compileSh(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileSh(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const U: Record<string, WebGLUniformLocation | null> = {};
    [
      "uMap",
      "uRes",
      "uAtlas",
      "uPtr",
      "uReach",
      "uText",
      "uShade",
      "uAccent",
      "uV0",
      "uV1",
      "uV2",
      "uHalf",
    ].forEach((n) => {
      U[n] = gl.getUniformLocation(prog, n);
    });

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let boxW = 1;
    let boxH = 1;
    let dpr = 1;
    let atlasW = 1;
    let atlasH = 1;
    let disposed = false;

    const textRgba = parseColorRgba(textColor);
    const shadeRgba = parseColorRgba(shade);
    const accentRgba = parseColorRgba(accent);
    const wordmark = text.toUpperCase();

    const buildAndUploadAtlas = () => {
      if (disposed) return;
      boxW = Math.max(1, host.offsetWidth);
      boxH = Math.max(1, host.offsetHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(boxW * dpr);
      canvas.height = Math.round(boxH * dpr);

      const probeCanvas = document.createElement("canvas");
      const probe = probeCanvas.getContext("2d");
      if (!probe) return;

      const drawPx = Math.min(boxW * 0.165, boxH * 0.62);
      let fpx = Math.max(24, drawPx * dpr);
      const fontStack =
        '"Poppins", "Inter", system-ui, sans-serif';
      probe.font = `800 ${fpx}px ${fontStack}`;
      let m = probe.measureText(wordmark);
      if (m.width > boxW * dpr * 0.88) {
        fpx *= (boxW * dpr * 0.88) / m.width;
        probe.font = `800 ${fpx}px ${fontStack}`;
        m = probe.measureText(wordmark);
      }

      const asc = m.actualBoundingBoxAscent || fpx * 0.78;
      const desc = m.actualBoundingBoxDescent || fpx * 0.16;
      const pad = fpx * 0.12;
      const cw = Math.ceil(m.width + pad * 2);
      const ch = Math.ceil(asc + desc + pad * 2);

      const ac = document.createElement("canvas");
      ac.width = cw;
      ac.height = ch;
      const ctx = ac.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, cw, ch);
      ctx.font = `800 ${fpx}px ${fontStack}`;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.globalCompositeOperation = "lighter";

      ctx.fillStyle = "#ff0000";
      ctx.fillText(wordmark, pad, pad + asc);

      const block = asc + desc;
      ctx.strokeStyle = "#00ff00";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(1.2, block * (4.2 / 440));
      ctx.setLineDash([0, Math.max(2.6, block * (12 / 440))]);
      ctx.strokeText(wordmark, pad, pad + asc);

      atlasW = cw / dpr;
      atlasH = ch / dpr;

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ac);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (isGL2) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(
          gl.TEXTURE_2D,
          gl.TEXTURE_MIN_FILTER,
          gl.LINEAR_MIPMAP_LINEAR
        );
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
    };

    buildAndUploadAtlas();
    const resizeObs = new ResizeObserver(buildAndUploadAtlas);
    resizeObs.observe(host);

    let fontCancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!fontCancelled && !disposed) buildAndUploadAtlas();
      });
    }

    const target = { x: 0.45, y: 0.5 };
    const eased = { x: 0.45, y: 0.5 };
    const cells = [
      { x: 0.2, y: 0.5 },
      { x: 0.5, y: 0.5 },
      { x: 0.8, y: 0.5 },
    ];
    const verts = [
      { x: 0.2, y: 0.5 },
      { x: 0.5, y: 0.5 },
      { x: 0.8, y: 0.5 },
    ];
    let hasPointer = false;
    let sweepClock = 0;
    let driftT = 0;
    let visible = true;
    let last = 0;
    let rafId = 0;

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(host);

    const snap = (x: number, y: number, cw: number, ch: number) => {
      const cx = Math.floor(x / cw);
      const cy = Math.floor(y / ch);
      const found: Array<{ x: number; y: number; d: number }> = [];
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const px = (cx + i + 0.5) * cw;
          const py = (cy + j + 0.5) * ch;
          found.push({ x: px, y: py, d: Math.hypot(px - x, py - y) });
        }
      }
      found.sort((a, b) => a.d - b.d);
      for (let i = 0; i < 3; i++) {
        cells[i].x = found[i + 1].x;
        cells[i].y = found[i + 1].y;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      hasPointer = true;
      const r = host.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    const onPointerLeave = () => {
      hasPointer = false;
    };

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);

    const fract = (x: number) => x - Math.floor(x);
    const speedFactor = clampN(speed / 50, 0.2, 2.5);
    const dampRate = clampN(damping / 5, 2, 24);
    const spreadFrac = clampN((handles.spread ?? 27) / 100, 0.12, 0.5);

    const frame = (now: number) => {
      if (disposed) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;

      if (visible && !document.hidden) {
        const aspect = boxW / Math.max(boxH, 1);
        const cw = spreadFrac * Math.min(aspect, 2.2);
        const ch = cw * 0.6;

        if (true) {
          const motionScale = prefersReducedMotion ? 0.45 : 1;
          if (!hasPointer) {
            target.x += dt * 0.34 * speedFactor * motionScale;
            target.y = 0.46;
            if (target.x > 1.35) {
              target.x = -0.35;
              eased.x = -0.35;
            }
            sweepClock += dt;
            if (sweepClock >= 0.22) {
              sweepClock = 0;
              snap(target.x * aspect, target.y, cw, ch);
            }
          } else {
            snap(target.x * aspect, target.y, cw, ch);
          }

          const damp = clampN(dampRate * dt, 0, 1);
          eased.x += (target.x - eased.x) * damp;
          eased.y += (target.y - eased.y) * damp;
          driftT += dt * motionScale;
        }

        const maxHandlePx = handles.size ?? 96;
        const handleSize = Math.min(maxHandlePx, boxH * 0.25);
        const half = handleSize / 2;

        for (let i = 0; i < 3; i++) {
          const c = cells[i];
          const sx = Math.round(c.x / cw - 0.5);
          const sy = Math.round(c.y / ch - 0.5);
          const h1 = fract(Math.sin(sx * 127.1 + sy * 311.7) * 43758.5453);
          const h2 = fract(Math.sin(sx * 269.5 + sy * 183.3) * 43758.5453);
          verts[i].x =
            c.x + 0.08 * cw * Math.sin(driftT * 1.3 + h1 * Math.PI * 2);
          verts[i].y =
            c.y + 0.04 * ch * Math.sin(driftT * 1.69 + h2 * Math.PI * 2);

          const el = labels[i];
          if (el) {
            if (handles.labels === false) {
              el.style.display = "none";
            } else {
              const bx = verts[i].x / aspect;
              const by = verts[i].y;
              el.style.display = "block";
              el.style.transform = `translate(${bx * boxW - half}px, ${
                (1 - by) * boxH - half - 14
              }px)`;
              el.textContent = `${Math.round(clampN(bx * 100, 0, 100))}, ${Math.round(
                clampN(by * 100, 0, 100)
              )}`;
            }
          }
        }

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(U.uMap, 0);
        gl.uniform2f(U.uRes, boxW, boxH);
        gl.uniform2f(U.uAtlas, atlasW, atlasH);
        gl.uniform2f(U.uPtr, eased.x, eased.y);
        gl.uniform1f(U.uReach, Math.min(reach, boxW * 0.25) / Math.max(boxW, 1));
        gl.uniform3f(U.uText, textRgba[0], textRgba[1], textRgba[2]);
        gl.uniform3f(U.uShade, shadeRgba[0], shadeRgba[1], shadeRgba[2]);
        gl.uniform4f(
          U.uAccent,
          accentRgba[0],
          accentRgba[1],
          accentRgba[2],
          accentRgba[3]
        );
        gl.uniform2f(U.uV0, verts[0].x, verts[0].y);
        gl.uniform2f(U.uV1, verts[1].x, verts[1].y);
        gl.uniform2f(U.uV2, verts[2].x, verts[2].y);
        gl.uniform1f(U.uHalf, half / Math.max(boxH, 1));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      fontCancelled = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObs.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteTexture(tex);
      gl.deleteBuffer(quad);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [accent, background, damping, handles.labels, handles.size, handles.spread, reach, shade, speed, text, textColor]);

  return (
    <div
      ref={hostRef}
      data-cursor="INSPECT"
      className={`relative w-full overflow-hidden ${className}`}
      style={{
        height: "clamp(220px, 34vw, 420px)",
        backgroundColor: background,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-label={text}
        className="absolute inset-0 w-full h-full block"
      />
      <div
        ref={label0Ref}
        aria-hidden="true"
        className="absolute left-0 top-0 pointer-events-none whitespace-nowrap font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#42BFA5]/70"
      />
      <div
        ref={label1Ref}
        aria-hidden="true"
        className="absolute left-0 top-0 pointer-events-none whitespace-nowrap font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#42BFA5]/70"
      />
      <div
        ref={label2Ref}
        aria-hidden="true"
        className="absolute left-0 top-0 pointer-events-none whitespace-nowrap font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#42BFA5]/70"
      />
    </div>
  );
}
