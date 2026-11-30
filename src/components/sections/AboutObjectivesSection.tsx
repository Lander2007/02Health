"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OBJECTIVES, type ObjectiveItem } from "@/data/o2health";
import { DomeWipe } from "@/components/motion/DomeWipe";
import { CurvedMarquee } from "@/components/motion/CurvedMarquee";
import { VariableFontHoverByLetter } from "@/components/originkit/VariableFontHoverByLetter";
import {
  BellLineIcon,
  ChartLineIcon,
  LeafLineIcon,
  MobileLineIcon,
  PulseLineIcon,
  ThermometerIcon,
  WindLineIcon,
} from "@/components/brand/Icons";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function renderObjectiveIcon(key: ObjectiveItem["iconKey"]) {
  switch (key) {
    case "thermometer":
      return <ThermometerIcon size={22} />;
    case "wind":
      return <WindLineIcon size={22} />;
    case "pulse":
      return <PulseLineIcon size={22} />;
    case "chart":
      return <ChartLineIcon size={22} />;
    case "bell":
      return <BellLineIcon size={22} />;
    case "mobile":
      return <MobileLineIcon size={22} />;
    case "leaf":
      return <LeafLineIcon size={22} />;
  }
}

export function AboutObjectivesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const bands = section.querySelectorAll<HTMLElement>(".objective-band");
      bands.forEach((band) => {
        gsap.from(band, {
          y: 26,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          scrollTrigger: {
            trigger: band,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-nav-theme="light"
      className="relative bg-[#E8F6F3] text-[#25352F]"
    >
      {/* Curved Dome Horizon Wipe from Hero (#09161D) into Mint Whisper */}
      <DomeWipe fromColor="#09161D" toColor="#E8F6F3" height={108} />

      {/* Arched SVG CurvedMarquee Anchored Along the Horizon */}
      <CurvedMarquee text="SMARTER SPACES  ·  HEALTHIER LIVES  ·  ESP32 LOCAL TELEMETRY  ·  ADAPTIVE ROOMS  ·  AIR QUALITY AWARENESS  ·  " />

      {/* Asymmetric Swiss-Editorial Split */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-16 sm:pt-20 pb-24 sm:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7">
            <div>
              <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#173B4D]/65 mb-4">
                About O2Health
              </p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.03] tracking-[-0.04em] text-[#173B4D]">
                Making Indoor Air
                <span className="block mt-1 text-[#42BFA5]">
                  <VariableFontHoverByLetter
                    label="Visible."
                    fromWeight={300}
                    toWeight={900}
                    staggerDuration={28}
                    staggerFrom="center"
                  />
                </span>
              </h2>
            </div>

            <p className="text-base text-[#25352F]/82 leading-relaxed">
              O2Health is an integrated IoT-powered indoor environmental
              monitoring platform built around an ESP32 hardware unit and
              connected sensors to monitor ambient temperature, relative
              humidity, and gas-related air-quality indicators.
            </p>

            <p className="text-sm text-[#25352F]/75 leading-relaxed">
              Through its companion mobile application, O2Health translates
              sensor measurements into readable scores, monitoring trends, and
              environmental alerts—bridging physical spaces with approachable
              digital awareness.
            </p>

            {/* Hairline Comparison Table: Current Prototype vs. Long-Term Vision */}
            <div className="pt-6 border-t hairline-dark">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <span className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-[#42BFA5] mb-2">
                    Current Prototype
                  </span>
                  <h3 className="font-display font-bold text-sm text-[#173B4D]">
                    Local ESP32 Unit
                  </h3>
                  <p className="mt-1.5 text-xs text-[#25352F]/75 leading-relaxed">
                    Single ESP32 node hosting a local Wi-Fi Access Point (
                    <span className="font-mono">O2Health</span>) and HTTP JSON
                    endpoint connected directly to the mobile app.
                  </p>
                </div>
                <div className="sm:border-l sm:pl-6 hairline-dark">
                  <span className="block font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-[#173B4D]/60 mb-2">
                    Long-Term Vision
                  </span>
                  <h3 className="font-display font-bold text-sm text-[#173B4D]">
                    Expandable Platform
                  </h3>
                  <p className="mt-1.5 text-xs text-[#25352F]/75 leading-relaxed">
                    Planned multi-room, multi-device, and multi-location
                    architecture with optional remote access and cloud-synced
                    history.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Scrolling Column: 7 Primary Objectives in Hairline Bands */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-baseline justify-between">
              <span className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#173B4D]/65">
                Primary Objectives
              </span>
              <span className="font-mono text-[11px] text-[#25352F]/55 uppercase tracking-wider">
                01 &mdash; 07
              </span>
            </div>

            <div className="divide-y hairline-dark border-t border-b hairline-dark">
              {OBJECTIVES.map((obj) => (
                <article
                  key={obj.number}
                  className="objective-band py-7 grid grid-cols-12 gap-4 items-start"
                >
                  <div className="col-span-2 flex flex-col gap-2 text-[#173B4D]/80">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#173B4D]/45">
                      {obj.number}
                    </span>
                    {renderObjectiveIcon(obj.iconKey)}
                  </div>
                  <div className="col-span-10">
                    <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.03em] text-[#173B4D]">
                      {obj.title}
                    </h3>
                    <p className="mt-1.5 text-sm sm:text-base text-[#25352F]/75 leading-relaxed">
                      {obj.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
