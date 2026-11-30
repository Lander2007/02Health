"use client";

import React from "react";
import { NAV_ITEMS } from "@/data/o2health";
import { DomeWipe } from "@/components/motion/DomeWipe";
import { VectorWordmark } from "@/components/originkit/VectorWordmark";
import { DirectionHover } from "@/components/originkit/DirectionHover";

export function FooterSection() {
  return (
    <footer
      data-nav-theme="dark"
      className="relative bg-[#0C1C24] text-[#F6F7F9] pt-0 pb-14 overflow-hidden"
    >
      {/* Upward Curved Dome Reveal */}
      <DomeWipe fromColor="#173B4D" toColor="#0C1C24" height={86} />

      {/* Interactive WebGL VectorWordmark Centerpiece ("O2HEALTH") */}
      <div className="border-b hairline-light">
        <VectorWordmark
          text="O2Health"
          background="#0C1C24"
          textColor="#E8F6F3"
          shade="#173B4D"
          accent="rgba(66, 191, 165, 0.55)"
          reach={290}
          speed={50}
          damping={60}
          handles={{ size: 96, spread: 27, labels: true }}
        />
      </div>

      {/* Architectural Bottom Footer Bar */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-sm">
        <div className="md:col-span-5">
          <p className="text-[#E8F6F3]/72 leading-relaxed max-w-md text-xs sm:text-sm">
            O2Health is an IoT-powered indoor environmental monitoring platform
            designed to make indoor conditions more visible, understandable, and
            manageable through connected sensors, environmental data, and
            intelligent software.
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="md:col-span-4 flex flex-wrap gap-x-6 gap-y-3"
        >
          {NAV_ITEMS.map((link) => (
            <DirectionHover
              key={link.href}
              label={link.label}
              href={link.href}
              hoverColor="#42BFA5"
              className="text-[#E8F6F3]/85 font-medium text-sm"
              dataCursor={link.cursor}
            />
          ))}
        </nav>

        <div className="md:col-span-3 md:text-right text-[#E8F6F3]/55 text-xs leading-relaxed space-y-1">
          <div className="font-mono text-[#42BFA5]/90">
            Local AP: O2Health · 192.168.4.1/api
          </div>
          <div>&copy; 2026 O2Health &mdash; Smarter Spaces. Healthier Lives.</div>
        </div>
      </div>
    </footer>
  );
}
