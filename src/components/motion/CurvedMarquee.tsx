"use client";

import React, { useEffect, useId, useRef } from "react";
import { useLenisNavigation } from "./LenisProvider";

interface CurvedMarqueeProps {
  text?: string;
  className?: string;
}

const DEFAULT_MARQUEE =
  "SMARTER SPACES  •  HEALTHIER LIVES  •  ADAPTIVE ROOMS  •  INDOOR AIR AWARENESS  •  ESP32 TELEMETRY  •  ";

export function CurvedMarquee({
  text = DEFAULT_MARQUEE,
  className = "",
}: CurvedMarqueeProps) {
  const pathId = useId().replace(/:/g, "");
  const bandRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const tp1Ref = useRef<SVGTextPathElement>(null);
  const tp2Ref = useRef<SVGTextPathElement>(null);
  const tp3Ref = useRef<SVGTextPathElement>(null);
  const { velocityRef } = useLenisNavigation();

  useEffect(() => {
    const band = bandRef.current;
    const pathEl = pathRef.current;
    const tp1 = tp1Ref.current;
    const tp2 = tp2Ref.current;
    const tp3 = tp3Ref.current;
    if (!band || !pathEl || !tp1 || !tp2 || !tp3) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let unitLen = 1750;
    const measure = () => {
      const len = tp1.getComputedTextLength();
      if (len > 200) unitLen = len;
    };
    measure();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    let offsetPx = 0;
    const restSpeed = prefersReducedMotion ? 0.55 : 1.05;
    let baseSpeed = restSpeed;
    let targetSpeed = restSpeed;
    let dragVel = 0;
    let dragging = false;
    let lastX = 0;
    let visible = true;
    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    observer.observe(band);

    const onEnter = () => {
      targetSpeed = 0.25;
    };
    const onLeave = () => {
      targetSpeed = restSpeed;
      dragging = false;
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragVel += dx * 0.32;
    };

    band.addEventListener("pointerenter", onEnter);
    band.addEventListener("pointerleave", onLeave);
    band.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove, { passive: true });

    const loop = () => {
      if (visible && !document.hidden) {
        baseSpeed += (targetSpeed - baseSpeed) * 0.06;
        dragVel *= 0.9;
        const rawVel = Math.abs(velocityRef.current || 0) * 0.055;
        const scrollBoost = Math.min(3.5, Math.max(0, rawVel));
        offsetPx = (offsetPx - (baseSpeed + scrollBoost) + dragVel) % unitLen;
        if (offsetPx > 0) offsetPx -= unitLen;

        tp1.setAttribute("startOffset", `${offsetPx.toFixed(2)}`);
        tp2.setAttribute("startOffset", `${(offsetPx + unitLen).toFixed(2)}`);
        tp3.setAttribute("startOffset", `${(offsetPx + unitLen * 2).toFixed(2)}`);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      band.removeEventListener("pointerenter", onEnter);
      band.removeEventListener("pointerleave", onLeave);
      band.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
    };
  }, [velocityRef]);

  return (
    <div
      ref={bandRef}
      data-cursor="DRAG"
      className={`relative w-full overflow-hidden pt-4 pb-6 sm:pt-6 sm:pb-10 select-none border-b hairline-dark ${className}`}
    >
      <div className="curved-marquee-mask w-full">
        <svg
          viewBox="0 0 1440 220"
          className="w-full h-[108px] sm:h-[148px] md:h-[182px] block overflow-visible"
          aria-label="O2Health Environmental Monitoring Kinetic Ribbon"
        >
          <defs>
            <path
              ref={pathRef}
              id={pathId}
              d="M -220,205 Q 720,14 1660,205"
              fill="none"
            />
          </defs>
          <text
            className="font-display font-semibold tracking-[0.04em]"
            fill="#173B4D"
            fontSize="32"
          >
            <textPath ref={tp1Ref} href={`#${pathId}`} startOffset="0">
              {text}
            </textPath>
          </text>
          <text
            className="font-display font-semibold tracking-[0.04em]"
            fill="#173B4D"
            fontSize="32"
          >
            <textPath ref={tp2Ref} href={`#${pathId}`} startOffset="1750">
              {text}
            </textPath>
          </text>
          <text
            className="font-display font-semibold tracking-[0.04em]"
            fill="#173B4D"
            fontSize="32"
          >
            <textPath ref={tp3Ref} href={`#${pathId}`} startOffset="3500">
              {text}
            </textPath>
          </text>
        </svg>
      </div>
    </div>
  );
}
