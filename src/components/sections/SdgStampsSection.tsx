"use client";

import React, { useState } from "react";
import { SDG_COLLECTOR_STAMPS, type SdgCollectorStamp } from "@/data/o2health";

function SdgIcon({ iconKey }: { iconKey: SdgCollectorStamp["iconKey"] }) {
  switch (iconKey) {
    case "sdg3":
      return (
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="2 13 6 13 9 6 13 18 16 11 18 13 22 13" />
          <path
            d="M19 6.5a2.5 2.5 0 0 0-3.5 0L15 7l-.5-.5a2.5 2.5 0 0 0-3.5 3.5L15 14l4-4a2.5 2.5 0 0 0 0-3.5z"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "sdg11":
      return (
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="10" width="6" height="11" />
          <rect x="11" y="4" width="10" height="17" />
          <path d="M14 8h1M17 8h1M14 12h1M17 12h1M14 16h1M17 16h1M6 14h.01M6 17h.01" />
        </svg>
      );
    case "sdg9":
      return (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      );
  }
}

export function SdgStampsSection() {
  const [stampedMap, setStampedMap] = useState<Record<string, boolean>>({});

  const toggleStamp = (id: string) => {
    setStampedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="sdgs"
      data-nav-theme="light"
      className="relative bg-[#E8F6F3] text-[#25352F] py-28 sm:py-36 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="max-w-3xl mb-16 sm:mb-20">
          <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#173B4D]/65 mb-4">
            Sustainable Development Alignment
          </p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.03] tracking-[-0.04em] text-[#173B4D]">
            Aligned with the United Nations Sustainable Development Goals.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#25352F]/75 leading-relaxed">
            Three collector alignment stamps illustrating how indoor
            environmental monitoring supports healthier living awareness,
            sustainable communities, and applied engineering innovation.
          </p>
        </div>

        {/* 3 Perforated Collector Postage-Stamp Cards (5 / 4 / 3 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {SDG_COLLECTOR_STAMPS.map((stamp) => {
            const isStamped = Boolean(stampedMap[stamp.id]);
            const isCompact = stamp.id === "sdg-9";
            return (
              <div key={stamp.id} className={stamp.colSpanClass}>
                <div
                  className={`stamp-shell ${isStamped ? "is-stamped" : ""}`}
                  style={{ transform: `rotate(${stamp.tilt})` }}
                  data-cursor="INSPECT"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isStamped}
                  aria-label={`Stamp ${stamp.goalLabel} ${stamp.title}`}
                  onClick={() => toggleStamp(stamp.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleStamp(stamp.id);
                    }
                  }}
                >
                  <div className="stamp-perf-y">
                    <div
                      className={`stamp-perf-x stamp-paper-light ${
                        isCompact ? "p-4 sm:p-5" : "p-5 sm:p-6"
                      }`}
                    >
                      <div
                        className={`stamp-frame-light relative ${
                          isCompact ? "p-5" : "p-6 sm:p-7"
                        } ${
                          stamp.minHeightClass
                        } flex flex-col justify-between overflow-hidden`}
                        style={{ borderColor: stamp.borderAlpha }}
                      >
                        {/* Circular SVG Postmark Cancellation Seal */}
                        <svg
                          viewBox="0 0 180 120"
                          className={`stamp-postmark absolute pointer-events-none opacity-25 ${
                            isCompact
                              ? "w-32 h-22 -top-2 -right-4"
                              : "w-40 h-28 -top-1 -right-2"
                          }`}
                          style={{ color: stamp.inkDark }}
                          aria-hidden="true"
                        >
                          <g fill="none" stroke="currentColor" strokeWidth="1.4">
                            <circle cx="56" cy="56" r="44" />
                            <circle cx="56" cy="56" r="32" strokeDasharray="2 3" />
                            <path d="M98,38 Q116,30 134,38 T170,38" />
                            <path d="M102,52 Q120,44 138,52 T174,52" />
                            <path d="M98,66 Q116,58 134,66 T170,66" />
                            {!isCompact && (
                              <path d="M92,80 Q110,72 128,80 T164,80" />
                            )}
                          </g>
                          <text
                            x="56"
                            y="45"
                            textAnchor="middle"
                            fill="currentColor"
                            fontFamily="Poppins, sans-serif"
                            fontSize="7.5"
                            fontWeight="700"
                            letterSpacing="1.4"
                          >
                            O2HEALTH
                          </text>
                          <text
                            x="56"
                            y="57"
                            textAnchor="middle"
                            fill="currentColor"
                            fontFamily="monospace"
                            fontSize="6.8"
                            letterSpacing="1.1"
                          >
                            ALIGNED
                          </text>
                          <text
                            x="56"
                            y="69"
                            textAnchor="middle"
                            fill="currentColor"
                            fontFamily="monospace"
                            fontSize="7.2"
                            fontWeight="700"
                          >
                            UN SDG
                          </text>
                        </svg>

                        <div>
                          {/* Denomination Corner */}
                          <div
                            className={`flex items-baseline justify-between border-b border-[#173B4D]/15 ${
                              isCompact ? "pb-4" : "pb-5"
                            }`}
                          >
                            <div className="flex items-baseline gap-3">
                              <span
                                className={`font-display font-extrabold leading-none tracking-[-0.05em] ${
                                  isCompact
                                    ? "text-4xl sm:text-5xl"
                                    : "text-5xl sm:text-6xl"
                                }`}
                                style={{ color: stamp.officialColor }}
                              >
                                {stamp.number}
                              </span>
                              <div>
                                <div className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-[#173B4D]">
                                  {stamp.goalLabel}
                                </div>
                                <div
                                  className="font-mono text-[9.5px] uppercase tracking-[0.16em] mt-0.5"
                                  style={{ color: stamp.inkDark }}
                                >
                                  {stamp.emphasis}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Official SDG Icon Block + Title */}
                          <div className="mt-6 flex items-center gap-4">
                            <div
                              className={`${
                                isCompact ? "w-11 h-11" : "w-14 h-14"
                              } flex items-center justify-center text-white flex-shrink-0`}
                              style={{ backgroundColor: stamp.officialColor }}
                            >
                              <SdgIcon iconKey={stamp.iconKey} />
                            </div>
                            <h3
                              className={`font-display font-bold leading-tight tracking-[-0.03em] text-[#173B4D] ${
                                isCompact ? "text-lg" : "text-xl sm:text-2xl"
                              }`}
                            >
                              {stamp.title}
                            </h3>
                          </div>

                          <p
                            className={`mt-5 text-[#25352F]/80 leading-relaxed ${
                              isCompact ? "text-xs sm:text-sm" : "text-sm"
                            }`}
                          >
                            {stamp.body}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-dashed border-[#173B4D]/20 text-[11px] text-[#25352F]/65 leading-relaxed">
                          {stamp.footnote}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-12 text-xs text-[#25352F]/60 max-w-3xl leading-relaxed">
          O2Health is an independent student engineering project aligned with
          these sustainability principles and is not officially certified,
          endorsed by, or partnered with the United Nations.
        </p>
      </div>
    </section>
  );
}
