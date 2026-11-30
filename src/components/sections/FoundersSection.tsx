"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FOUNDERS } from "@/data/o2health";
import { VariableFontHoverByLetter } from "@/components/originkit/VariableFontHoverByLetter";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function FoundersSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  const floatRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerPosRef = useRef({
    x: 900,
    y: 450,
    tx: 900,
    ty: 450,
    active: false,
  });

  useEffect(() => {
    setIsFinePointer(window.matchMedia("(pointer: fine)").matches);
    pointerPosRef.current.x = window.innerWidth * 0.65;
    pointerPosRef.current.tx = window.innerWidth * 0.65;
    pointerPosRef.current.y = window.innerHeight * 0.5;
    pointerPosRef.current.ty = window.innerHeight * 0.5;

    let rafId = 0;
    const tick = () => {
      const pf = pointerPosRef.current;
      pf.x += (pf.tx - pf.x) * 0.14;
      pf.y += (pf.ty - pf.y) * 0.14;
      if (pf.active && floatRef.current) {
        floatRef.current.style.transform = `translate3d(${pf.x}px, ${pf.y}px, 0) translate(-50%, -50%) scale(1)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  pointerPosRef.current.active = hoveredIdx !== null && isFinePointer;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2200);
  };

  const copyText = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast(`Copied ${val}`);
    } catch {
      showToast(val);
    }
  };

  const activePortraitIdx = hoveredIdx ?? 0;

  return (
    <section
      id="team"
      data-nav-theme="dark"
      className="relative bg-[#173B4D] text-[#F6F7F9] py-28 sm:py-36"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-20">
          <div>
            <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#42BFA5] mb-4">
              The Founders
            </p>
            <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.7rem] leading-[1.03] tracking-[-0.04em] text-[#F6F7F9]">
              <VariableFontHoverByLetter
                label="The Minds Behind O2Health."
                fromWeight={300}
                toWeight={900}
                staggerDuration={18}
                staggerFrom="center"
              />
            </h2>
          </div>
          <p className="text-sm text-[#E8F6F3]/65 max-w-xs">
            Hover over any founder to preview their formal portrait. Click to
            expand direct phone, email, and LinkedIn channels.
          </p>
        </div>

        {/* HoverImageReveal Editorial Roster */}
        <div
          onMouseLeave={() => setHoveredIdx(null)}
          className="border-t hairline-light divide-y hairline-light"
        >
          {FOUNDERS.map((f, idx) => {
            const isHovered = hoveredIdx === idx;
            const isOpen = openIdx === idx;
            const isDimmed = hoveredIdx !== null && !isHovered;
            const imgFailed = Boolean(failedImages[f.id]);

            return (
              <article
                key={f.id}
                data-cursor="PROFILE"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseMove={(e) => {
                  if (!isFinePointer) return;
                  pointerPosRef.current.tx = Math.min(
                    window.innerWidth - 170,
                    Math.max(170, e.clientX + 190)
                  );
                  pointerPosRef.current.ty = Math.min(
                    window.innerHeight - 210,
                    Math.max(210, e.clientY)
                  );
                }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("button, a")) return;
                  setOpenIdx(isOpen ? null : idx);
                }}
                style={{ opacity: isDimmed ? 0.3 : 1 }}
                className="py-6 sm:py-8 transition-opacity duration-350"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-baseline gap-5 sm:gap-8">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#42BFA5]/75">
                      {f.id}
                    </span>
                    <div className="overflow-hidden relative inline-block h-[1.25em] font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.03em]">
                      <span
                        className="block leading-[1.25em] text-[#F6F7F9] transition-transform duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          transform: isHovered
                            ? "translateY(-100%)"
                            : "translateY(0%)",
                        }}
                      >
                        {f.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className="block leading-[1.25em] text-[#42BFA5] transition-transform duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          transform: isHovered
                            ? "translateY(-100%)"
                            : "translateY(0%)",
                        }}
                      >
                        {f.name}
                      </span>
                    </div>
                    <span className="hidden sm:inline font-sans text-xs text-[#E8F6F3]/45">
                      {f.arName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 pl-9 md:pl-0">
                    <span className="text-xs sm:text-sm text-[#E8F6F3]/70">
                      {f.role}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#42BFA5]/80">
                      {isOpen ? "− Close" : "+ Contact"}
                    </span>
                  </div>
                </div>

                {/* Expandable Contact Drawer */}
                <div
                  className="grid transition-[grid-template-rows] duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="pt-6 pl-0 sm:pl-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border-t border-[#E8F6F3]/10 mt-6">
                      <div className="lg:col-span-6 flex items-center gap-4">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#42BFA5]/40 bg-[#0B1A21] flex-shrink-0 flex items-center justify-center font-display font-bold text-sm text-[#42BFA5]">
                          <span>{f.initials}</span>
                          {!imgFailed && (
                            <Image
                              src={f.photo}
                              alt={f.name}
                              fill
                              sizes="64px"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [f.id]: true,
                                }))
                              }
                              className="object-cover object-top"
                            />
                          )}
                        </div>
                        <p className="text-sm text-[#E8F6F3]/78 leading-relaxed">
                          {f.focus}
                        </p>
                      </div>

                      <div className="lg:col-span-6 flex flex-wrap items-center lg:justify-end gap-3 text-xs">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyText(f.phone);
                          }}
                          data-cursor="INTERACT"
                          title="Copy phone number"
                          className="px-3.5 py-2 border hairline-light hover:border-[#42BFA5] hover:text-[#42BFA5] transition-colors font-mono"
                        >
                          {f.phone}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyText(f.email);
                          }}
                          data-cursor="INTERACT"
                          title="Copy email address"
                          className="px-3.5 py-2 border hairline-light hover:border-[#42BFA5] hover:text-[#42BFA5] transition-colors font-mono"
                        >
                          {f.email}
                        </button>
                        <MagneticButton
                          href={f.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          strength={0.22}
                          showGlow={false}
                          dataCursor="EXPLORE"
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#42BFA5] text-[#0B1A21] font-display font-semibold uppercase tracking-wider hover:bg-[#52d1b7] text-xs rounded-full"
                        >
                          <span>LinkedIn</span>
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="inline-block"
                            aria-hidden="true"
                          >
                            <path
                              d="M2.5 9.5L9.5 2.5M9.5 2.5H4.5M9.5 2.5V7.5"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </MagneticButton>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Floating Spring Landscape Portrait Frame (344x272px, Desktop pointer: fine) */}
      <div
        ref={floatRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[65] pointer-events-none overflow-hidden bg-white"
        style={{
          width: "344px",
          height: "272px",
          borderRadius: "14px",
          border: "1px solid rgba(66, 191, 165, 0.52)",
          boxShadow: "0 28px 64px rgba(6, 16, 22, 0.56)",
          opacity: hoveredIdx !== null && isFinePointer ? 1 : 0,
          transform:
            hoveredIdx !== null && isFinePointer
              ? undefined
              : "translate3d(-50%, -50%, 0) scale(0.92)",
          transition:
            "opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {FOUNDERS.map((f, idx) => {
          const imgFailed = Boolean(failedImages[f.id]);
          return (
            <div
              key={f.id}
              className="absolute inset-0 w-full h-full overflow-hidden bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translateY(${(idx - activePortraitIdx) * 100}%)`,
              }}
            >
              {/* Graceful Brand-Matched Initials Fallback */}
              <div
                className="absolute inset-0 flex flex-col justify-between p-5"
                style={{
                  background:
                    "linear-gradient(165deg, #FFFFFF 0%, #F1FAF8 52%, #173B4D 100%)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#173B4D]/70">
                    O2HEALTH · {f.id}
                  </span>
                  <span className="font-display font-bold text-xs text-[#173B4D]">
                    O<span className="text-[#42BFA5]">2</span>Health
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center my-auto">
                  <div className="w-20 h-20 rounded-full border-2 border-[#42BFA5]/70 bg-[#173B4D] text-[#E8F6F3] flex items-center justify-center font-display font-bold text-2xl shadow-lg">
                    {f.initials}
                  </div>
                </div>
                <div className="pt-2 border-t border-white/25">
                  <div className="font-display font-bold text-sm text-white truncate">
                    {f.name}
                  </div>
                  <div className="text-[11px] text-[#E8F6F3]/90 truncate">
                    {f.role}
                  </div>
                </div>
              </div>

              {!imgFailed && (
                <Image
                  src={f.photo}
                  alt={`${f.name} — O2Health Co-Founder`}
                  fill
                  sizes="344px"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [f.id]: true }))
                  }
                  className="object-cover object-top"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 px-4 py-3 bg-gradient-to-t from-[#0B1A21]/90 via-[#0B1A21]/45 to-transparent pointer-events-none">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display font-bold text-sm text-white truncate">
                    {f.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#42BFA5]">
                    {f.id}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clipboard Copy Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 right-6 z-[100] px-5 py-3 bg-[#42BFA5] text-[#0B1A21] font-display font-semibold text-xs tracking-wide shadow-xl transition-all duration-300 pointer-events-none ${
          toastMsg ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
        }`}
      >
        {toastMsg || "Copied to clipboard"}
      </div>
    </section>
  );
}
