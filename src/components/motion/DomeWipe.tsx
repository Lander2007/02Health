"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface DomeWipeProps {
  fromColor: string;
  toColor: string;
  height?: number;
  className?: string;
}

export function DomeWipe({
  fromColor,
  toColor,
  height = 108,
  className = "",
}: DomeWipeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    if (!container || !path) return;

    const ctx = gsap.context(() => {
      const state = { corner: 120, peak: -20 };
      gsap.to(state, {
        corner: 0,
        peak: 0,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top bottom",
          end: "bottom 55%",
          scrub: 0.65,
        },
        onUpdate: () => {
          path.setAttribute(
            "d",
            `M0,${state.corner.toFixed(1)} Q720,${state.peak.toFixed(1)} 1440,${state.corner.toFixed(1)} L1440,120 L0,120 Z`
          );
        },
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ height: `${height}px`, backgroundColor: fromColor }}
      className={`relative w-full overflow-hidden pointer-events-none select-none z-20 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path
          ref={pathRef}
          d="M0,120 Q720,-20 1440,120 L1440,120 L0,120 Z"
          fill={toColor}
        />
      </svg>
    </div>
  );
}
