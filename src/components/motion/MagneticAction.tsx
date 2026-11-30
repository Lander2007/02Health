"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useLenisNavigation } from "./LenisProvider";

interface MagneticActionProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  dataCursor?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  outerStrength?: number;
  innerStrength?: number;
}

export function MagneticAction({
  children,
  href,
  onClick,
  className = "",
  dataCursor = "EXPLORE",
  target,
  rel,
  ariaLabel,
  outerStrength = 0.32,
  innerStrength = 0.16,
}: MagneticActionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollTo } = useLenisNavigation();

  const outerX = useMotionValue(0);
  const outerY = useMotionValue(0);
  const innerX = useMotionValue(0);
  const innerY = useMotionValue(0);

  const springConfig = { stiffness: 300, damping: 20, mass: 0.6 };
  const sOuterX = useSpring(outerX, springConfig);
  const sOuterY = useSpring(outerY, springConfig);
  const sInnerX = useSpring(innerX, springConfig);
  const sInnerY = useSpring(innerY, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    outerX.set(dx * outerStrength);
    outerY.set(dy * outerStrength);
    innerX.set(dx * innerStrength);
    innerY.set(dy * innerStrength);
  };

  const handleMouseLeave = () => {
    outerX.set(0);
    outerY.set(0);
    innerX.set(0);
    innerY.set(0);
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (href && href.startsWith("#")) {
      e.preventDefault();
      scrollTo(href);
    }
    onClick?.();
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: sOuterX, y: sOuterY }}
      className="inline-block"
      data-cursor={dataCursor}
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={ariaLabel}
          onClick={handleAnchorClick}
          className={className}
        >
          <motion.span
            style={{ x: sInnerX, y: sInnerY }}
            className="inline-flex items-center gap-2"
          >
            {children}
          </motion.span>
        </a>
      ) : (
        <button
          type="button"
          aria-label={ariaLabel}
          onClick={onClick}
          className={className}
        >
          <motion.span
            style={{ x: sInnerX, y: sInnerY }}
            className="inline-flex items-center gap-2"
          >
            {children}
          </motion.span>
        </button>
      )}
    </motion.div>
  );
}
