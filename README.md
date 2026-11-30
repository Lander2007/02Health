# O2Health — IoT Indoor Environmental Monitoring Platform

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![GSAP](https://img.shields.io/badge/GSAP-3.12-88CE02?style=flat&logo=greensock)](https://greensock.com/gsap/)
[![Lenis](https://img.shields.io/badge/Lenis-Smooth_Scroll-black)](https://github.com/darkroomengineering/lenis)

Official interactive showcase and web platform for **O2Health** — an IoT-powered indoor environmental monitoring platform built around an ESP32 microcontroller, multi-sensor telemetry, local Wi-Fi transmission, and mobile application interface.

---

## 🔬 Project Overview

O2Health bridges low-cost embedded hardware with real-time indoor environmental telemetry:
- **Verified Hardware Field (7 Components):**
  1. `ESP32 Microcontroller` (Dual-core 240MHz, integrated Wi-Fi & ADC)
  2. `DHT22 Sensor` (Calibrated capacitive humidity & NTC temperature)
  3. `MQ-135 Sensor` (Air quality & gas-sensing semiconductor, CO2/NH3/benzene detection)
  4. `MQ-2 Sensor` (Combustible gas & smoke detection)
  5. `16×2 I2C LCD` (Local real-time physical display readout)
  6. `RGB Status LEDs` (Immediate optical warning indicators)
  7. `PWM Ventilation Fan` (Closed-loop automated air circulation trigger)

- **Local Connectivity:**
  Local Wi-Fi Access Point (AP) mode with HTTP endpoints delivering real-time JSON telemetry directly to the companion mobile application with zero mandatory cloud dependencies.

---

## 🎨 Creative Engineering & Motion System

- **Smooth Scrolling:** `Lenis` synchronized with `gsap` + `ScrollTrigger` via `gsap.ticker` and `gsap.context()`.
- **Custom Shaders & Canvas:**
  - `VelourBolster`: WebGL2 plush velour cloth buttons with 120Hz CPU spring lattice and grazing sheen.
  - `FibreArc`: Ambient WebGL particle fiber stream reacting dynamically to cursor field currents.
  - `VectorWordmark`: Interactive WebGL Voronoi coordinate grid with live bezier anchor manipulation.
- **Architectural Micro-Typography:**
  - `Poppins` (500–800) for authoritative architectural headings.
  - `Inter` & `InterVariable` (100–900) for data grids and variable-weight interactive labels.
  - `Plus Jakarta Sans` for tactile UI elements.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18.18+ or 20+
- npm 9+ or pnpm / yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Lander2007/02Health.git
cd 02Health

# Install dependencies
npm install

# Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
# Run type check
npm run typecheck

# Run linter
npm run lint

# Build production bundle
npm run build

# Start production server
npm run start
```

---

## 📁 Repository Structure

```
├── public/
│   ├── fonts/           # Variable font binaries (InterVariable.woff2)
│   ├── founders/        # Co-founder portraits (abed, adel, ali, hashem, mariam)
│   └── team/            # Team asset mirrors
├── src/
│   ├── app/
│   │   ├── globals.css  # Brand tokens, font definitions, and base layer styles
│   │   ├── icon.svg     # Brand favicon
│   │   ├── layout.tsx   # Root layout with fonts & metadata
│   │   └── page.tsx     # Full showcase page composition
│   ├── components/
│   │   ├── motion/      # Lenis, CustomCursor, CurvedMarquee, DomeWipe
│   │   ├── originkit/   # VelourBolster, FibreArc, VectorWordmark shaders
│   │   ├── sections/    # Navbar, Hero, About, Hardware, Mobile, Tech, SDGs, Founders, Footer
│   │   └── ui/          # MagneticButton, technical badges, interactive toggles
│   ├── data/            # Centralized hardware telemetry, team, and scenario data
│   └── types/           # Strict TypeScript contracts for hardware, sensors & states
├── eslint.config.mjs    # ESLint configuration
├── next.config.ts       # Next.js build configuration
├── package.json         # Dependencies & scripts
└── tsconfig.json        # TypeScript configuration
```

---

## 👥 Foundational Engineering Team

- **Abed (عابد):** Embedded Systems & ESP32 Firmware Architecture
- **Mariam (مريم):** IoT Sensor Integration & Environmental Telemetry
- **Ali (علي):** Mobile Application Architecture & Real-Time Sync
- **Hashem (هاشم):** Hardware Prototyping & Enclosure CAD
- **Adel (عادل):** Industrial Design & Technical Validation

---

## 📄 License

Academic / Prototype Project — All rights reserved © 2026 O2Health.
