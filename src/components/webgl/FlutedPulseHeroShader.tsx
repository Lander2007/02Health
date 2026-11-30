"use client";

import React, { useEffect, useRef } from "react";

interface FlutedPulseHeroShaderProps {
  className?: string;
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_vel;
uniform float u_hover;
uniform vec2 u_clickPos;
uniform float u_clickAge;
uniform float u_scroll;

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);

  // Convert DOM top-left mouse coords to WebGL bottom-left UVs
  vec2 mouseUv = vec2(u_mouse.x, 1.0 - u_mouse.y);
  vec2 toMouse = (uv - mouseUv) * vec2(aspect, 1.0);
  float mouseDist = length(toMouse);

  // Smooth Gaussian lens around cursor (no abrupt edges or singularities)
  float lensInfluence = exp(-mouseDist * mouseDist * 6.5) * u_hover;
  float smoothEnergy = clamp(u_vel, 0.0, 1.0);

  // Smooth cylindrical fluted-glass profile (continuous sin curve prevents jagged stepping)
  float ribFreq = (uv.x * aspect * 0.85 + uv.y * 0.55) * 38.0;
  float ribAngle = (ribFreq - lensInfluence * 0.65 - smoothEnergy * lensInfluence * 0.45) * 6.2831853;
  float ribCurve = sin(ribAngle) * 0.5;
  float fluteOffset = ribCurve * (0.036 + lensInfluence * 0.012);

  // Silky parallax center following cursor
  vec2 center = vec2(
    0.50 + (mouseUv.x - 0.5) * 0.13,
    0.50 + (mouseUv.y - 0.5) * 0.11
  );
  vec2 p = (uv - center) * vec2(aspect, 1.0);

  // Continuous, singularity-free magnetic lens pull toward cursor
  p -= toMouse * lensInfluence * (0.09 + smoothEnergy * 0.04);

  // Subtle chromatic dispersion across the glass flutes
  float disp = 1.0 + smoothEnergy * 0.22;
  vec2 pR = p + vec2(fluteOffset * 1.16 * disp, fluteOffset * 0.34 * disp);
  vec2 pG = p + vec2(fluteOffset * 1.00, fluteOffset * 0.30);
  vec2 pB = p + vec2(fluteOffset * 0.84 / disp, fluteOffset * 0.26 / disp);

  // Organic breathing radius (gentle, never snaps)
  float breath = 0.31 + sin(u_time * 1.05) * 0.024 + u_scroll * 0.30 + smoothEnergy * 0.014;
  float th = 0.066 + lensInfluence * 0.012;

  float rR = exp(-pow(abs(length(pR) - breath) / th, 1.85));
  float rG = exp(-pow(abs(length(pG) - breath) / th, 1.85));
  float rB = exp(-pow(abs(length(pB) - breath) / th, 1.85));

  // Soft outer harmonic aura
  float outerBreath = breath + 0.155 + sin(u_time * 0.72) * 0.014;
  float outerRing = exp(-pow(abs(length(pG) - outerBreath) / 0.055, 2.0)) * (0.22 + smoothEnergy * 0.22);

  // Smoothly blooming click ripple (fades in gently so it never pops)
  vec2 clickUv = vec2(u_clickPos.x, 1.0 - u_clickPos.y);
  float clickDist = length((uv - clickUv) * vec2(aspect, 1.0));
  float waveRadius = u_clickAge * 0.72;
  float clickFadeIn = smoothstep(0.0, 0.14, u_clickAge);
  float clickFadeOut = exp(-u_clickAge * 1.7);
  float clickWave = exp(-pow(abs(clickDist - waveRadius) / 0.052, 2.0)) * clickFadeIn * clickFadeOut * 0.55;

  // Slightly brighter petrol-teal gradient: #113242 -> #173F53 -> #1F5168
  vec3 deepGround = vec3(0.067, 0.196, 0.259);
  vec3 midGround = vec3(0.090, 0.247, 0.325);
  vec3 topGround = vec3(0.122, 0.318, 0.408);
  vec3 col = mix(deepGround, midGround, smoothstep(0.0, 0.55, uv.y));
  col = mix(col, topGround, smoothstep(0.45, 1.0, uv.y));

  // Official O2Health luminous accents: #42BF45, #2F9E7E, #E8F6F3
  vec3 brandGreen = vec3(0.259, 0.749, 0.271);
  vec3 tealBridge = vec3(0.184, 0.620, 0.494);
  vec3 mintLight = vec3(0.910, 0.965, 0.953);

  vec3 pulseTint = mix(tealBridge, brandGreen, 0.48 + 0.30 * sin(u_time * 0.6));
  col += vec3(rR * 0.38, rG * 0.92, rB * 0.76) * pulseTint * 1.24;
  col += vec3(pow(rR, 2.8) * 0.32, pow(rG, 2.8) * 0.42, pow(rB, 2.8) * 0.30) * mintLight;
  col += outerRing * tealBridge * 0.68;
  col += clickWave * mix(tealBridge, mintLight, 0.42);

  // Soft bioluminescent cursor glow
  float cursorAura = exp(-pow(mouseDist / 0.36, 1.65)) * u_hover * (0.14 + smoothEnergy * 0.14);
  col += cursorAura * mix(tealBridge, brandGreen, 0.35);

  // Smooth specular highlight along the cylindrical glass flutes
  float sheen = pow(max(0.0, cos(ribAngle)), 3.0);
  col += sheen * (rG * 0.14 + lensInfluence * 0.055 + 0.018);

  gl_FragColor = vec4(col, 1.0);
}`;

export function FlutedPulseHeroShader({
  className = "",
}: FlutedPulseHeroShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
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
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uVel = gl.getUniformLocation(prog, "u_vel");
    const uHover = gl.getUniformLocation(prog, "u_hover");
    const uClickPos = gl.getUniformLocation(prog, "u_clickPos");
    const uClickAge = gl.getUniformLocation(prog, "u_clickAge");
    const uScroll = gl.getUniformLocation(prog, "u_scroll");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(canvas);

    let hasPointer = false;
    let targetMx = 0.5;
    let targetMy = 0.5;
    let mx = 0.5;
    let my = 0.5;
    let targetVel = 0;
    let vel = 0;
    let targetHover = 0;
    let hover = 0;
    let clickX = 0.5;
    let clickY = 0.5;
    let lastClickTime = -10000;

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);

      if (!hasPointer) {
        // First pointer entry: anchor smoothly without a velocity spike
        hasPointer = true;
        targetMx = nx;
        targetMy = ny;
        targetHover = 1;
        return;
      }

      const dx = nx - targetMx;
      const dy = ny - targetMy;
      const speed = Math.min(Math.hypot(dx, dy) * 14, 1.0);
      targetVel = Math.min(1.0, targetVel * 0.65 + speed * 0.55);
      targetMx = nx;
      targetMy = ny;
      targetHover = 1;
    };

    const onPointerLeave = () => {
      targetHover = 0;
      targetMx = 0.5;
      targetMy = 0.5;
    };

    const onPointerDown = (e: PointerEvent) => {
      clickX = e.clientX / Math.max(window.innerWidth, 1);
      clickY = e.clientY / Math.max(window.innerHeight, 1);
      lastClickTime = performance.now();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let disposed = false;
    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      if (disposed) return;
      if (visible && !document.hidden) {
        const motionScale = prefersReducedMotion ? 0.5 : 1;

        // Exponentially damped smoothing — zero sudden jumps
        mx += (targetMx - mx) * 0.065;
        my += (targetMy - my) * 0.065;
        hover += (targetHover - hover) * 0.06;
        vel += (targetVel - vel) * 0.08;
        targetVel *= 0.88;

        const clickAge =
          lastClickTime > 0 ? Math.min((now - lastClickTime) * 0.001, 5.0) : 0;

        gl.useProgram(prog);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) * 0.001 * motionScale);
        gl.uniform2f(uMouse, mx, my);
        gl.uniform1f(uVel, vel);
        gl.uniform1f(uHover, hover);
        gl.uniform2f(uClickPos, clickX, clickY);
        gl.uniform1f(uClickAge, clickAge);
        gl.uniform1f(
          uScroll,
          Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5)
        );
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
    />
  );
}
