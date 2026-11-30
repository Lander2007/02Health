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
uniform float u_hover;
uniform float u_scroll;

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);

  // Convert DOM top-left mouse coords to WebGL bottom-left UVs
  vec2 mouseUv = vec2(u_mouse.x, 1.0 - u_mouse.y);
  vec2 toMouse = (uv - mouseUv) * vec2(aspect, 1.0);
  float mouseDist = length(toMouse);

  // Smooth, jump-free pull field around the cursor
  float pullField = exp(-mouseDist * mouseDist * 4.2) * u_hover;

  // Crisp architectural diagonal fluted-glass ribs
  float ribCoord = (uv.x * aspect * 0.85 + uv.y * 0.55) * 40.0;
  float rib = fract(ribCoord);
  float ribId = floor(ribCoord);

  // When pulled by the mouse, individual fluted glass strips separate & slide apart
  float ribSlide = sin(ribId * 1.85 + u_time * 0.5) * pullField * 0.085;
  float fluteAmp = 0.044 + pullField * 0.095;
  float fluteOffset = (rib - 0.5) * fluteAmp;

  // Ring center gently follows cursor + stretches elastically toward the mouse
  vec2 center = vec2(
    0.50 + (mouseUv.x - 0.5) * 0.16,
    0.50 + (mouseUv.y - 0.5) * 0.14
  );
  vec2 p = (uv - center) * vec2(aspect, 1.0);

  // Elastic pull & strip separation toward cursor (smooth, zero discontinuity)
  p -= toMouse * pullField * 0.28;
  p += vec2(0.55, -0.85) * ribSlide;

  // Fan out RGB / teal / mint optical layers as you pull them apart
  float split = pullField * 0.95;
  vec2 pR = p + vec2(fluteOffset * (1.22 + split), fluteOffset * (0.36 + split * 0.45));
  vec2 pG = p + vec2(fluteOffset * 1.00, fluteOffset * 0.30);
  vec2 pB = p + vec2(fluteOffset * (0.78 - split), fluteOffset * (0.24 - split * 0.45));

  // Steady organic breathing ring
  float breath = 0.32 + sin(u_time * 1.05) * 0.022 + u_scroll * 0.30;
  float th = 0.068 + pullField * 0.018;

  float rR = exp(-pow(abs(length(pR) - breath) / th, 1.8));
  float rG = exp(-pow(abs(length(pG) - breath) / th, 1.8));
  float rB = exp(-pow(abs(length(pB) - breath) / th, 1.8));

  // Luminous petrol-teal ground
  vec3 deepGround = vec3(0.078, 0.231, 0.302);   // #143B4D
  vec3 midGround  = vec3(0.102, 0.286, 0.373);   // #1A495F
  vec3 topGround  = vec3(0.129, 0.349, 0.447);   // #215972
  vec3 col = mix(deepGround, midGround, smoothstep(0.0, 0.55, uv.y));
  col = mix(col, topGround, smoothstep(0.45, 1.0, uv.y));

  // Luminous mint-teal & brand green ring glow
  vec3 brandGreen = vec3(0.259, 0.749, 0.271);   // #42BF45
  vec3 tealAccent = vec3(0.259, 0.749, 0.647);   // #42BFA5
  vec3 mintLight  = vec3(0.910, 0.965, 0.953);   // #E8F6F3

  vec3 pulseTint = mix(tealAccent, brandGreen, 0.28 + 0.18 * sin(u_time * 0.6));
  col += vec3(rR * 0.48, rG * 0.95, rB * 0.86) * pulseTint * 1.35;
  col += vec3(pow(rR, 2.6) * 0.36, pow(rG, 2.6) * 0.46, pow(rB, 2.6) * 0.40) * mintLight;

  // Soft cursor illumination across the parted flutes
  float cursorGlow = exp(-pow(mouseDist / 0.38, 1.6)) * u_hover * 0.22;
  col += cursorGlow * mix(tealAccent, mintLight, 0.25);

  // Crisp architectural glass rib highlight
  float sheen = smoothstep(0.0, 0.16, rib) * (1.0 - smoothstep(0.16, 0.58, rib));
  col += sheen * (rG * 0.25 + pullField * 0.065 + 0.032);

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
    const uHover = gl.getUniformLocation(prog, "u_hover");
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

    let targetMx = 0.5;
    let targetMy = 0.5;
    let mx = 0.5;
    let my = 0.5;
    let targetHover = 0;
    let hover = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMx = e.clientX / Math.max(window.innerWidth, 1);
      targetMy = e.clientY / Math.max(window.innerHeight, 1);
      targetHover = 1;
    };

    const onPointerLeave = () => {
      targetHover = 0;
      targetMx = 0.5;
      targetMy = 0.5;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    let disposed = false;
    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      if (disposed) return;
      if (visible && !document.hidden) {
        const motionScale = prefersReducedMotion ? 0.5 : 1;
        mx += (targetMx - mx) * 0.075;
        my += (targetMy - my) * 0.075;
        hover += (targetHover - hover) * 0.06;

        gl.useProgram(prog);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) * 0.001 * motionScale);
        gl.uniform2f(uMouse, mx, my);
        gl.uniform1f(uHover, hover);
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
