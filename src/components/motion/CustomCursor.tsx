"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hiddenOverVelour, setHiddenOverVelour] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { stiffness: 460, damping: 34, mass: 0.45 });
  const springY = useSpring(mouseY, { stiffness: 460, damping: 34, mass: 0.45 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    if (!fine) return;

    setEnabled(true);
    document.body.classList.add("o2-custom-cursor-active");

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
    };

    const onLeave = () => {
      setVisible(false);
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const velour = el.closest("[data-velour='true']");
      if (velour) {
        const cursorAttr = velour.getAttribute("data-cursor");
        if (cursorAttr === "HOLD") {
          setHiddenOverVelour(false);
          setLabel("HOLD");
        } else {
          setHiddenOverVelour(true);
          setLabel(null);
        }
        return;
      }
      setHiddenOverVelour(false);
      const target = el.closest("[data-cursor]");
      if (target) {
        setLabel(target.getAttribute("data-cursor"));
      } else {
        setLabel(null);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseover", onOver);

    return () => {
      document.body.classList.remove("o2-custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseover", onOver);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const isHold = label === "HOLD";
  const hasLabel = Boolean(label);
  const isVisible = visible && !hiddenOverVelour;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none flex items-center justify-center rounded-full"
      style={{
        x: springX,
        y: springY,
        translateX: "-50%",
        translateY: "-50%",
      }}
      animate={{
        opacity: isVisible ? 1 : 0,
        width: isHold ? 78 : hasLabel ? "auto" : 10,
        height: isHold ? 78 : hasLabel ? 30 : 10,
        paddingLeft: isHold ? 0 : hasLabel ? 14 : 0,
        paddingRight: isHold ? 0 : hasLabel ? 14 : 0,
        backgroundColor: isHold
          ? "rgba(66, 191, 165, 0.96)"
          : hasLabel
          ? "rgba(11, 26, 33, 0.92)"
          : "#42BFA5",
        border: isHold
          ? "1px solid #E8F6F3"
          : hasLabel
          ? "1px solid rgba(66, 191, 165, 0.55)"
          : "1px solid transparent",
        boxShadow: hasLabel ? "0 10px 26px rgba(6, 16, 22, 0.36)" : "none",
      }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
    >
      <AnimatePresence mode="wait">
        {label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.16 }}
            className="font-display text-[9.5px] font-bold tracking-[0.16em] uppercase whitespace-nowrap"
            style={{ color: isHold ? "#09161D" : "#E8F6F3" }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
