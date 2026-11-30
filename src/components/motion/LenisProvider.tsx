"use client";

import React, { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface LenisContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  velocityRef: React.MutableRefObject<number>;
}

const LenisContext = createContext<LenisContextValue | null>(null);

export function useLenisNavigation(): LenisContextValue {
  const ctx = useContext(LenisContext);
  if (!ctx) {
    return {
      scrollTo: (target) => {
        if (typeof target === "string" && typeof document !== "undefined") {
          document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
        }
      },
      velocityRef: { current: 0 },
    };
  }
  return ctx;
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef<number>(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0.65 : 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = (e: { velocity?: number }) => {
      velocityRef.current = typeof e?.velocity === "number" ? e.velocity : 0;
      ScrollTrigger.update();
    };

    lenis.on("scroll", handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once fonts settle so pin offsets are exact
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      lenis.off("scroll", handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = (target: string | number | HTMLElement, offset = 0) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset });
      return;
    }
    if (typeof target === "string") {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: "smooth" });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <LenisContext.Provider value={{ scrollTo, velocityRef }}>
      {children}
    </LenisContext.Provider>
  );
}
