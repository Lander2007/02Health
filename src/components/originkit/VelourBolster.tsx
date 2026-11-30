"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLenisNavigation } from "@/components/motion/LenisProvider";

const VB_STEP = 1 / 120;
const VB_MARGIN = 0.78;
const VB_GRID_PITCH = 0.068;
const VB_RIM_H = 0.045;
const VB_RIM_W = 0.075;
const VB_DOME_H = 0.2;
const VB_DOME_W0 = 0.34;
const VB_DOME_W1 = 0.3;
const VB_HOVER_GROW = 0.065;
const VB_REST_PUFF = 0.35;
const VB_LIGHT_FALLOFF = 0.3;
const VB_SHOULDER = 0.3;
const VB_HOVER_HYST = 0.02;
const VB_SWELL_SIGMA = 0.45;
const VB_SWELL_XY = 0.34;
const VB_SWELL_Z = 0.3;
const VB_FAR_SHRINK = 0.03;
const VB_RIM_ZONE = 0.3;
const VB_PRESS_SIGMA = 0.3;
const VB_PRESS_Z = 0.36;
const VB_PRESS_SQUASH = 0.03;
const VB_MEM_W = 13;
const VB_INF_W = 12;
const VB_DWELL_SHARE = 0.22;
const VB_DWELL_TAU = 0.6;
const VB_WAKE_GAIN = 0.08;
const VB_WAKE_MAX = 0.4;
const VB_MEM_T = 3;
const VB_CRAWL_REST = 0.85;
const VB_CRAWL_ACTIVE = 1.1;
const VB_CRAWL_CYCLE = 1024;
const VB_RIPPLE_SPEED = 1.6;
const VB_RIPPLE_DAMP = 9;
const VB_RIPPLE_SIGMA = 0.12;
const VB_RIPPLE_GAIN = 1.4;
const VB_FOLD_DRIFT = 0.45;
const VB_CLOTH_W = 256;
const VB_CLOTH_H = 128;
const VB_CLOTH_TX = 3.2;
const VB_CLOTH_TY = 1.6;

function clampN(x: number, a: number, b: number) {
  return x < a ? a : x > b ? b : x;
}

function srgbToLin(c: number) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hexToLinearRGB(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    srgbToLin(parseInt(h.slice(0, 2), 16) / 255),
    srgbToLin(parseInt(h.slice(2, 4), 16) / 255),
    srgbToLin(parseInt(h.slice(4, 6), 16) / 255),
  ];
}

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let sharedClothData: Float32Array | null = null;
let sharedNoiseData: Uint8Array | null = null;

function getSharedCloth() {
  if (sharedClothData) return sharedClothData;
  const W = VB_CLOTH_W;
  const H = VB_CLOTH_H;
  const rnd = mulberry32(20261026);
  const gauss = () =>
    Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const nap = new Float32Array(W * H);
  const fold = new Float32Array(W * H);
  const fx = new Float32Array(W * H);
  const fy = new Float32Array(W * H);
  const cu = new Float32Array(W);
  const su = new Float32Array(W);
  const cv = new Float32Array(H);
  const sv = new Float32Array(H);

  const addModes = (
    count: number,
    fyMean: number,
    fySpread: number,
    fxSpread: number,
    target: Float32Array,
    grads: boolean
  ) => {
    for (let k = 0; k < count; k++) {
      const n = Math.max(
        1,
        Math.round(Math.abs(fyMean + fySpread * gauss()) * VB_CLOTH_TY)
      );
      const m = Math.round(fxSpread * gauss() * VB_CLOTH_TX);
      const ph = rnd() * Math.PI * 2;
      const a = 0.5 + rnd();
      for (let i = 0; i < W; i++) {
        const t = (2 * Math.PI * m * i) / W + ph;
        cu[i] = Math.cos(t);
        su[i] = Math.sin(t);
      }
      for (let j = 0; j < H; j++) {
        const t = (2 * Math.PI * n * j) / H;
        cv[j] = Math.cos(t);
        sv[j] = Math.sin(t);
      }
      const gx = (a * 2 * Math.PI * m) / VB_CLOTH_TX;
      const gy = (a * 2 * Math.PI * n) / VB_CLOTH_TY;
      for (let j = 0; j < H; j++) {
        const row = j * W;
        const c2 = cv[j];
        const s2 = sv[j];
        for (let i = 0; i < W; i++) {
          const c = cu[i] * c2 - su[i] * s2;
          target[row + i] += a * c;
          if (grads) {
            const s = su[i] * c2 + cu[i] * s2;
            fx[row + i] -= gx * s;
            fy[row + i] -= gy * s;
          }
        }
      }
    }
  };

  addModes(72, 3.0, 1.1, 0.8, nap, false);
  addModes(30, 3.6, 1.2, 0.25, fold, true);

  const invRms = (arr: Float32Array) => {
    let s = 0;
    for (let i = 0; i < arr.length; i++) s += arr[i] * arr[i];
    return 1 / Math.sqrt(s / arr.length || 1);
  };
  const kn = invRms(nap);
  const kf = invRms(fold);
  const out = new Float32Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    out[i * 4] = clampN(nap[i] * kn, -2.5, 2.5);
    out[i * 4 + 1] = fold[i] * kf;
    out[i * 4 + 2] = fx[i] * kf;
    out[i * 4 + 3] = fy[i] * kf;
  }
  sharedClothData = out;
  return out;
}

