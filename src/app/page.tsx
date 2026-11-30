import React from "react";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutObjectivesSection } from "@/components/sections/AboutObjectivesSection";
import { HowItWorksHardwareSection } from "@/components/sections/HowItWorksHardwareSection";
import { MonitoringAppSection } from "@/components/sections/MonitoringAppSection";
import { TechnologySection } from "@/components/sections/TechnologySection";
import { SdgStampsSection } from "@/components/sections/SdgStampsSection";
import { FoundersSection } from "@/components/sections/FoundersSection";
import { FooterSection } from "@/components/sections/FooterSection";

export default function HomePage() {
  return (
    <LenisProvider>
      <CustomCursor />
      <Navbar />
      <main>
        <HeroSection />
        <AboutObjectivesSection />
        <HowItWorksHardwareSection />
        <MonitoringAppSection />
        <TechnologySection />
        <SdgStampsSection />
        <FoundersSection />
      </main>
      <FooterSection />
    </LenisProvider>
  );
}
