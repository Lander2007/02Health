"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FlutedPulseHeroShader } from "@/components/webgl/FlutedPulseHeroShader";
import { VariableFontHoverByLetter } from "@/components/originkit/VariableFontHoverByLetter";
import { VelourBolster } from "@/components/originkit/VelourBolster";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stack = stackRef.current;
    if (!section || !stack) return;

    const ctx = gsap.context(() => {
      gsap.to(stack, {
        yPercent: -12,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-nav-theme="dark"
      className="relative w-full h-screen min-h-[100svh] overflow-hidden bg-gradient-to-b from-[#1F5168] via-[#173F53] to-[#113242] text-[#F6F7F9] flex items-center justify-center text-center px-6"
    >
      {/* Full-bleed Refractive Fluted-Glass Pulse Ring Shader */}
      <FlutedPulseHeroShader className="absolute inset-0 w-full h-full" />

      {/* Optical Vignette for High Display Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(17,50,66,0.06)_0%,rgba(17,50,66,0.42)_100%)] pointer-events-none"
      />

      {/* Centered Editorial Composition — Strictly Zero Pills & Zero Clutter */}
      <div
        ref={stackRef}
        className="relative z-10 max-w-5xl w-full mx-auto flex flex-col items-center justify-center pt-10"
      >
        <h1
          style={{ fontSize: "clamp(3.2rem, 7.6vw, 7rem)" }}
          className="font-display font-bold leading-[0.95] tracking-[-0.04em] text-[#F6F7F9]"
        >
          <span className="block">Smarter Spaces.</span>
          <span className="block mt-1.5 sm:mt-2 text-[#E8F6F3]">
            <VariableFontHoverByLetter
              label="Healthier Lives."
              fromWeight={300}
              toWeight={900}
              staggerDuration={25}
              staggerFrom="center"
            />
          </span>
        </h1>

        <p className="mt-7 sm:mt-8 text-sm sm:text-base md:text-[17px] text-[#E8F6F3]/85 leading-relaxed font-normal max-w-[58ch] mx-auto">
          An IoT-powered indoor environmental monitoring system that transforms
          environmental sensor readings into meaningful insights for healthier
          and more informed indoor spaces.
        </p>

        <p className="mt-4 font-display font-medium text-sm sm:text-base tracking-tight text-[#42BF45]/90">
          Adaptive Rooms. Healthier People.
        </p>

        <div className="mt-10 sm:mt-11 flex flex-wrap items-center justify-center gap-6 sm:gap-9">
          <VelourBolster
            label="Explore the Project"
            href="#about"
            fabric="#42BF45"
            textColor="#E8F6F3"
            radius={32}
            width={242}
            height={64}
            font={{ fontFamily: "Poppins", fontWeight: 700, fontSizeRatio: 0.22 }}
          />
          <VelourBolster
            label="How It Works"
            href="#how-it-works"
            fabric="#173B4D"
            textColor="#E8F6F3"
            radius={32}
            width={206}
            height={64}
            font={{ fontFamily: "Poppins", fontWeight: 700, fontSizeRatio: 0.22 }}
          />
        </div>
      </div>
    </section>
  );
}
