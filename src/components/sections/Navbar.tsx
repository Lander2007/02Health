"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { NAV_ITEMS } from "@/data/o2health";
import { O2Logo } from "@/components/brand/O2Logo";
import { DirectionHover } from "@/components/originkit/DirectionHover";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useLenisNavigation } from "@/components/motion/LenisProvider";
import { ArrowUpRightIcon } from "@/components/brand/Icons";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function Navbar() {
  const [navTheme, setNavTheme] = useState<"dark" | "light">("dark");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollTo } = useLenisNavigation();

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-nav-theme]")
    );
    if (sections.length === 0) return;

    const ctx = gsap.context(() => {
      sections.forEach((sec) => {
        const theme =
          sec.getAttribute("data-nav-theme") === "light" ? "light" : "dark";
        ScrollTrigger.create({
          trigger: sec,
          start: "top 64px",
          end: "bottom 64px",
          onEnter: () => setNavTheme(theme),
          onEnterBack: () => setNavTheme(theme),
        });
      });
    });

    return () => ctx.revert();
  }, []);

  const isLight = navTheme === "light";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 lg:px-12 py-4 pointer-events-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Left: O2Health Emblem + Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("#hero");
          }}
          data-cursor="EXPLORE"
          aria-label="O2Health Home"
          className="pointer-events-auto inline-flex items-center transition-transform duration-300 hover:scale-[1.03]"
        >
          <O2Logo theme={isLight ? "dark" : "light"} />
        </a>

        {/* Center: Frosted Floating Pill with 6 DirectionHover Links */}
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto hidden lg:flex items-center gap-7 xl:gap-8 px-7 py-3 rounded-full border backdrop-blur-md transition-colors duration-300"
          style={{
            backgroundColor: isLight
              ? "rgba(246, 247, 249, 0.86)"
              : "rgba(11, 26, 33, 0.56)",
            borderColor: isLight
              ? "rgba(23, 59, 77, 0.14)"
              : "rgba(232, 246, 243, 0.14)",
            boxShadow: isLight
              ? "0 10px 28px rgba(23, 59, 77, 0.08)"
              : "0 10px 30px rgba(0, 0, 0, 0.26)",
            color: isLight ? "#173B4D" : "#F6F7F9",
          }}
        >
          {NAV_ITEMS.map((link) => (
            <DirectionHover
              key={link.href}
              label={link.label}
              href={link.href}
              hoverColor="#42BFA5"
              className="text-[14px] font-medium tracking-tight"
              dataCursor={link.cursor}
            />
          ))}
        </nav>

        {/* Right: Tactile Magnetic CONNECT CTA + Mobile Drawer Toggle */}
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="hidden sm:flex items-center">
            <MagneticButton
              href="#team"
              strength={0.32}
              dataCursor="EXPLORE"
              ariaLabel="Connect with the O2Health Founders"
              className="px-5 py-2.5 text-[12px] font-jakarta font-bold tracking-[0.14em] uppercase border backdrop-blur-md"
              style={{
                backgroundColor: isLight
                  ? "#173B4D"
                  : "rgba(17, 50, 66, 0.52)",
                color: "#E8F6F3",
                borderColor: isLight
                  ? "rgba(23, 59, 77, 0.28)"
                  : "rgba(66, 191, 165, 0.45)",
                boxShadow: isLight
                  ? "0 8px 22px rgba(23, 59, 77, 0.16)"
                  : "0 8px 22px rgba(6, 18, 25, 0.24)",
              }}
            >
              <span>Connect</span>
              <ArrowUpRightIcon className="magnetic-btn-arrow" size={13} />
            </MagneticButton>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden w-10 h-10 rounded-full border flex items-center justify-center backdrop-blur-md transition-colors ${
              isLight
                ? "border-[#173B4D]/25 text-[#173B4D] bg-[#F6F7F9]/80"
                : "border-[#E8F6F3]/25 text-[#F6F7F9] bg-[#0B1A21]/65"
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto lg:hidden mt-3 max-w-[1440px] mx-auto rounded-2xl bg-[#0B1A21]/95 border border-[#E8F6F3]/15 backdrop-blur-xl p-5 shadow-2xl"
          >
            <div className="grid grid-cols-2 gap-3 text-sm font-display font-medium text-[#E8F6F3]">
              {NAV_ITEMS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    scrollTo(link.href);
                  }}
                  className={`px-3 py-2.5 rounded-xl hover:bg-[#173B4D]/60 transition-colors ${
                    link.href === "#team" ? "text-[#42BFA5]" : ""
                  }`}
                >
                  {link.href === "#team" ? "Team & Founders" : link.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
