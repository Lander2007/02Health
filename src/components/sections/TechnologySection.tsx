import React from "react";
import { ENGINEERING_FIELDS, TECH_STACK_ITEMS } from "@/data/o2health";

export function TechnologySection() {
  return (
    <section
      id="technology"
      data-nav-theme="dark"
      className="relative bg-[#173B4D] text-[#F6F7F9] py-24 sm:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="pb-12 border-b hairline-light flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="font-display text-[11px] font-semibold tracking-[0.22em] uppercase text-[#42BFA5] mb-3">
              Project Engineering &amp; Technologies
            </p>
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.04em] text-[#F6F7F9]">
              Built on Verified Hardware &amp; Software Disciplines.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#E8F6F3]/65 max-w-md lg:text-right">
            Only confirmed prototype technologies and core engineering fields
            directly powering O2Health are listed below.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Verified Technologies 3x3 Matrix */}
          <div className="lg:col-span-6">
            <h3 className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#42BFA5] mb-6">
              Verified Technology Stack
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 border-t border-l hairline-light">
              {TECH_STACK_ITEMS.map((item) => (
                <div
                  key={item.name}
                  className="p-5 border-r border-b hairline-light"
                >
                  <div className="font-display font-bold text-base text-[#F6F7F9]">
                    {item.name}
                  </div>
                  <div className="mt-1 text-[11px] text-[#E8F6F3]/55">
                    {item.role}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Engineering Disciplines */}
          <div className="lg:col-span-6">
            <h3 className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#42BFA5] mb-6">
              Engineering Fields
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y hairline-light border-t border-b hairline-light text-sm text-[#E8F6F3]/85">
              {ENGINEERING_FIELDS.map((field, idx) => (
                <div
                  key={field}
                  className={`py-4 flex items-center justify-between ${
                    idx % 2 === 0 ? "pr-4" : "sm:pl-4"
                  }`}
                >
                  <span>{field}</span>
                  <span className="font-mono text-[10px] text-[#E8F6F3]/40">
                    0{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
