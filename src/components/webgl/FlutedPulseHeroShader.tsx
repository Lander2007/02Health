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
uniform float u_scroll;

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  float rib = fract((uv.x * aspect * 0.85 + uv.y * 0.55) * 40.0);
  float fluteOffset = (rib - 0.5) * 0.04;

  vec2 center = vec2(0.50 + (u_mouse.x - 0.5) * 0.06, 0.50 - (u_mouse.y - 0.5) * 0.05);
  vec2 p = uv - center;
  p.x *= aspect;

  vec2 pR = p + vec2(fluteOffset * 1.15, fluteOffset * 0.35);
  vec2 pG = p + vec2(fluteOffset * 1.00, fluteOffset * 0.30);
  vec2 pB = p + vec2(fluteOffset * 0.85, fluteOffset * 0.25);

  float breath = 0.31 + sin(u_time * 1.08) * 0.024 + u_scroll * 0.32;
  float th = 0.056;

  float rR = exp(-pow(abs(length(pR) - breath) / th, 1.85));
  float rG = exp(-pow(abs(length(pG) - breath) / th, 1.85));
  float rB = exp(-pow(abs(length(pB) - breath) / th, 1.85));

  // #09161D (--o2-deep) -> #173B4D (--o2-primary)
  vec3 deepGround = vec3(0.035, 0.086, 0.114);
  vec3 primaryGround = vec3(0.090, 0.231, 0.302);
  vec3 col = mix(deepGround, primaryGround, uv.y);

  // #42BF45 (--o2-secondary), #2F9E7E (--o2-teal-mid bridge), #E8F6F3 (--o2-light)
  vec3 brandGreen = vec3(0.259, 0.749, 0.271);
  vec3 tealBridge = vec3(0.184, 0.620, 0.494);
  vec3 mintLight = vec3(0.910, 0.965, 0.953);

  vec3 pulseTint = mix(tealBridge, brandGreen, 0.45 + 0.35 * sin(u_time * 0.6));
  col += vec3(rR * 0.34, rG * 0.88, rB * 0.72) * pulseTint * 1.25;
  col += vec3(pow(rR, 3.0) * 0.34, pow(rG, 3.0) * 0.42, pow(rB, 3.0) * 0.30) * mintLight;

  float sheen = smoothstep(0.0, 0.18, rib) * (1.0 - smoothstep(0.18, 0.55, rib));
  col += sheen * (rG * 0.16 + 0.014);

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

    const onPointerMove = (e: PointerEvent) => {
      targetMx = e.clientX / Math.max(window.innerWidth, 1);
      targetMy = e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let disposed = false;
    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      if (disposed) return;
      if (visible && !document.hidden) {
        const motionScale = prefersReducedMotion ? 0.5 : 1;
        mx += (targetMx - mx) * 0.05;
        my += (targetMy - my) * 0.05;
        gl.useProgram(prog);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) * 0.001 * motionScale);
        gl.uniform2f(uMouse, mx, my);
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
