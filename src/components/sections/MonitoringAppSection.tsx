"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SCENARIOS,
  SIM_LEVELS,
  type ScenarioKey,
} from "@/data/o2health";
import { VelourBolster } from "@/components/originkit/VelourBolster";
import { MagneticButton } from "@/components/ui/MagneticButton";

type PhoneTab = "dashboard" | "trends" | "alerts" | "device" | "rooms";

const PHONE_TABS: Array<{ id: PhoneTab; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "trends", label: "Trends" },
  { id: "alerts", label: "Alerts" },
  { id: "device", label: "Device" },
  { id: "rooms", label: "Rooms*" },
];

export function MonitoringAppSection() {
  const simBandRef = useRef<HTMLDivElement>(null);
  const trendCanvasRef = useRef<HTMLCanvasElement>(null);

  const [simLevelIdx, setSimLevelIdx] = useState(0);
  const [simProgress, setSimProgress] = useState(0);
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("optimal");
  const [phoneTab, setPhoneTab] = useState<PhoneTab>("dashboard");

  const simHoldingRef = useRef(false);
  const simProgressRef = useRef(0);
  const simLevelIdxRef = useRef(0);

  const curLevel = SIM_LEVELS[simLevelIdx];
  const curScenario = SCENARIOS[scenarioKey];

  const applySimLevel = useCallback((idx: number, pctOverride?: number) => {
    const clamped = Math.max(0, Math.min(SIM_LEVELS.length - 1, idx));
    simLevelIdxRef.current = clamped;
    setSimLevelIdx(clamped);
    if (typeof pctOverride === "number") {
      simProgressRef.current = pctOverride;
      setSimProgress(pctOverride);
    }
    setScenarioKey(SIM_LEVELS[clamped].scenario);
  }, []);

  const startHold = useCallback(() => {
    simHoldingRef.current = true;
  }, []);

  const stopHold = useCallback(() => {
    simHoldingRef.current = false;
  }, []);

  // Spacebar hold listener while simulator band is in view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === "Space" &&
        !e.repeat &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        const rect = simBandRef.current?.getBoundingClientRect();
        if (rect && rect.top < window.innerHeight && rect.bottom > 0) {
          e.preventDefault();
          simHoldingRef.current = true;
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") simHoldingRef.current = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  // Simulator RAF progress tick
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (simHoldingRef.current && simProgressRef.current < 100) {
        const next = Math.min(100, simProgressRef.current + dt * 36);
        simProgressRef.current = next;
        setSimProgress(next);
        const targetIdx =
          next >= 92 ? 3 : next >= 62 ? 2 : next >= 28 ? 1 : 0;
        if (targetIdx !== simLevelIdxRef.current) {
          applySimLevel(targetIdx, next);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applySimLevel]);

  // Smooth Canvas2D cubic-bezier historical trend chart
  useEffect(() => {
    const canvas = trendCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 500;
      const h = canvas.clientHeight || 150;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const padX = 26;
      const padY = 18;
      const chartW = w - padX * 2;
      const chartH = h - padY * 2;

      ctx.strokeStyle = "rgba(23, 59, 77, 0.09)";
      ctx.lineWidth = 1;
      for (let g = 0; g <= 4; g++) {
        const y = padY + (chartH * g) / 4;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(w - padX, y);
        ctx.stroke();
      }

      const pts = curScenario.points;
      const coords = pts.map((val, idx) => ({
        x: padX + (chartW * idx) / Math.max(pts.length - 1, 1),
        y: padY + chartH - (Math.min(100, Math.max(0, val)) / 100) * chartH,
        val,
      }));

      const grad = ctx.createLinearGradient(0, padY, 0, padY + chartH);
      grad.addColorStop(0, `${curScenario.color}44`);
      grad.addColorStop(1, `${curScenario.color}03`);

      ctx.beginPath();
      ctx.moveTo(coords[0].x, padY + chartH);
      coords.forEach((pt, idx) => {
        if (idx === 0) {
          ctx.lineTo(pt.x, pt.y);
        } else {
          const prev = coords[idx - 1];
          const cx = (prev.x + pt.x) / 2;
          ctx.bezierCurveTo(cx, prev.y, cx, pt.y, pt.x, pt.y);
        }
      });
      ctx.lineTo(coords[coords.length - 1].x, padY + chartH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      coords.forEach((pt, idx) => {
        if (idx === 0) {
          ctx.moveTo(pt.x, pt.y);
        } else {
          const prev = coords[idx - 1];
          const cx = (prev.x + pt.x) / 2;
          ctx.bezierCurveTo(cx, prev.y, cx, pt.y, pt.x, pt.y);
        }
      });
      ctx.strokeStyle = curScenario.color;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      const labels = ["T-5", "T-4", "T-3", "T-2", "T-1", "NOW"];
      coords.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(
          pt.x,
          pt.y,
          idx === coords.length - 1 ? 4.8 : 3.5,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = curScenario.color;
        ctx.stroke();

        ctx.fillStyle = "rgba(23, 59, 77, 0.72)";
        ctx.font = "600 10px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(pt.val), pt.x, Math.max(11, pt.y - 9));

        ctx.fillStyle = "rgba(23, 59, 77, 0.45)";
        ctx.font = "500 9px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText(labels[idx] || "", pt.x, h - 4);
      });
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [curScenario]);

  const gaugeDashOffset = 264 - (curScenario.aqs / 100) * 264;
  const showReset = simLevelIdx > 0 || simProgress >= 2;

  return (
    <section
      id="monitoring"
      data-nav-theme="light"
      className="relative bg-[#F6F7F9] text-[#25352F] py-24 sm:py-32 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-20">
        {/* Section Header (Plain Unboxed Editorial Metadata — ZERO Pill Badges) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b hairline-dark">
          <div>
            <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#42BFA5] mb-3">
              Air Quality &amp; Environmental Monitoring
            </p>
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.04em] text-[#173B4D]">
              Interactive Dashboard &amp; Status Simulator.
            </h2>
          </div>
          <p className="text-xs text-[#25352F]/60 max-w-sm lg:text-right italic">
            Illustrative demonstration values &mdash; not live hardware readings.
          </p>
        </div>

        {/* 5A. INTERACTIVE ENVIRONMENTAL STATUS & VELOUR BOLSTER HOLD SIMULATOR */}
        <div
          ref={simBandRef}
          style={{ backgroundColor: curLevel.bg }}
          className="border hairline-dark p-7 sm:p-11 transition-colors duration-500"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-current/15">
                <span
                  className="font-mono text-xs font-bold tracking-[0.2em] uppercase"
                  style={{ color: curLevel.textColor }}
                >
                  {curLevel.label}
                </span>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-55">
                  Hold Cushion or Select Level
                </span>
              </div>

              <h3 className="font-display font-bold text-2xl sm:text-4xl leading-[1.06] tracking-[-0.035em] text-[#173B4D]">
                Environmental Status Levels &amp; Smart Notifications.
              </h3>

              <p className="text-sm sm:text-base opacity-80 leading-relaxed max-w-2xl">
                Press and hold the velour cushion (or hold{" "}
                <kbd className="px-1.5 py-0.5 border border-current/25 font-mono text-xs">
                  Space
                </kbd>
                )—or choose a status level below—to preview how O2Health
                communicates changes across monitored indoor conditions.
              </p>

              {/* 4 Architectural Status Tabs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-current/15">
                {SIM_LEVELS.map((lv, idx) => {
                  const selected = idx === simLevelIdx;
                  return (
                    <button
                      key={lv.label}
                      type="button"
                      onClick={() => {
                        simHoldingRef.current = false;
                        const pctMap = [0, 38, 72, 100];
                        applySimLevel(idx, pctMap[idx] ?? 0);
                      }}
                      data-cursor="INTERACT"
                      style={{
                        backgroundColor: selected
                          ? "rgba(255,255,255,0.98)"
                          : "rgba(255,255,255,0.52)",
                        boxShadow: selected
                          ? `inset 0 0 0 1.5px ${curLevel.barColor}`
                          : "none",
                      }}
                      className="text-left p-4 border-r border-b border-current/15 transition-colors"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display font-semibold text-sm text-[#173B4D]">
                          {lv.label}
                        </span>
                        <span
                          className="font-mono text-[11px] font-semibold"
                          style={{ color: lv.barColor }}
                        >
                          Score {lv.aqs}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#25352F]/70">
                        {lv.subLabel}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Notification Readout + Explicit Non-Medical Disclaimer */}
              <div className="pt-4 border-t border-current/15">
                <div className="font-display font-semibold text-xs sm:text-sm">
                  {curLevel.notifTitle}
                </div>
                <p className="mt-1 text-xs opacity-78 leading-relaxed">
                  {curLevel.notifBody}
                </p>
                <p className="mt-3 text-[11px] opacity-60 leading-relaxed">
                  Environmental alerts inform users about changes in monitored
                  indoor readings; they do not provide medical advice, diagnose
                  illnesses, prevent disease, or guarantee a healthy
                  environment.
                </p>
              </div>
            </div>

            {/* Right: VelourBolster HOLD TO SIMULATE Cushion + Progress Readout */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-6">
              <div className="relative flex flex-col items-center justify-center">
                <div className="w-60 mb-5">
                  <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.16em] mb-1.5 opacity-75">
                    <span>{curLevel.stage}</span>
                    <span>{Math.round(simProgress)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-current/15 overflow-hidden">
                    <div
                      className="h-full transition-colors duration-300"
                      style={{
                        width: `${simProgress.toFixed(1)}%`,
                        backgroundColor: curLevel.barColor,
                      }}
                    />
                  </div>
                </div>

                {/* Real WebGL2 VelourBolster Plush Cushion Trigger */}
                <VelourBolster
                  label="HOLD TO SIMULATE"
                  fabric={curLevel.fabric}
                  textColor="#E8F6F3"
                  width={244}
                  height={64}
                  radius={32}
                  font={{
                    fontFamily: "Plus Jakarta Sans",
                    fontWeight: 800,
                    fontSizeRatio: 0.22,
                  }}
                  onHoldStart={startHold}
                  onHoldEnd={stopHold}
                  dataCursor="HOLD"
                />
              </div>

              <div className="grid grid-cols-4 border-t border-l border-current/15 w-full max-w-md text-center bg-white/80 text-[#173B4D]">
                <div className="p-3 border-r border-b border-[#173B4D]/15">
                  <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                    Temp
                  </div>
                  <div className="mt-1 font-display font-bold text-base">
                    {curLevel.temp}
                  </div>
                </div>
                <div className="p-3 border-r border-b border-[#173B4D]/15">
                  <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                    Humidity
                  </div>
                  <div className="mt-1 font-display font-bold text-base">
                    {curLevel.hum}
                  </div>
                </div>
                <div className="p-3 border-r border-b border-[#173B4D]/15">
                  <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                    Score
                  </div>
                  <div
                    className="mt-1 font-display font-bold text-base"
                    style={{ color: curLevel.barColor }}
                  >
                    {curLevel.aqs}
                  </div>
                </div>
                <div className="p-3 border-r border-b border-[#173B4D]/15">
                  <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                    PWM Fan
                  </div>
                  <div className="mt-1 font-display font-bold text-base">
                    {curLevel.fan}
                  </div>
                </div>
              </div>

              {showReset && (
                <MagneticButton
                  strength={0.22}
                  dataCursor="INTERACT"
                  onClick={() => {
                    simHoldingRef.current = false;
                    applySimLevel(0, 0);
                  }}
                  className="px-5 py-2 border border-current/45 text-[11px] font-display font-semibold tracking-[0.18em] uppercase hover:bg-[#173B4D] hover:text-[#E8F6F3]"
                >
                  Reset to Normal
                </MagneticButton>
              )}
            </div>
          </div>
        </div>

        {/* 5B. DEMONSTRATION DASHBOARD + 5-TAB MOBILE APP MOCKUP */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 8 Cols: Live Canvas Dashboard + Prototype Score Bands + Pollution Awareness */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white border hairline-dark p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b hairline-dark">
                <div
                  className="flex flex-wrap items-center gap-6"
                  role="group"
                  aria-label="Monitoring Demo Scenarios"
                >
                  {(
                    [
                      ["optimal", "Optimal Room"],
                      ["humid", "Warm & Humid"],
                      ["ventilation", "Poor Ventilation"],
                    ] as const
                  ).map(([key, label]) => {
                    const active = scenarioKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setScenarioKey(key)}
                        data-cursor="INTERACT"
                        className={`pb-1.5 border-b-2 font-display font-semibold text-xs sm:text-sm transition-colors ${
                          active
                            ? "border-[#173B4D] text-[#173B4D]"
                            : "border-transparent text-[#25352F]/50 hover:text-[#173B4D]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11px] text-[#25352F]/55">
                  Demo Feed &middot; Local AP 192.168.4.1/api
                </span>
              </div>

              {/* 4 Key Readouts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border-b hairline-dark divide-x hairline-dark">
                <div className="py-5 pr-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#25352F]/50">
                    Temperature
                  </div>
                  <div className="mt-1.5 font-display font-bold text-2xl sm:text-3xl text-[#173B4D]">
                    {curScenario.temp}
                  </div>
                  <div className="mt-1 text-[10px] text-[#25352F]/45">
                    DHT22 &middot; Demo
                  </div>
                </div>
                <div className="py-5 px-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#25352F]/50">
                    Rel. Humidity
                  </div>
                  <div className="mt-1.5 font-display font-bold text-2xl sm:text-3xl text-[#173B4D]">
                    {curScenario.hum}
                  </div>
                  <div className="mt-1 text-[10px] text-[#25352F]/45">
                    DHT22 &middot; Demo
                  </div>
                </div>
                <div className="py-5 px-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#25352F]/50">
                    Gas Indicator
                  </div>
                  <div className="mt-1.5 font-display font-bold text-2xl sm:text-3xl text-[#173B4D]">
                    {curScenario.gas}
                  </div>
                  <div className="mt-1 text-[10px] text-[#25352F]/45">
                    MQ-135 / MQ-2
                  </div>
                </div>
                <div className="py-5 pl-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#25352F]/50">
                    Air Quality Score
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="font-display font-bold text-2xl sm:text-3xl text-[#173B4D]">
                      {curScenario.aqs}
                    </span>
                    <span
                      className="font-display font-semibold text-xs"
                      style={{ color: curScenario.color }}
                    >
                      {curScenario.status}
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] text-[#25352F]/45">
                    0&ndash;100 Prototype
                  </div>
                </div>
              </div>

              {/* Live Canvas2D Historical Trend Chart */}
              <div className="pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-display font-semibold text-sm text-[#173B4D]">
                    Historical Trend Curve (Illustrative)
                  </span>
                  <span className="text-xs text-[#25352F]/55">
                    {curScenario.note}
                  </span>
                </div>
                <div className="w-full h-44 bg-[#F6F7F9]/75 border hairline-dark p-3">
                  <canvas
                    ref={trendCanvasRef}
                    aria-label="Illustrative historical environmental trend chart"
                    className="w-full h-full block"
                  />
                </div>
              </div>
            </div>

            {/* Prototype Air Quality Score Scale (0–100) */}
            <div className="bg-white border hairline-dark p-6 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h3 className="font-display font-bold text-lg text-[#173B4D]">
                  Prototype Air Quality Score Categories (0&ndash;100)
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#25352F]/50">
                  Internal Project Indicator
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l hairline-dark">
                <div className="p-4 border-r border-b hairline-dark bg-[#E8F6F3]/65">
                  <div className="font-display font-semibold text-xs text-[#173B4D]">
                    Excellent
                  </div>
                  <div className="mt-1 font-display font-bold text-xl text-[#42BFA5]">
                    77 &ndash; 100
                  </div>
                </div>
                <div className="p-4 border-r border-b hairline-dark">
                  <div className="font-display font-semibold text-xs text-[#173B4D]">
                    Good
                  </div>
                  <div className="mt-1 font-display font-bold text-xl text-sky-700">
                    35 &ndash; 76
                  </div>
                </div>
                <div className="p-4 border-r border-b hairline-dark">
                  <div className="font-display font-semibold text-xs text-[#173B4D]">
                    Warning
                  </div>
                  <div className="mt-1 font-display font-bold text-xl text-amber-700">
                    15 &ndash; 34
                  </div>
                </div>
                <div className="p-4 border-r border-b hairline-dark">
                  <div className="font-display font-semibold text-xs text-[#173B4D]">
                    Critical
                  </div>
                  <div className="mt-1 font-display font-bold text-xl text-rose-700">
                    0 &ndash; 14
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs text-[#25352F]/65 leading-relaxed">
                These four bands are project-specific prototype indicators
                intended to make raw sensor values easier to understand. They
                are not official government AQI classifications, medical
                thresholds, or certified health ratings.
              </p>
            </div>

            {/* Indoor Air Pollution Awareness */}
            <div className="pt-3 border-t hairline-dark">
              <h3 className="font-display font-bold text-base text-[#173B4D]">
                Indoor Air Pollution Awareness
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#25352F]/75 leading-relaxed">
                Indoor air conditions can be influenced by dust and airborne
                particles, smoke (strictly as one potential indoor air
                pollutant), gas-related pollutants, poor ventilation, excessive
                humidity, and uncomfortable temperatures. O2Health tracks
                verified environmental indicators to help occupants stay aware
                of shifts in indoor conditions without claiming to identify or
                measure every specific pollutant.
              </p>
            </div>
          </div>

          {/* Right 4 Cols: Realistic Interactive 5-Tab Mobile App Mockup */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full max-w-[330px] rounded-[46px] bg-[#0F232E] p-3 shadow-2xl shadow-[#173B4D]/20 border-[3px] border-[#244352]">
              <div className="rounded-[36px] bg-[#F6F7F9] overflow-hidden text-[#173B4D] flex flex-col h-[615px]">
                <div className="px-5 pt-3.5 pb-3 bg-white border-b hairline-dark">
                  <div className="w-24 h-5 bg-[#0F232E] rounded-full mx-auto mb-3.5" />
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base tracking-tight text-[#173B4D]">
                      O<span className="text-[#42BFA5]">2</span>Health
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-[#25352F]/45">
                      Flutter Prototype
                    </span>
                  </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {phoneTab === "dashboard" && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-2xl p-4 border hairline-dark text-center">
                        <div className="font-mono text-[9px] uppercase tracking-wider text-[#25352F]/50">
                          Room Environment
                        </div>
                        <div
                          className="mt-0.5 font-display font-bold text-base"
                          style={{ color: curScenario.color }}
                        >
                          {curScenario.status}
                        </div>
                        <div className="relative w-28 h-28 mx-auto my-3 flex items-center justify-center">
                          <svg
                            className="w-full h-full -rotate-90"
                            viewBox="0 0 100 100"
                          >
                            <circle
                              cx="50"
                              cy="50"
                              r="42"
                              fill="none"
                              stroke="#E8F6F3"
                              strokeWidth="8"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="42"
                              fill="none"
                              stroke={curScenario.color}
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray="264"
                              strokeDashoffset={gaugeDashOffset.toFixed(1)}
                              style={{
                                transition:
                                  "stroke-dashoffset 0.55s cubic-bezier(0.22,1,0.36,1), stroke 0.35s ease",
                              }}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center">
                            <span className="font-display font-bold text-2xl text-[#173B4D] leading-none">
                              {curScenario.aqs}
                            </span>
                            <span className="font-mono text-[8px] uppercase tracking-wider text-[#25352F]/45 mt-1">
                              Score
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="bg-white rounded-xl p-3 border hairline-dark">
                          <div className="text-[10px] text-[#25352F]/55">
                            Temperature
                          </div>
                          <div className="font-display font-bold text-sm text-[#173B4D] mt-0.5">
                            {curScenario.temp}
                          </div>
                        </div>
                        <div className="bg-white rounded-xl p-3 border hairline-dark">
                          <div className="text-[10px] text-[#25352F]/55">
                            Humidity
                          </div>
                          <div className="font-display font-bold text-sm text-[#173B4D] mt-0.5">
                            {curScenario.hum}
                          </div>
                        </div>
                        <div className="bg-white rounded-xl p-3 border hairline-dark">
                          <div className="text-[10px] text-[#25352F]/55">
                            Gas Indicator
                          </div>
                          <div
                            className="font-display font-bold text-sm mt-0.5"
                            style={{ color: curScenario.color }}
                          >
                            {curScenario.gas}
                          </div>
                        </div>
                        <div className="bg-white rounded-xl p-3 border hairline-dark">
                          <div className="text-[10px] text-[#25352F]/55">
                            Connection
                          </div>
                          <div className="font-display font-bold text-sm text-[#173B4D] mt-0.5">
                            Local AP
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneTab === "trends" && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark">
                        <div className="text-xs font-display font-bold text-[#173B4D]">
                          Temperature Trend (Demo)
                        </div>
                        <svg viewBox="0 0 220 52" className="w-full h-12 mt-2">
                          <polyline
                            fill="none"
                            stroke="#173B4D"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points="5,36 45,32 85,34 125,26 165,28 215,22"
                          />
                        </svg>
                      </div>
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark">
                        <div className="text-xs font-display font-bold text-[#173B4D]">
                          Humidity Trend (Demo)
                        </div>
                        <svg viewBox="0 0 220 52" className="w-full h-12 mt-2">
                          <polyline
                            fill="none"
                            stroke="#42BFA5"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points="5,26 45,29 85,24 125,28 165,22 215,25"
                          />
                        </svg>
                      </div>
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark">
                        <div className="text-xs font-display font-bold text-[#173B4D]">
                          Prototype Score History
                        </div>
                        <svg viewBox="0 0 220 52" className="w-full h-12 mt-2">
                          <polyline
                            fill="none"
                            stroke="#42BF45"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points="5,18 45,16 85,21 125,18 165,14 215,15"
                          />
                        </svg>
                      </div>
                    </div>
                  )}

                  {phoneTab === "alerts" && (
                    <div className="space-y-2.5">
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-display font-bold text-[#173B4D]">
                            Normal Status
                          </span>
                          <span className="font-mono text-[9px] text-[#42BFA5] uppercase">
                            Active
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#25352F]/70">
                          Monitored indoor readings are within configured normal
                          ranges.
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark">
                        <div className="text-xs font-display font-bold text-[#173B4D]">
                          Environmental Advisory (Demo)
                        </div>
                        <p className="mt-1 text-[11px] text-[#25352F]/70">
                          Relative humidity moved outside preferred comfort
                          bounds.
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark">
                        <div className="text-xs font-display font-bold text-[#173B4D]">
                          Air Quality Warning (Demo)
                        </div>
                        <p className="mt-1 text-[11px] text-[#25352F]/70">
                          Gas-related readings increased; ventilation attention
                          recommended.
                        </p>
                      </div>
                    </div>
                  )}

                  {phoneTab === "device" && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-xl p-3.5 border hairline-dark space-y-1.5 text-xs">
                        <div className="font-display font-bold text-[#173B4D]">
                          ESP32 Local Access Point
                        </div>
                        <div className="flex justify-between py-1 border-b hairline-dark">
                          <span className="text-[#25352F]/55">SSID</span>
                          <span className="font-mono font-semibold">
                            O2Health
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b hairline-dark">
                          <span className="text-[#25352F]/55">IP</span>
                          <span className="font-mono font-semibold">
                            192.168.4.1
                          </span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-[#25352F]/55">Endpoint</span>
                          <span className="font-mono font-semibold text-[#42BFA5]">
                            GET /api
                          </span>
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#0B1A21] p-3 text-[10px] font-mono text-[#E8F6F3]/85 leading-relaxed">
                        <div className="text-[#42BFA5] mb-1">
                          Demo JSON Payload
                        </div>
                        {`{ "temp_c": ${parseFloat(curScenario.temp).toFixed(
                          1
                        )}, "humidity": ${parseFloat(curScenario.hum).toFixed(
                          1
                        )}, "score": ${curScenario.aqs} }`}
                      </div>
                      <div className="bg-white rounded-xl p-3 border hairline-dark text-[11px] text-[#25352F]/70">
                        Operates directly over local Wi-Fi AP with no internet
                        required.
                      </div>
                    </div>
                  )}

                  {phoneTab === "rooms" && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl border border-dashed border-[#173B4D]/30 bg-white/75">
                        <div className="font-mono text-[9px] uppercase tracking-wider text-[#173B4D]/65">
                          Planned Future Feature
                        </div>
                        <div className="mt-1 text-sm font-display font-bold text-[#173B4D]">
                          Multi-Room Monitoring
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#25352F]/70 leading-relaxed">
                          Future roadmap capability allowing users to pair
                          multiple O2Health units across bedrooms, study
                          spaces, and classrooms.
                        </p>
                      </div>
                      <div className="space-y-2 opacity-60">
                        <div className="bg-white rounded-xl p-3 border hairline-dark flex justify-between text-xs">
                          <span className="font-medium">
                            Living Area (Planned)
                          </span>
                          <span className="font-mono text-[10px]">Future</span>
                        </div>
                        <div className="bg-white rounded-xl p-3 border hairline-dark flex justify-between text-xs">
                          <span className="font-medium">
                            Classroom Node (Planned)
                          </span>
                          <span className="font-mono text-[10px]">Future</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 5-Tab Bottom Bar */}
                <div className="px-1.5 py-2.5 bg-white border-t hairline-dark grid grid-cols-5 gap-0.5 text-[9px] font-display font-semibold">
                  {PHONE_TABS.map((t) => {
                    const active = phoneTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPhoneTab(t.id)}
                        data-cursor="INTERACT"
                        className={`py-1.5 rounded-lg transition-colors ${
                          active
                            ? "bg-[#E8F6F3] text-[#173B4D]"
                            : "text-[#25352F]/50 hover:text-[#173B4D]"
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
