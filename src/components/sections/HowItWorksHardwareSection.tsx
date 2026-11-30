"use client";

import React, { useRef, useState } from "react";
import {
  ARCHITECTURE_LAYERS,
  HARDWARE_STAMPS,
  WORKFLOW_STEPS,
  type HardwareStampItem,
} from "@/data/o2health";
import { FibreArc } from "@/components/originkit/FibreArc";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  AirSensorRingIcon,
  Esp32ChipIcon,
  LcdModuleIcon,
  PwmFanIcon,
  StatusLedIcon,
  ThermometerIcon,
} from "@/components/brand/Icons";

function renderHardwareIcon(key: HardwareStampItem["iconKey"]) {
  switch (key) {
    case "esp32":
      return <Esp32ChipIcon size={34} />;
    case "dht22":
      return <ThermometerIcon size={34} />;
    case "mq135":
    case "mq2":
      return <AirSensorRingIcon size={34} />;
    case "lcd":
      return <LcdModuleIcon size={34} />;
    case "leds":
      return <StatusLedIcon size={34} />;
    case "fan":
      return <PwmFanIcon size={34} />;
  }
}

export function HowItWorksHardwareSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeWf, setActiveWf] = useState(0);
  const [activeHw, setActiveHw] = useState(0);

  const curWf = WORKFLOW_STEPS[activeWf];
  const curHw = HARDWARE_STAMPS[activeHw];

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      data-nav-theme="dark"
      className="relative bg-[#0A1820] text-[#F6F7F9] py-24 sm:py-32"
      style={{ overflowX: "clip" }}
    >
      {/* Viewport-Sized Sticky WebGL FibreArc Backdrop */}
      <FibreArc
        sectionRef={sectionRef}
        background="#0A1820"
        baseColor="#173B4D"
        accentColor="#42BFA5"
        highlight="#E8F6F3"
        bundle={{ curve: 20, spread: 100, thickness: 100, comb: 170 }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-24">
        {/* 4A. HEADER & 8-STEP CLICKABLE SYSTEM WORKFLOW */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b hairline-light">
            <div>
              <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#42BFA5] mb-3">
                How O2Health Works
              </p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.45rem] leading-[1.03] tracking-[-0.04em] text-[#F6F7F9]">
                From Indoor Air
                <span className="block text-[#E8F6F3]/60">
                  to Local Mobile Insight.
                </span>
              </h2>
            </div>
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#E8F6F3]/50 max-w-xs lg:text-right">
              Sweep pointer across canvas to part atmospheric fibre streams
            </p>
          </div>

          <div className="mt-10">
            <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#E8F6F3]/65 mb-5">
              Environmental Conditions &rarr; Sensors &rarr; ESP32 &rarr; Local
              Wi-Fi / HTTP API &rarr; Mobile Application &rarr; Dashboard
            </div>

            {/* Animated Signal Flow Line */}
            <div className="relative hidden lg:block h-[2px] w-full bg-[#E8F6F3]/12 overflow-hidden mb-5">
              <div className="workflow-packet absolute top-0 left-0 h-full w-40 bg-gradient-to-r from-transparent via-[#42BFA5] to-transparent" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {WORKFLOW_STEPS.map((item, idx) => {
                const active = idx === activeWf;
                return (
                  <button
                    key={item.short}
                    type="button"
                    onClick={() => setActiveWf(idx)}
                    data-cursor="INTERACT"
                    className={`text-left p-3.5 border transition-colors ${
                      active
                        ? "border-[#42BFA5] bg-[#42BFA5]/18 text-[#F6F7F9]"
                        : "hairline-light bg-[#0B1B24]/70 text-[#E8F6F3]/65 hover:border-[#E8F6F3]/40 hover:text-[#F6F7F9]"
                    }`}
                  >
                    <div
                      className={`font-mono text-[10px] ${
                        active ? "text-[#42BFA5]" : "text-[#E8F6F3]/40"
                      }`}
                    >
                      0{idx + 1}
                    </div>
                    <div className="mt-1 font-display font-semibold text-xs leading-snug">
                      {item.short}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Step Editorial Readout */}
            <div className="mt-6 pt-6 border-t hairline-light flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#42BFA5]">
                  Step 0{activeWf + 1} / 08
                </span>
                <h3 className="mt-1 font-display font-bold text-xl sm:text-2xl text-[#F6F7F9]">
                  {curWf.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#E8F6F3]/78 max-w-2xl leading-relaxed">
                  {curWf.desc}
                </p>
              </div>
              <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
                <MagneticButton
                  strength={0.22}
                  dataCursor="INTERACT"
                  onClick={() =>
                    setActiveWf(
                      (p) => (p - 1 + WORKFLOW_STEPS.length) % WORKFLOW_STEPS.length
                    )
                  }
                  className="px-5 py-2.5 border hairline-light text-xs font-display font-semibold uppercase tracking-wider text-[#E8F6F3] hover:border-[#42BFA5] hover:text-[#42BFA5]"
                >
                  Prev
                </MagneticButton>
                <MagneticButton
                  strength={0.22}
                  dataCursor="INTERACT"
                  showGlow={false}
                  onClick={() =>
                    setActiveWf((p) => (p + 1) % WORKFLOW_STEPS.length)
                  }
                  className="px-5 py-2.5 bg-[#42BFA5] text-[#0B1A21] text-xs font-display font-semibold uppercase tracking-wider hover:bg-[#52d1b7]"
                >
                  Next
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>

        {/* 4B. VERIFIED HARDWARE COLLECTOR STAMP DECK (7 PERFORATED DARK STAMPS) */}
        <div className="pt-12 border-t hairline-light">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#42BFA5] mb-2">
                Verified Prototype Hardware
              </p>
              <h3 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-[#F6F7F9]">
                Hardware &amp; Sensor Collector Deck
              </h3>
            </div>
            <p className="text-xs text-[#E8F6F3]/60 max-w-sm md:text-right">
              Select any perforated hardware stamp to inspect its verified role.
              No unverified specs or CO2 certifications are claimed.
            </p>
          </div>

          {/* 7 Perforated Dark-Ink Stamps */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 sm:gap-5">
            {HARDWARE_STAMPS.map((hw, idx) => {
              const sel = idx === activeHw;
              return (
                <button
                  key={hw.code}
                  type="button"
                  onClick={() => setActiveHw(idx)}
                  data-cursor="INSPECT"
                  className={`stamp-shell-dark text-left focus:outline-none ${
                    sel ? "is-selected" : ""
                  }`}
                  style={{ transform: `rotate(${hw.tilt})` }}
                >
                  <div className="stamp-perf-y">
                    <div className="stamp-perf-x stamp-paper-dark p-2.5">
                      <div className="stamp-frame-dark p-3.5 min-h-[146px] flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-mono text-[9px] tracking-[0.16em] ${
                              sel ? "text-[#42BFA5]" : "text-[#E8F6F3]/45"
                            }`}
                          >
                            {hw.code}
                          </span>
                          <span className="font-mono text-[8px] uppercase text-[#E8F6F3]/35">
                            ESP
                          </span>
                        </div>
                        <div
                          className={`my-2.5 flex items-center justify-center ${
                            sel ? "text-[#42BFA5]" : "text-[#E8F6F3]/70"
                          }`}
                        >
                          {renderHardwareIcon(hw.iconKey)}
                        </div>
                        <div>
                          <div className="font-display font-bold text-xs tracking-tight text-[#F6F7F9] truncate">
                            {hw.short}
                          </div>
                          <div className="font-mono text-[8.5px] text-[#E8F6F3]/45 truncate mt-0.5">
                            {hw.category.split("·")[0].trim()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Solid/Opaque Architectural Hardware Inspector Ledger (No backdrop-blur over WebGL) */}
          <div className="mt-10 border hairline-light bg-[#0B1B24]/94 p-7 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 flex items-start gap-5 pb-6 lg:pb-0 lg:pr-8 border-b lg:border-b-0 lg:border-r hairline-light">
                <div className="w-20 h-20 border hairline-light bg-[#08151C] flex items-center justify-center flex-shrink-0 text-[#42BFA5]">
                  {renderHardwareIcon(curHw.iconKey)}
                </div>
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#42BFA5]">
                    {curHw.category}
                  </span>
                  <h4 className="mt-1.5 font-display font-bold text-2xl sm:text-3xl tracking-[-0.03em] text-[#F6F7F9]">
                    {curHw.name}
                  </h4>
                  <p className="mt-2.5 text-xs text-[#E8F6F3]/55 leading-relaxed">
                    {curHw.note}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E8F6F3]/45 mb-2">
                    Primary Function
                  </div>
                  <p className="text-xs sm:text-sm text-[#E8F6F3]/85 leading-relaxed">
                    {curHw.fn}
                  </p>
                </div>
                <div className="sm:border-l sm:pl-5 hairline-light">
                  <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#42BFA5] mb-2">
                    Reading / Signal Type
                  </div>
                  <p className="text-xs sm:text-sm text-[#E8F6F3]/80 leading-relaxed">
                    {curHw.readings}
                  </p>
                </div>
                <div className="sm:border-l sm:pl-5 hairline-light">
                  <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#42BFA5] mb-2">
                    System Role
                  </div>
                  <p className="text-xs sm:text-sm text-[#E8F6F3]/80 leading-relaxed">
                    {curHw.role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4C. 6-LAYER SYSTEM ARCHITECTURE SCHEMATIC */}
        <div className="pt-12 border-t hairline-light">
          <div className="mb-8">
            <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#42BFA5] mb-2">
              System Architecture
            </p>
            <h3 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-[#F6F7F9]">
              Six-Layer Technical Blueprint
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 border-t border-l hairline-light">
            {ARCHITECTURE_LAYERS.map((layer) => (
              <div
                key={layer.layer}
                className={`p-5 border-r border-b hairline-light flex flex-col justify-between ${
                  layer.highlighted ? "bg-[#133240]/85" : "bg-[#0B1A21]/75"
                }`}
              >
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#42BFA5]">
                  {layer.layer}
                </span>
                <div className="mt-4">
                  <h4 className="font-display font-bold text-base text-[#F6F7F9]">
                    {layer.title}
                  </h4>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      layer.highlighted
                        ? "text-[#E8F6F3]/85 font-mono"
                        : "text-[#E8F6F3]/70"
                    }`}
                  >
                    {layer.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4D. LOCAL WIFI AP VS. PLANNED CLOUD LEDGER */}
        <div className="pt-12 border-t hairline-light grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x hairline-light">
          <div className="pb-10 lg:pb-0 lg:pr-12 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#42BFA5]">
                Current Local Mode
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F6F3]/50">
                No Internet Required
              </span>
            </div>
            <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.03em] text-[#F6F7F9]">
              Local Wi-Fi Access Point Architecture
            </h3>
            <p className="text-sm text-[#E8F6F3]/75 leading-relaxed">
              The current prototype creates its own Wi-Fi Access Point directly
              on the ESP32, allowing the mobile application to query
              environmental readings locally over HTTP JSON without requiring an
              external internet connection.
            </p>
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t hairline-light font-mono text-xs">
              <div>
                <div className="text-[10px] uppercase text-[#E8F6F3]/45">
                  Wi-Fi SSID
                </div>
                <div className="mt-1 text-[#42BFA5]">O2Health</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[#E8F6F3]/45">
                  Default IP
                </div>
                <div className="mt-1 text-[#F6F7F9]">192.168.4.1</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[#E8F6F3]/45">
                  API Endpoint
                </div>
                <div className="mt-1 text-[#F6F7F9] break-all">
                  GET http://192.168.4.1/api
                </div>
              </div>
            </div>
          </div>

          <div className="pt-10 lg:pt-0 lg:pl-12 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E8F6F3]/60">
                Future Cloud Expansion
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F6F3]/45">
                Planned Roadmap
              </span>
            </div>
            <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.03em] text-[#F6F7F9]">
              Expandable Multi-Room Vision
            </h3>
            <p className="text-sm text-[#E8F6F3]/75 leading-relaxed">
              Cloud connectivity is scoped as a future development direction
              rather than a currently operational feature—intended to enable
              broader indoor monitoring across homes, classrooms, and
              workplaces.
            </p>
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-y-2.5 gap-x-4 border-t hairline-light text-xs text-[#E8F6F3]/70">
              <span>Remote Monitoring</span>
              <span>Cloud Data Storage</span>
              <span>Multi-Device Management</span>
              <span>Multi-Room Monitoring</span>
              <span>Historical Sync</span>
              <span>User Accounts</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