function getSharedNoise() {
  if (sharedNoiseData) return sharedNoiseData;
  const N = 256;
  const rnd = mulberry32(77);
  const w = new Float32Array(N * N);
  for (let i = 0; i < w.length; i++) w[i] = rnd();
  const out = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      const r = (w[k] + w[j * N + ((i + 1) % N)]) * 0.5;
      out[k * 4] = Math.round(clampN((r - 0.5) * 1.6 + 0.5, 0, 1) * 255);
      out[k * 4 + 1] = Math.floor(rnd() * 256);
      out[k * 4 + 2] = Math.floor(rnd() * 256);
      out[k * 4 + 3] = Math.floor(rnd() * 256);
    }
  }
  sharedNoiseData = out;
  return out;
}

const VB_VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const VB_FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uCanvas;
uniform vec2 uOrigin;
uniform float uUpp;
uniform float uUcss;
uniform vec2 uHalf;
uniform float uRad;
uniform vec4 uGrid;
uniform float uDeform;
uniform float uInflate;
uniform float uScale;
uniform float uPhase;
uniform float uActive;
uniform vec3 uFabric;
uniform vec3 uSheenCol;
uniform vec3 uInk;
uniform float uInkOn;
uniform vec3 uLight;
uniform vec4 uLook;
uniform vec4 uEdge;
uniform sampler2D uGridTex;
uniform sampler2D uGridGrad;
uniform sampler2D uCloth;
uniform sampler2D uNoise;
uniform sampler2D uLabel;
out vec4 outColor;

