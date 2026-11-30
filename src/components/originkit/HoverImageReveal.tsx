"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import type { TeamMember } from "@/data/team";
import {
  ArrowUpRightIcon,
  CheckLineIcon,
  CopyLineIcon,
  LinkedInLineIcon,
  MailLineIcon,
  PhoneLineIcon,
} from "@/components/brand/Icons";

interface HoverImageRevealProps {
  members: TeamMember[];
  backgroundColor?: string;
  textColor?: string;
  dimColor?: string;
  imageWidth?: number;
  imageHeight?: number;
  rounded?: number;
}

export function HoverImageReveal({
  members,
  backgroundColor = "#173B4D",
  textColor = "#F6F7F9",
  dimColor = "rgba(232, 246, 243, 0.30)",
  imageWidth = 300,
  imageHeight = 380,
  rounded = 14,
}: HoverImageRevealProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const springX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.5 });

  useEffect(() => {
    setIsFinePointer(
      window.matchMedia("(pointer: fine) and (hover: hover)").matches
    );
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleListMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFinePointer) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const clampedX = Math.min(vw - imageWidth / 2 - 20, Math.max(imageWidth / 2 + 20, e.clientX + 76));
    const clampedY = Math.min(vh - imageHeight / 2 - 20, Math.max(imageHeight / 2 + 20, e.clientY));
    mouseX.set(clampedX);
    mouseY.set(clampedY);
  };

  const handleCopyEmail = async (member: TeamMember, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(member.email);
      setCopiedId(member.id);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Clipboard API blocked in restricted contexts; mailto remains functional
    }
  };

  const activePortraitIdx = hoveredIdx ?? 0;

  return (
    <>
      <div
        onMouseMove={handleListMove}
        onMouseLeave={() => setHoveredIdx(null)}
        style={{ backgroundColor }}
        className="border-t hairline-light divide-y hairline-light"
      >
        {members.map((member, idx) => {
          const isHovered = hoveredIdx === idx;
          const isOpen = openIdx === idx;
          const isDimmed = hoveredIdx !== null && !isHovered;

          return (
            <div
              key={member.id}
              onMouseEnter={() => setHoveredIdx(idx)}
              style={{
                opacity: isDimmed ? 1 : 1,
              }}
              className="transition-colors duration-300"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                data-cursor="PROFILE"
                className="w-full py-7 sm:py-9 text-left grid grid-cols-12 gap-4 items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#42BF45]"
              >
                <div className="col-span-2 sm:col-span-1 font-mono text-xs tracking-wider transition-colors duration-300" style={{ color: isDimmed ? dimColor : "rgba(232, 246, 243, 0.55)" }}>
                  0{idx + 1}
                </div>

                <div className="col-span-7 sm:col-span-6">
                  <div className="relative overflow-hidden inline-block leading-tight">
                    <span
                      className="block font-display font-bold text-2xl sm:text-4xl lg:text-[2.65rem] tracking-[-0.03em] transition-all duration-400"
                      style={{
                        color: isDimmed ? dimColor : textColor,
                        transform: isHovered ? "translateY(-105%)" : "translateY(0%)",
                      }}
                    >
                      {member.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="block absolute inset-0 font-display font-bold text-2xl sm:text-4xl lg:text-[2.65rem] tracking-[-0.03em] text-[#42BF45] transition-transform duration-400"
                      style={{
                        transform: isHovered ? "translateY(0%)" : "translateY(105%)",
                      }}
                    >
                      {member.name}
                    </span>
                  </div>
                  <div
                    className="mt-1 text-xs sm:text-sm transition-colors duration-300"
                    style={{ color: isDimmed ? dimColor : "rgba(232, 246, 243, 0.58)" }}
                  >
                    {member.arabicName}
                  </div>
                </div>

                <div
                  className="hidden sm:block sm:col-span-3 font-sans text-xs sm:text-sm transition-colors duration-300"
                  style={{ color: isDimmed ? dimColor : "rgba(232, 246, 243, 0.68)" }}
                >
                  {member.role}
                </div>

                <div className="col-span-3 sm:col-span-2 flex justify-end items-center gap-3">
                  <span
                    className="font-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-300"
                    style={{ color: isOpen ? "#42BF45" : isDimmed ? dimColor : "rgba(232, 246, 243, 0.72)" }}
                  >
                    {isOpen ? "Close" : "Contact"}
                  </span>
                  <span
                    className="w-7 h-7 border flex items-center justify-center font-mono text-sm transition-colors duration-300"
                    style={{
                      borderColor: isOpen ? "#42BF45" : "rgba(232, 246, 243, 0.22)",
                      color: isOpen ? "#42BF45" : textColor,
                    }}
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-8 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start border-t border-[#E8F6F3]/10">
                      {/* Portrait shown inline on touch/small screens and accessible inside drawer */}
                      <div className="lg:col-span-3 flex items-center gap-4 pt-2">
                        <div
                          className="relative w-20 h-24 overflow-hidden shrink-0 border border-[#42BF45]/35 bg-[#09161D]"
                          style={{ borderRadius: `${rounded - 4}px` }}
                        >
                          <Image
                            src={member.image}
                            alt={`${member.name} formal portrait`}
                            fill
                            sizes="80px"
                            className="object-cover"
                            style={{ objectPosition: member.objectPosition }}
                          />
                        </div>
                        <div>
                          <div className="font-display font-semibold text-sm text-[#F6F7F9]">
                            {member.name}
                          </div>
                          <div className="text-xs text-[#E8F6F3]/60 mt-0.5">
                            {member.role}
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                        <a
                          href={`tel:${member.phone}`}
                          data-cursor="CALL"
                          className="flex items-center justify-between gap-3 px-4 py-3.5 border hairline-light bg-[#09161D]/35 hover:border-[#42BF45] transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <PhoneLineIcon className="text-[#42BF45] shrink-0" />
                            <div className="min-w-0">
                              <div className="font-mono text-[10px] uppercase tracking-widest text-[#E8F6F3]/45">
                                Phone
                              </div>
                              <div className="font-mono text-xs sm:text-sm text-[#F6F7F9] truncate">
                                {member.phone}
                              </div>
                            </div>
                          </div>
                          <ArrowUpRightIcon className="text-[#E8F6F3]/40 group-hover:text-[#42BF45] shrink-0 transition-colors" />
                        </a>

                        <div className="flex items-center justify-between gap-2 px-4 py-3.5 border hairline-light bg-[#09161D]/35 hover:border-[#42BF45] transition-colors">
                          <a
                            href={`mailto:${member.email}`}
                            data-cursor="MAIL"
                            className="flex items-center gap-3 min-w-0 flex-1"
                          >
                            <MailLineIcon className="text-[#42BF45] shrink-0" />
                            <div className="min-w-0">
                              <div className="font-mono text-[10px] uppercase tracking-widest text-[#E8F6F3]/45">
                                Email
                              </div>
                              <div className="text-xs sm:text-sm text-[#F6F7F9] truncate">
                                {member.email}
                              </div>
                            </div>
                          </a>
                          <button
                            type="button"
                            onClick={(e) => handleCopyEmail(member, e)}
                            aria-label={`Copy email address ${member.email}`}
                            data-cursor="COPY"
                            className="p-2 border hairline-light text-[#E8F6F3]/70 hover:text-[#42BF45] hover:border-[#42BF45] transition-colors shrink-0"
                          >
                            {copiedId === member.id ? (
                              <CheckLineIcon className="text-[#42BF45]" />
                            ) : (
                              <CopyLineIcon />
                            )}
                          </button>
                        </div>

                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="PROFILE"
                          className="flex items-center justify-between gap-3 px-4 py-3.5 border hairline-light bg-[#09161D]/35 hover:border-[#42BF45] transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <LinkedInLineIcon className="text-[#42BF45] shrink-0" />
                            <div className="min-w-0">
                              <div className="font-mono text-[10px] uppercase tracking-widest text-[#E8F6F3]/45">
                                LinkedIn
                              </div>
                              <div className="text-xs sm:text-sm text-[#F6F7F9] truncate">
                                View Profile
                              </div>
                            </div>
                          </div>
                          <ArrowUpRightIcon className="text-[#E8F6F3]/40 group-hover:text-[#42BF45] shrink-0 transition-colors" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Desktop Floating Spring Portrait Frame */}
      {isFinePointer && (
        <motion.div
          aria-hidden="true"
          className="fixed top-0 left-0 z-[65] pointer-events-none overflow-hidden bg-[#09161D]"
          style={{
            width: `${imageWidth}px`,
            height: `${imageHeight}px`,
            borderRadius: `${rounded}px`,
            border: "1px solid rgba(66, 191, 69, 0.35)",
            boxShadow: "0 28px 64px rgba(6, 16, 22, 0.56)",
            x: springX,
            y: springY,
            translateX: "-50%",
            translateY: "-50%",
          }}
          animate={{
            opacity: hoveredIdx !== null ? 1 : 0,
            scale: hoveredIdx !== null ? 1 : 0.92,
          }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {members.map((member, idx) => (
            <div
              key={member.id}
              className="absolute inset-0 w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translateY(${(idx - activePortraitIdx) * 100}%)`,
              }}
            >
              <Image
                src={member.image}
                alt=""
                fill
                sizes={`${imageWidth}px`}
                className="object-cover"
                style={{ objectPosition: member.objectPosition }}
              />
              <div
                className="absolute inset-x-0 bottom-0 px-4 py-3 bg-gradient-to-t from-[#09161D]/90 via-[#09161D]/55 to-transparent"
              >
                <div className="font-display font-semibold text-sm text-[#F6F7F9]">
                  {member.name}
                </div>
                <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#42BF45]">
                  {member.arabicName}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Copy Toast Notification */}
      <AnimatePresence>
        {copiedId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-[100] px-5 py-3 bg-[#42BF45] text-[#09161D] font-display font-semibold text-xs tracking-wide shadow-xl pointer-events-none flex items-center gap-2"
          >
            <CheckLineIcon size={15} />
            <span>Email copied to clipboard</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
