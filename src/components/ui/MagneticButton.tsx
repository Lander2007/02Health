"use client";

import React, { useEffect, useRef } from "react";
import { useLenisNavigation } from "@/components/motion/LenisProvider";

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  className?: string;
  strength?: number;
  dataCursor?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  showGlow?: boolean;
  style?: React.CSSProperties;
}

export function MagneticButton({
  children,
  href,
  onClick,
  className = "",
  strength = 0.3,
  dataCursor = "EXPLORE",
  target,
  rel,
  ariaLabel,
  showGlow = true,
  style,
}: MagneticButtonProps) {
  const elRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const { scrollTo } = useLenisNavigation();

  useEffect(() => {
    const el = elRef.current;
    const inner = innerRef.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let disposed = false;

    const animate = () => {
      if (disposed) return;
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(
        2
      )}px, 0)`;
      if (inner) {
        inner.style.transform = `translate3d(${(cx * 0.42).toFixed(2)}px, ${(
          cy * 0.42
        ).toFixed(2)}px, 0)`;
      }
      if (Math.abs(tx - cx) > 0.08 || Math.abs(ty - cy) > 0.08) {
        raf = requestAnimationFrame(animate);
      } else {
        cx = tx;
        cy = ty;
        el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        if (inner) {
          inner.style.transform = `translate3d(${cx * 0.42}px, ${
            cy * 0.42
          }px, 0)`;
        }
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const relX = e.clientX - r.left;
      const relY = e.clientY - r.top;
      tx = (relX - r.width / 2) * strength;
      ty = (relY - r.height / 2) * strength;
      el.style.setProperty("--mx", `${relX.toFixed(1)}px`);
      el.style.setProperty("--my", `${relY.toFixed(1)}px`);
      if (!raf) raf = requestAnimationFrame(animate);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(animate);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength]);

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (href && href.startsWith("#")) {
      e.preventDefault();
      scrollTo(href);
    }
    onClick?.(e);
  };

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        onClick={handleClick}
        data-cursor={dataCursor}
        style={style}
        className={`magnetic-btn ${className}`}
      >
        {showGlow && <span className="magnetic-btn-glow" aria-hidden="true" />}
        <span ref={innerRef} className="magnetic-btn-inner">
          {children}
        </span>
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type="button"
      aria-label={ariaLabel}
      onClick={handleClick}
      data-cursor={dataCursor}
      style={style}
      className={`magnetic-btn ${className}`}
    >
      {showGlow && <span className="magnetic-btn-glow" aria-hidden="true" />}
      <span ref={innerRef} className="magnetic-btn-inner">
        {children}
      </span>
    </button>
  );
}