float sdRR(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec2 nRR(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  vec2 s = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  if (q.x > 0.0 && q.y > 0.0) return normalize(q) * s;
  return q.x > q.y ? vec2(s.x, 0.0) : vec2(0.0, s.y);
}

vec2 crawlOffset(float k) {
  k = mod(k, ${VB_CRAWL_CYCLE.toFixed(1)});
  return fract(vec2(sin(k * 12.9898), sin(k * 78.233)) * 43758.5453);
}

vec4 cubicW(float v) {
  vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
  vec4 s = n * n * n;
  float x = s.x;
  float y = s.y - 4.0 * s.x;
  float z = s.z - 4.0 * s.y + 6.0 * s.x;
  return vec4(x, y, z, 6.0 - x - y - z) * (1.0 / 6.0);
}

vec4 lattice(sampler2D tex, vec2 q) {
  vec2 size = vec2(textureSize(tex, 0));
  vec2 t = (q - uGrid.xy) / uGrid.zw * (size - 1.0);
  vec2 f = fract(t);
  t -= f;
  vec4 xc = cubicW(f.x);
  vec4 yc = cubicW(f.y);
  vec4 c = t.xxyy + vec2(-0.5, 1.5).xyxy + 0.5;
  vec4 s = vec4(xc.xz + xc.yw, yc.xz + yc.yw);
  vec4 o = (c + vec4(xc.yw, yc.yw) / s) / size.xxyy;
  vec4 s0 = texture(tex, o.xz);
  vec4 s1 = texture(tex, o.yz);
  vec4 s2 = texture(tex, o.xw);
  vec4 s3 = texture(tex, o.yw);
  float sx = s.x / (s.x + s.y);
  float sy = s.z / (s.z + s.w);
  return mix(mix(s3, s2, sx), mix(s1, s0, sx), sy);
}

float pillow(float e) {
  float t0 = clamp(e / ${VB_RIM_W.toFixed(4)}, 0.0, 1.0);
  float z = ${VB_RIM_H.toFixed(4)} * sqrt(1.0 - (1.0 - t0) * (1.0 - t0));
  float w1 = max(0.05, ${VB_DOME_W0.toFixed(4)} + ${VB_DOME_W1.toFixed(4)} * uInflate);
  float t1 = clamp(e / w1, 0.0, 1.0);
  float u = 1.0 - t1;
  z += ${VB_DOME_H.toFixed(4)} * uInflate * sqrt(1.0 - u * u * u);
  return z;
}

vec3 toSrgb(vec3 c) {
  c = max(c, 0.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 velour(vec3 N, vec3 albedo, float nap, float grain, float illum) {
  float NoL = dot(N, uLight);
  float NoV = clamp(N.z, 0.0, 1.0);
  float diff = clamp((NoL + 0.4) / 1.4, 0.0, 1.0);
  vec3 col = albedo * (0.12 + 1.137 * diff * diff) * illum;
  float napL = nap > 0.0 ? nap * 1.35 : nap * 0.55;
  col *= (1.0 + 0.3 * uLook.x * napL) * (1.0 + 0.75 * uLook.y * grain);
  float rim = pow(1.0 - NoV, 2.4);
  float lit = 0.1 + 1.05 * clamp(NoL + 0.3, 0.0, 1.3);
  col += uSheenCol * uLook.w * rim * lit * illum * (1.0 + 0.4 * uLook.x * napL) * (1.0 + 0.75 * uLook.y * grain);
  float toward = max(NoL - uLight.z * 0.97, 0.0);
  col += uSheenCol * uLook.w * ${VB_SHOULDER.toFixed(2)} * toward * illum * (1.0 + 0.75 * uLook.y * grain);
  return col;
}

void main() {
  vec2 fc = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y);
  vec2 p = uOrigin + fc * uUpp;
  vec2 q = p / uScale;
  vec4 D = vec4(0.0);
  if (uDeform > 0.0) {
    D = lattice(uGridTex, q);
    q = (p - D.xy) / uScale;
  }
  float hem = uEdge.y;
  float aa = uUpp;
  vec3 dither = texelFetch(uNoise, ivec2(gl_FragCoord.xy) & 255, 0).rgb - 0.5;

  float lift = 0.035 + 0.05 * uInflate;
  float dSh = max(sdRR(q - vec2(0.012, lift), uHalf + vec2(0.0, 0.01), uRad), 0.0);
  float shadow = uEdge.z * (0.55 * exp(-dSh / 0.03) + 0.45 * exp(-dSh / (0.14 + 0.06 * uInflate)));
  float sdOut = min(sdRR(q, uHalf, uRad), sdRR(q - vec2(0.0, hem * 0.5), uHalf + vec2(0.0, hem * 0.5), uRad));
  float dg = max(sdOut, 0.0) / 0.25;
  vec3 glow = toSrgb(uSheenCol * uEdge.w * 0.022 * exp(-dg * dg));
  vec2 toEdge = min(p - uOrigin, uOrigin + uCanvas * uUpp - p);
  float win = smoothstep(0.0, 0.22, min(toEdge.x, toEdge.y));
  glow *= win;
  shadow *= win;

  float far = 4.0 * uEdge.x * uUcss + 2.0 * aa;
  if (sdOut - uDeform / uScale > far) {
    outColor = vec4(glow + dither / 255.0, shadow);
    return;
  }
  if (uDeform > 0.0) {
    for (int i = 0; i < 2; i++) {
      D = lattice(uGridTex, q);
      q = (p - D.xy) / uScale;
    }
  }

  float sd = sdRR(q, uHalf, uRad);
  float sdHem = sdRR(q - vec2(0.0, hem * 0.5), uHalf + vec2(0.0, hem * 0.5), uRad);
  sdOut = min(sd, sdHem);
  if (sdOut > far) {
    outColor = vec4(glow + dither / 255.0, shadow);
    return;
  }

  vec4 nz = texture(uNoise, q / uUcss / 256.0);
  float grain = nz.r - 0.5;
  float fz = (texture(uNoise, q / (uUcss * 0.9) / 256.0 + 0.37).b - 0.35) * uEdge.x * uUcss;
  float cover = clamp(0.5 - (sdOut + fz) / aa, 0.0, 1.0);

  vec2 cuv = (q + vec2(0.0, ${VB_FOLD_DRIFT.toFixed(2)} * D.z)) / vec2(${VB_CLOTH_TX.toFixed(2)}, ${VB_CLOTH_TY.toFixed(2)});
  vec4 cA = texture(uCloth, cuv);
  float th = uPhase + 0.35 * sin(1.3 * q.x + 0.7) + 0.25 * sin(2.1 * q.y - 0.9 * q.x);
  float k0 = floor(th);
  float sw = (th - k0) * 1.5707963;
  vec4 cB = texture(uCloth, cuv + crawlOffset(k0)) * cos(sw) + texture(uCloth, cuv + crawlOffset(k0 + 1.0)) * sin(sw);
  float napFix = mix(0.8, 0.3, uActive);
  float nap = napFix * cA.r + sqrt(1.0 - napFix * napFix) * cB.r;
  vec4 cl = vec4(nap, cB.gba);

  float e = max(-sd, 0.0);
  float eps = max(uUpp * 1.5, 0.002);
  float z0 = pillow(e);
  float zx = pillow(max(-sdRR(q + vec2(eps, 0.0), uHalf, uRad), 0.0));
  float zy = pillow(max(-sdRR(q + vec2(0.0, eps), uHalf, uRad), 0.0));
  vec2 g = vec2(zx - z0, zy - z0) / eps;
  if (uDeform > 0.0) g += lattice(uGridGrad, q).xy;
  float wr = uLook.z * (0.006 + 0.018 * max(uInflate - ${VB_REST_PUFF.toFixed(2)}, 0.0) + 0.035 * D.w) * smoothstep(0.0, 0.08, e);
  wr *= clamp(0.65 + 0.45 * nap, 0.15, 1.5);
  g += wr * cl.ba;
  vec3 N = normalize(vec3(-g, 1.0));
  vec2 lxy = normalize(uLight.xy + 1e-5);
  float illum = clamp(1.0 + ${VB_LIGHT_FALLOFF.toFixed(3)} * dot(q, lxy), 0.4, 1.6);
  vec3 face = velour(N, uFabric, nap, grain, illum);
  face *= 1.0 - clamp(-cl.g * wr * (7.0 + 5.0 * D.w), 0.0, 0.5);

  if (uInkOn > 0.5) {
    vec2 luv = q / (uHalf * 2.0) + 0.5;
    float ink = texture(uLabel, luv).a;
    if (ink > 0.002) {
      float pin = smoothstep(0.04, 0.3, nz.g);
      ink *= mix(1.0, pin, min(1.0, 0.75 * uLook.y));
      float NoL = dot(N, uLight);
      float diff = clamp((NoL + 0.5) / 1.5, 0.0, 1.0);
      vec3 inkCol = uInk * (0.55 + 0.6 * diff) * (1.0 + 0.3 * uLook.y * grain);
      face = mix(face, inkCol, ink * smoothstep(0.0, 0.03, e));
    }
  }

  vec3 col = face;
  if (sd > -aa) {
    vec2 n2 = nRR(q, uHalf, uRad);
    float s = clamp(sd / max(hem, 1e-4), 0.0, 1.0);
    float thH = mix(1.0, 1.38, s);
    vec3 Nh = normalize(vec3(n2 * sin(thH), cos(thH)));
    vec3 hc = velour(Nh, uFabric * 0.8, nap, grain, illum);
    hc *= mix(0.45, 1.0, smoothstep(0.0, 0.45, s));
    col = mix(hc, face, clamp(0.5 - sd / aa, 0.0, 1.0));
  }

  vec3 rgb = toSrgb(col);
  float a = cover + (1.0 - cover) * shadow;
  outColor = vec4(rgb * cover + glow * (1.0 - cover) + dither / 255.0, a);
}`;

function makeVelourLattice(hw: number, r: number) {
  const spanX = 2 * (hw + VB_MARGIN);
  const spanY = 2 * (0.5 + VB_MARGIN);
  const nx = clampN(Math.round(spanX / VB_GRID_PITCH) + 1, 10, 88);
  const ny = clampN(Math.round(spanY / VB_GRID_PITCH) + 1, 10, 56);
  const n = nx * ny;
  const L = {
    nx,
    ny,
    ox: -spanX / 2,
    oy: -spanY / 2,
    spanX,
    spanY,
    dirX: new Float32Array(n),
    dirY: new Float32Array(n),
    d: new Float32Array(n * 3),
    v: new Float32Array(n * 3),
    r: new Float32Array(n),
    rv: new Float32Array(n),
    gx: new Float32Array(nx * 3),
    gy: new Float32Array(ny * 3),
    tex: new Float32Array(n * 4),
    grad: new Float32Array(n * 2),
  };
  const ix = Math.max(0, hw - r);
  const iy = Math.max(0, 0.5 - r);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const x = L.ox + (spanX * i) / (nx - 1);
      const y = L.oy + (spanY * j) / (ny - 1);
      const dx = x - clampN(x, -ix, ix);
      const dy = y - clampN(y, -iy, iy);
      const len = Math.hypot(dx, dy);
      const reachIn = clampN((len - (0.5 - VB_RIM_ZONE)) / VB_RIM_ZONE, 0, 1);
      const k2 = (reachIn * reachIn * (3 - 2 * reachIn)) / Math.max(len, 1e-3);
      L.dirX[k] = dx * k2;
      L.dirY[k] = dy * k2;
    }
  }
  return L;
}

export interface VelourBolsterProps {
  label: string;
  href?: string;
  onClick?: () => void;
  onHoldStart?: () => void;
  onHoldEnd?: () => void;
  fabric?: string;
  textColor?: string;
  radius?: number;
  width?: number;
  height?: number;
  background?: string;
  font?: {
    fontFamily?: string;
    fontWeight?: number;
    fontSizeRatio?: number;
  };
  dataCursor?: string;
  className?: string;
}

export function VelourBolster({
  label,
  href,
  onClick,
  onHoldStart,
  onHoldEnd,
  fabric = "#42BF45",
  textColor = "#E8F6F3",
  radius = 32,
  width = 230,
  height = 64,
  background = "transparent",
  font = { fontFamily: "Poppins", fontWeight: 700, fontSizeRatio: 0.24 },
  dataCursor,
  className = "",
}: VelourBolsterProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { scrollTo } = useLenisNavigation();
  const [fallbackActive, setFallbackActive] = useState(false);

  const labelRef = useRef(label);
  const fabricRef = useRef(fabric);
  const textColorRef = useRef(textColor);
  const onHoldStartRef = useRef(onHoldStart);
  const onHoldEndRef = useRef(onHoldEnd);
  const wakeRef = useRef<(() => void) | null>(null);
  const uploadLabelRef = useRef<((txt: string) => void) | null>(null);
  const updateFabricRef = useRef<((hex: string) => void) | null>(null);

  labelRef.current = label;
  fabricRef.current = fabric;
  textColorRef.current = textColor;
  onHoldStartRef.current = onHoldStart;
  onHoldEndRef.current = onHoldEnd;

  const clampedRadius = Math.min(radius, height / 2);
  const margin = Math.round(VB_MARGIN * height);
  const canvasWidth = width + 2 * margin;
  const canvasHeight = height + 2 * margin;
  const hw = width / height / 2;
  const rr = clampedRadius / height;

  useEffect(() => {
    uploadLabelRef.current?.(label);
    wakeRef.current?.();
  }, [label]);

  useEffect(() => {
    updateFabricRef.current?.(fabric);
    wakeRef.current?.();
  }, [fabric]);

  useEffect(() => {
    const mountEl = mountRef.current;
    const canvas = canvasRef.current;
    if (!mountEl || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      setFallbackActive(true);
      return;
    }

    const compileShader = (type: number, src: string) => {
      const sh = gl!.createShader(type);
      if (!sh) return null;
      gl!.shaderSource(sh, src);
      gl!.compileShader(sh);
      if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VB_VERT);
    const fs = compileShader(gl.FRAGMENT_SHADER, VB_FRAG);
    if (!vs || !fs) {
      setFallbackActive(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setFallbackActive(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallbackActive(true);
      return;
    }

    gl.useProgram(prog);
    gl.disable(gl.BLEND);

    const uniformNames = [
      "uCanvas",
      "uOrigin",
      "uUpp",
      "uUcss",
      "uHalf",
      "uRad",
      "uGrid",
      "uDeform",
      "uInflate",
      "uScale",
      "uPhase",
      "uActive",
      "uFabric",
      "uSheenCol",
      "uInk",
      "uInkOn",
      "uLight",
      "uLook",
      "uEdge",
      "uGridTex",
      "uCloth",
      "uNoise",
      "uLabel",
      "uGridGrad",
    ];
    const loc: Record<string, WebGLUniformLocation | null> = {};
    uniformNames.forEach((n) => {
      loc[n] = gl!.getUniformLocation(prog, n);
    });
    gl.uniform1i(loc.uGridTex, 0);
    gl.uniform1i(loc.uCloth, 1);
    gl.uniform1i(loc.uNoise, 2);
    gl.uniform1i(loc.uLabel, 3);
    gl.uniform1i(loc.uGridGrad, 4);

    const mkTex = (minF: number, wrap: number) => {
      const t = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, t);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, minF);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, wrap);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, wrap);
      return t;
    };

    const texGrid = mkTex(gl.LINEAR, gl.CLAMP_TO_EDGE);
    const texGrad = mkTex(gl.LINEAR, gl.CLAMP_TO_EDGE);
    const texCloth = mkTex(gl.LINEAR, gl.REPEAT);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      VB_CLOTH_W,
      VB_CLOTH_H,
      0,
      gl.RGBA,
      gl.FLOAT,
      getSharedCloth()
    );
    const texNoise = mkTex(gl.LINEAR, gl.REPEAT);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      256,
      256,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      getSharedNoise()
    );
    const texLabel = mkTex(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);

    const L = makeVelourLattice(hw, rr);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texGrid);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      L.nx,
      L.ny,
      0,
      gl.RGBA,
      gl.FLOAT,
      L.tex
    );
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, texGrad);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RG16F,
      L.nx,
      L.ny,
      0,
      gl.RG,
      gl.FLOAT,
      L.grad
    );

    const labelCanvas = document.createElement("canvas");
    const fontFamily = font?.fontFamily ?? "Poppins";
    const fontWeight = font?.fontWeight ?? 700;
    const fontSizeRatio = font?.fontSizeRatio ?? 0.24;

    const uploadLabel = (labelText: string) => {
      if (!gl) return;
      const scale = 3;
      const W = Math.round(width * scale);
      const H = Math.round(height * scale);
      labelCanvas.width = W;
      labelCanvas.height = H;
      const ctx = labelCanvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      let fsPx = H * fontSizeRatio;
      const stack = `"${fontFamily}", "Plus Jakarta Sans", "Poppins", system-ui, sans-serif`;
      ctx.font = `${fontWeight} ${fsPx}px ${stack}`;
      const m = ctx.measureText(labelText);
      if (m.width > W * 0.84) {
        fsPx *= (W * 0.84) / m.width;
        ctx.font = `${fontWeight} ${fsPx}px ${stack}`;
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelText, W / 2, H / 2 + fsPx * 0.03);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, texLabel);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        labelCanvas
      );
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    uploadLabelRef.current = uploadLabel;
    uploadLabel(labelRef.current);

    let fabricLin = hexToLinearRGB(fabricRef.current);
    const inkLin = hexToLinearRGB(textColorRef.current);
    const computeSheen = (lin: [number, number, number]): [number, number, number] => {
      const mx = Math.max(lin[0], lin[1], lin[2], 1e-4);
      return [
        (lin[0] / mx) * 0.95 + 0.01,
        (lin[1] / mx) * 0.95 + 0.01,
        (lin[2] / mx) * 0.95 + 0.01,
      ];
    };
    let sheenLin = computeSheen(fabricLin);

    updateFabricRef.current = (hex: string) => {
      fabricLin = hexToLinearRGB(hex);
      sheenLin = computeSheen(fabricLin);
    };

    const st = {
      hov: 0,
      relT: -1,
      relFrom: 0,
      dwell: 0,
      hovTarget: 0,
      cx: 0,
      cy: 0,
      pvx: 0,
      pvy: 0,
      press: 0,
      pressV: 0,
      pressTarget: 0,
      inf: 0,
      infV: 0,
      acc: 0,
      phase: 0,
      act: 0,
      pulseUntil: 0,
    };
    const pt = { has: false, down: false, bx: 0, by: 0 };

    const inside = (x: number, y: number) => {
      const qx = Math.abs(x) - hw + rr;
      const qy = Math.abs(y) - 0.5 + rr;
      return (
        Math.min(Math.max(qx, qy), 0) +
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) -
        rr
      );
    };

    const clothPoint = (x: number, y: number): [number, number] => {
      const sc = 1 + VB_HOVER_GROW * st.inf;
      let qx = x / sc;
      let qy = y / sc;
      for (let it = 0; it < 2; it++) {
        const fx = clampN(((qx - L.ox) / L.spanX) * (L.nx - 1), 0, L.nx - 1.001);
        const fy = clampN(((qy - L.oy) / L.spanY) * (L.ny - 1), 0, L.ny - 1.001);
        const i = Math.floor(fx);
        const j = Math.floor(fy);
        const u = fx - i;
        const w = fy - j;
        const k = j * L.nx + i;
        const n3 = L.nx * 3;
        const dx =
          (1 - w) * ((1 - u) * L.d[k * 3] + u * L.d[k * 3 + 3]) +
          w * ((1 - u) * L.d[k * 3 + n3] + u * L.d[k * 3 + n3 + 3]);
        const dy =
          (1 - w) * ((1 - u) * L.d[k * 3 + 1] + u * L.d[k * 3 + 4]) +
          w * ((1 - u) * L.d[k * 3 + n3 + 1] + u * L.d[k * 3 + n3 + 4]);
        qx = (x - dx) / sc;
        qy = (y - dy) / sc;
      }
      return [qx, qy];
    };

    let visible = true;
    let running = false;
    let disposed = false;
    let last = 0;
    let frameCount = 0;
    let rafId = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(canvasWidth * dpr);
    const ph = Math.round(canvasHeight * dpr);
    canvas.width = pw;
    canvas.height = ph;

    const stepLattice = () => {
      const wl = VB_MEM_W;
      const memK = wl * wl;
      const damp = 2 * wl;
      const hx = L.spanX / (L.nx - 1);
      const hy = L.spanY / (L.ny - 1);
      const Tx = VB_MEM_T / (hx * hx);
      const Ty = VB_MEM_T / (hy * hy);
      const Wx = (VB_RIPPLE_SPEED * VB_RIPPLE_SPEED) / (hx * hx);
      const Wy = (VB_RIPPLE_SPEED * VB_RIPPLE_SPEED) / (hy * hy);
      const inv2s = 1 / (2 * VB_SWELL_SIGMA * VB_SWELL_SIGMA);
      const inv2p = 1 / (2 * VB_PRESS_SIGMA * VB_PRESS_SIGMA);
      const inv2r = 1 / (2 * VB_RIPPLE_SIGMA * VB_RIPPLE_SIGMA);
      const wakeBoost =
        1 + Math.min(VB_WAKE_MAX, VB_WAKE_GAIN * Math.hypot(st.pvx, st.pvy));
      const amp =
        ((1 - VB_DWELL_SHARE) * st.hov * st.hov + VB_DWELL_SHARE * st.dwell) *
        wakeBoost;
      const pr = st.press;
      const pvx = clampN(st.pvx, -10, 10);
      const pvy = clampN(st.pvy, -10, 10);
      const dvx = pvx * 3.2 * st.hov;
      const dvy = pvy * 3.2 * st.hov;
      const stir =
        st.hov * Math.min(Math.hypot(pvx, pvy), 8) * VB_RIPPLE_GAIN;
      const driven = amp > 1e-5 || pr > 1e-5;
      const active = driven || stir > 0 || dvx !== 0 || dvy !== 0;

      if (active) {
        for (let i = 0; i < L.nx; i++) {
          const t = L.ox + (L.spanX * i) / (L.nx - 1) - st.cx;
          const t2 = t * t;
          L.gx[i * 3] = Math.exp(-t2 * inv2s);
          L.gx[i * 3 + 1] = Math.exp(-t2 * inv2p);
          L.gx[i * 3 + 2] = Math.exp(-t2 * inv2r);
        }
        for (let j = 0; j < L.ny; j++) {
          const t = L.oy + (L.spanY * j) / (L.ny - 1) - st.cy;
          const t2 = t * t;
          L.gy[j * 3] = Math.exp(-t2 * inv2s);
          L.gy[j * 3 + 1] = Math.exp(-t2 * inv2p);
          L.gy[j * 3 + 2] = Math.exp(-t2 * inv2r);
        }
      }

      const { nx, ny, d, v, r, rv, dirX, dirY, gx, gy } = L;
      for (let j = 1; j < ny - 1; j++) {
        for (let i = 1; i < nx - 1; i++) {
          const k = j * nx + i;
          let tx = 0;
          let ty = 0;
          let tz = 0;
          let gs = 0;
          let gr = 0;
          if (active) {
            gs = gx[i * 3] * gy[j * 3];
            gr = gx[i * 3 + 2] * gy[j * 3 + 2];
            if (driven) {
              const gp = gx[i * 3 + 1] * gy[j * 3 + 1];
              const out =
                amp * (VB_SWELL_XY * gs - VB_FAR_SHRINK * (1 - gs)) +
                pr * gp * 0.04;
              tx = dirX[k] * out;
              ty = dirY[k] * out;
              tz = amp * gs * VB_SWELL_Z - pr * gp * VB_PRESS_Z;
            }
          }
          const k3 = k * 3;
          const kl = k3 - 3;
          const kr = k3 + 3;
          const ku = k3 - nx * 3;
          const kd = k3 + nx * 3;
          let di = d[k3];
          v[k3] +=
            (memK * (tx - di) +
              Tx * (d[kl] + d[kr] - 2 * di) +
              Ty * (d[ku] + d[kd] - 2 * di) -
              damp * v[k3] +
              dvx * gs) *
            VB_STEP;
          di = d[k3 + 1];
          v[k3 + 1] +=
            (memK * (ty - di) +
              Tx * (d[kl + 1] + d[kr + 1] - 2 * di) +
              Ty * (d[ku + 1] + d[kd + 1] - 2 * di) -
              damp * v[k3 + 1] +
              dvy * gs) *
            VB_STEP;
          di = d[k3 + 2];
          v[k3 + 2] +=
            (memK * (tz - di) +
              Tx * (d[kl + 2] + d[kr + 2] - 2 * di) +
              Ty * (d[ku + 2] + d[kd + 2] - 2 * di) -
              damp * v[k3 + 2]) *
            VB_STEP;
          const ri = r[k];
          rv[k] +=
            (Wx * (r[k - 1] + r[k + 1] - 2 * ri) +
              Wy * (r[k - nx] + r[k + nx] - 2 * ri) -
              VB_RIPPLE_DAMP * rv[k] -
              40 * ri +
              stir * gr) *
            VB_STEP;
        }
      }
      for (let k = 0; k < nx * ny; k++) {
        const k3 = k * 3;
        d[k3] += v[k3] * VB_STEP;
        d[k3 + 1] += v[k3 + 1] * VB_STEP;
        d[k3 + 2] += v[k3 + 2] * VB_STEP;
        r[k] += rv[k] * VB_STEP;
      }
    };

    const drawFrame = (now: number) => {
      if (disposed || !gl) {
        running = false;
        return;
      }
      if (!visible || document.hidden) {
        running = false;
        return;
      }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      frameCount++;

      let target = 0;
      if (pt.has) {
        const cp = clothPoint(pt.bx, pt.by);
        target =
          inside(cp[0], cp[1]) <= (st.hovTarget > 0 ? VB_HOVER_HYST : 0.01)
            ? 1
            : 0;
      }
      st.hovTarget = target;
      const pressing = (pt.down && target > 0) || now < st.pulseUntil;
      st.pressTarget = pressing ? 1 : 0;

      const crawlScale = prefersReducedMotion ? 0.5 : 1;
      st.acc = Math.min(st.acc + dt, 0.08);
      while (st.acc >= VB_STEP) {
        st.acc -= VB_STEP;
        if (st.hovTarget > st.hov) {
          st.hov += (st.hovTarget - st.hov) * (1 - Math.exp(-VB_STEP / 0.05));
          st.relT = -1;
        } else if (st.hov > 0) {
          if (st.relT < 0) {
            st.relT = 0;
            st.relFrom = st.hov;
          }
          st.relT += VB_STEP;
          const u = Math.min(1, st.relT / 0.65);
          st.hov = st.relFrom * (1 - u * u * (3 - 2 * u));
        }
        if (st.hovTarget > 0) {
          st.dwell +=
            (st.hov - st.dwell) * (1 - Math.exp(-VB_STEP / VB_DWELL_TAU));
        }
        st.dwell = Math.min(st.dwell, st.hov);

        const kc = 1 - Math.exp(-VB_STEP / 0.05);
        const ncx = st.cx + (pt.bx - st.cx) * kc;
        const ncy = st.cy + (pt.by - st.cy) * kc;
        const kv = 1 - Math.exp(-VB_STEP / 0.06);
        st.pvx += ((ncx - st.cx) / VB_STEP - st.pvx) * kv;
        st.pvy += ((ncy - st.cy) / VB_STEP - st.pvy) * kv;
        st.cx = ncx;
        st.cy = ncy;

        const wp = 2 * Math.PI * (st.pressTarget > st.press ? 6 : 3.2);
        st.pressV +=
          (wp * wp * (st.pressTarget - st.press) - 2 * 0.55 * wp * st.pressV) *
          VB_STEP;
        st.press += st.pressV * VB_STEP;

        const it =
          (1 - VB_DWELL_SHARE) * st.hov +
          VB_DWELL_SHARE * st.dwell -
          st.press * 0.35;
        st.infV +=
          (VB_INF_W * VB_INF_W * (it - st.inf) - 2 * VB_INF_W * st.infV) *
          VB_STEP;
        st.inf += st.infV * VB_STEP;

        st.act = Math.min(1, Math.max(st.hov, Math.abs(st.inf)));
        st.phase =
          (st.phase +
            (VB_CRAWL_REST + VB_CRAWL_ACTIVE * st.act) * VB_STEP * crawlScale) %
          VB_CRAWL_CYCLE;
        stepLattice();
      }

      let maxD = 0;
      let maxXY = 0;
      let maxR = 0;
      const n = L.nx * L.ny;
      for (let k = 0; k < n * 3; k++) {
        const b = Math.abs(L.d[k]);
        if (b > maxD) maxD = b;
        if (k % 3 !== 2 && b > maxXY) maxXY = b;
      }
      for (let k = 0; k < n; k++) {
        const b = Math.abs(L.r[k]);
        if (b > maxR) maxR = b;
      }
      const deformed = maxD > 1e-5 || maxR > 1e-5;

      const hx = L.spanX / (L.nx - 1);
      const hy = L.spanY / (L.ny - 1);
      if (deformed || frameCount <= 2) {
        for (let j = 0; j < L.ny; j++) {
          for (let i = 0; i < L.nx; i++) {
            const k = j * L.nx + i;
            const il = i > 0 ? k - 1 : k;
            const ir = i < L.nx - 1 ? k + 1 : k;
            const ju = j > 0 ? k - L.nx : k;
            const jd = j < L.ny - 1 ? k + L.nx : k;
            const sx = 1 / (hx * (ir - il || 1));
            const sy = 1 / (hy * ((jd - ju) / L.nx || 1));
            const exx = (L.d[ir * 3] - L.d[il * 3]) * sx;
            const eyy = (L.d[jd * 3 + 1] - L.d[ju * 3 + 1]) * sy;
            const exy =
              0.5 *
              ((L.d[jd * 3] - L.d[ju * 3]) * sy +
                (L.d[ir * 3 + 1] - L.d[il * 3 + 1]) * sx);
            const dz = L.d[k * 3 + 2];
            L.tex[k * 4] = L.d[k * 3];
            L.tex[k * 4 + 1] = L.d[k * 3 + 1];
            L.tex[k * 4 + 2] = dz;
            L.tex[k * 4 + 3] = Math.min(
              1,
              2.6 * Math.sqrt(exx * exx + eyy * eyy + 2 * exy * exy) +
                2.2 * Math.abs(dz)
            );
            L.grad[k * 2] =
              (L.d[ir * 3 + 2] - L.d[il * 3 + 2] + L.r[ir] - L.r[il]) * sx;
            L.grad[k * 2 + 1] =
              (L.d[jd * 3 + 2] - L.d[ju * 3 + 2] + L.r[jd] - L.r[ju]) * sy;
          }
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texGrid);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          L.nx,
          L.ny,
          gl.RGBA,
          gl.FLOAT,
          L.tex
        );
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D, texGrad);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          L.nx,
          L.ny,
          gl.RG,
          gl.FLOAT,
          L.grad
        );
      }

      gl.viewport(0, 0, pw, ph);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texGrid);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texCloth);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texNoise);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, texLabel);
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, texGrad);

      const la = (35 * Math.PI) / 180;
      const le = (41 * Math.PI) / 180;
      gl.uniform2f(loc.uCanvas, pw, ph);
      gl.uniform2f(loc.uOrigin, -canvasWidth / 2 / height, -canvasHeight / 2 / height);
      gl.uniform1f(loc.uUpp, 1 / (height * dpr));
      gl.uniform1f(loc.uUcss, 1 / height);
      gl.uniform2f(loc.uHalf, hw, 0.5);
      gl.uniform1f(loc.uRad, rr);
      gl.uniform4f(loc.uGrid, L.ox, L.oy, L.spanX, L.spanY);
      gl.uniform1f(loc.uDeform, deformed ? Math.max(maxXY * 1.42, 1e-5) : 0);
      gl.uniform1f(loc.uInflate, VB_REST_PUFF + Math.max(-0.5, st.inf));
      gl.uniform1f(loc.uPhase, st.phase);
      gl.uniform1f(loc.uActive, st.act);
      gl.uniform1f(
        loc.uScale,
        1 + VB_HOVER_GROW * st.inf - VB_PRESS_SQUASH * Math.max(0, st.press)
      );
      gl.uniform3f(loc.uFabric, fabricLin[0], fabricLin[1], fabricLin[2]);
      gl.uniform3f(loc.uSheenCol, sheenLin[0], sheenLin[1], sheenLin[2]);
      gl.uniform3f(loc.uInk, inkLin[0], inkLin[1], inkLin[2]);
      gl.uniform1f(loc.uInkOn, 1.0);
      gl.uniform3f(
        loc.uLight,
        Math.sin(la) * Math.cos(le),
        -Math.cos(la) * Math.cos(le),
        Math.sin(le)
      );
      gl.uniform4f(loc.uLook, 1.0, 1.0, 1.0, 1.0);
      gl.uniform4f(
        loc.uEdge,
        0.45,
        0.05 * (1 + 0.15 * Math.max(0, st.inf)),
        0.3,
        0.14
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      rafId = requestAnimationFrame(drawFrame);
    };

    const wake = () => {
      if (disposed || running || !visible || document.hidden) return;
      running = true;
      last = 0;
      rafId = requestAnimationFrame(drawFrame);
    };
    wakeRef.current = wake;

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) wake();
    });
    observer.observe(mountEl);

    const updatePointerFromEvent = (e: PointerEvent) => {
      const r = mountEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pt.bx = (e.clientX - (r.left + r.width / 2)) / r.height;
      pt.by = (e.clientY - (r.top + r.height / 2)) / r.height;
      const near =
        Math.abs(pt.bx) < hw + VB_MARGIN && Math.abs(pt.by) < 0.5 + VB_MARGIN;
      pt.has = near;
      if (near || st.hovTarget > 0) wake();
    };

    const onPointerUpGlobal = () => {
      if (pt.down) onHoldEndRef.current?.();
      pt.down = false;
      wake();
    };

    const hitEl = mountEl.querySelector<HTMLElement>(".velour-hit-target");
    const onHitDown = (e: PointerEvent) => {
      updatePointerFromEvent(e);
      pt.down = true;
      wake();
      onHoldStartRef.current?.();
    };
    const onHitLeave = () => {
      if (pt.down) onHoldEndRef.current?.();
    };
    const onHitClick = () => {
      st.pulseUntil = performance.now() + 140;
      wake();
    };

    window.addEventListener("pointermove", updatePointerFromEvent, { passive: true });
    window.addEventListener("pointerup", onPointerUpGlobal);
    hitEl?.addEventListener("pointerdown", onHitDown);
    hitEl?.addEventListener("pointerleave", onHitLeave);
    hitEl?.addEventListener("click", onHitClick);

    let fontReadyCancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (fontReadyCancelled || disposed) return;
        uploadLabel(labelRef.current);
        wake();
      });
    }

    wake();

    return () => {
      disposed = true;
      fontReadyCancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", updatePointerFromEvent);
      window.removeEventListener("pointerup", onPointerUpGlobal);
      hitEl?.removeEventListener("pointerdown", onHitDown);
      hitEl?.removeEventListener("pointerleave", onHitLeave);
      hitEl?.removeEventListener("click", onHitClick);
      gl?.deleteTexture(texGrid);
      gl?.deleteTexture(texGrad);
      gl?.deleteTexture(texCloth);
      gl?.deleteTexture(texNoise);
      gl?.deleteTexture(texLabel);
      gl?.deleteProgram(prog);
      gl?.deleteShader(vs);
      gl?.deleteShader(fs);
    };
  }, [canvasHeight, canvasWidth, font?.fontFamily, font?.fontSizeRatio, font?.fontWeight, height, hw, rr, width]);

  const handleActionClick = (e: React.MouseEvent<HTMLElement>) => {
    if (href && href.startsWith("#")) {
      e.preventDefault();
      scrollTo(href);
    }
    onClick?.();
  };

  const sharedHitProps = {
    "aria-label": label,
    onClick: handleActionClick,
    className:
      "velour-hit-target relative z-[2] flex items-center justify-center w-full h-full bg-transparent border-0 p-0 select-none outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#42BF45]",
    style: fallbackActive
      ? {
          borderRadius: `${clampedRadius}px`,
          background: `radial-gradient(circle at 30% 25%, ${fabric}, #09161D 130%)`,
          color: textColor,
          fontFamily: `"${font?.fontFamily ?? "Poppins"}", system-ui, sans-serif`,
          fontWeight: font?.fontWeight ?? 700,
          fontSize: `${Math.round(height * (font?.fontSizeRatio ?? 0.24))}px`,
          letterSpacing: "0.04em",
          boxShadow:
            "0 14px 30px rgba(9,22,29,0.34), inset 0 1.5px 0 rgba(255,255,255,0.22), inset 0 -4px 10px rgba(0,0,0,0.3)",
        }
      : {
          borderRadius: `${clampedRadius}px`,
        },
  };

  return (
    <div
      ref={mountRef}
      data-velour="true"
      data-cursor={dataCursor ?? (onHoldStart ? "HOLD" : undefined)}
      className={`relative inline-block overflow-visible shrink-0 touch-pan-y ${className}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        background,
      }}
    >
      {!fallbackActive && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute pointer-events-none block z-[1]"
          style={{
            left: `${-margin}px`,
            top: `${-margin}px`,
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
          }}
        />
      )}
      {href ? (
        <a href={href} {...sharedHitProps}>
          {fallbackActive ? label : <span className="sr-only">{label}</span>}
        </a>
      ) : (
        <button type="button" {...sharedHitProps}>
          {fallbackActive ? label : <span className="sr-only">{label}</span>}
        </button>
      )}
    </div>
  );
}
