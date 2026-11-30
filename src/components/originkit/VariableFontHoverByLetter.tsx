"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

interface VariableFontHoverByLetterProps {
  label: string;
  fromWeight?: number;
  toWeight?: number;
  staggerDuration?: number;
  staggerFrom?: "first" | "center" | "last";
  className?: string;
  dataCursor?: string;
}

export function VariableFontHoverByLetter({
  label,
  fromWeight = 300,
  toWeight = 900,
  staggerDuration = 25,
  staggerFrom = "center",
  className = "",
  dataCursor = "INTERACT",
}: VariableFontHoverByLetterProps) {
  const [hovered, setHovered] = useState(false);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const letters = useMemo(() => label.split(""), [label]);
  const centerIndex = (letters.length - 1) / 2;

  const getDelay = (idx: number) => {
    if (staggerFrom === "first") return idx * staggerDuration;
    if (staggerFrom === "last") return (letters.length - 1 - idx) * staggerDuration;
    return Math.round(Math.abs(idx - centerIndex) * staggerDuration);
  };

  const handleEnter = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    setHovered(true);
  };

  const handleLeave = () => {
    leaveTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, 55);
  };

  return (
    <span
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      data-cursor={dataCursor}
      className={`inline-block cursor-default ${className}`}
      style={{
        fontFamily:
          '"InterVariableFramer", var(--font-inter), "Inter", system-ui, sans-serif',
      }}
    >
      <span className="sr-only">{label}</span>
      {letters.map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          aria-hidden="true"
          className="inline-block whitespace-pre will-change-[font-variation-settings]"
          style={{
            fontVariationSettings: `'wght' ${hovered ? toWeight : fromWeight}`,
            transition:
              "font-variation-settings 0.54s cubic-bezier(0.34, 1.56, 0.64, 1)",
            transitionDelay: `${getDelay(idx)}ms`,
          }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}
