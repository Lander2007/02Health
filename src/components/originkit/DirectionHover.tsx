"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLenisNavigation } from "@/components/motion/LenisProvider";

interface DirectionHoverProps {
  label: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  hoverColor?: string;
  dataCursor?: string;
  target?: string;
  rel?: string;
}

export function DirectionHover({
  label,
  href,
  onClick,
  className = "",
  hoverColor = "#42BF45",
  dataCursor = "EXPLORE",
  target,
  rel,
}: DirectionHoverProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const { scrollTo } = useLenisNavigation();
  const [hoverState, setHoverState] = useState<"idle" | "top" | "bottom">("idle");
  const [lineBox, setLineBox] = useState<number>(14);

  const gapPx = 8;
  const step = lineBox + gapPx;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const computedSize = parseFloat(window.getComputedStyle(el).fontSize) || 14;
    setLineBox(Math.max(11, Math.round(computedSize * 0.98)));
  }, []);

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fromTop = e.clientY - rect.top < rect.height / 2;
    setHoverState(fromTop ? "top" : "bottom");
  };

  const handleMouseLeave = () => {
    setHoverState("idle");
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (href && href.startsWith("#")) {
      e.preventDefault();
      scrollTo(href);
    }
    onClick?.();
  };

  const translateY =
    hoverState === "idle" ? -step : hoverState === "top" ? 0 : -2 * step;

  const innerContent = (
    <span
      ref={containerRef}
      className="relative inline-block overflow-hidden select-none align-middle"
      style={{ height: `${lineBox}px` }}
    >
      <span
        className="flex flex-col will-change-transform"
        style={{
          gap: `${gapPx}px`,
          transform: `translateY(${translateY}px)`,
          transition: "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <span
          className="flex items-center whitespace-pre leading-none overflow-hidden"
          style={{ height: `${lineBox}px`, color: hoverColor }}
          aria-hidden="true"
        >
          {label}
        </span>
        <span
          className="flex items-center whitespace-pre leading-none overflow-hidden"
          style={{ height: `${lineBox}px` }}
        >
          {label}
        </span>
        <span
          className="flex items-center whitespace-pre leading-none overflow-hidden"
          style={{ height: `${lineBox}px`, color: hoverColor }}
          aria-hidden="true"
        >
          {label}
        </span>
      </span>
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        data-cursor={dataCursor}
        className={`inline-flex items-center ${className}`}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-cursor={dataCursor}
      className={`inline-flex items-center bg-transparent border-0 p-0 ${className}`}
    >
      {innerContent}
    </button>
  );
}
