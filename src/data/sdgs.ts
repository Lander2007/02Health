export interface SdgStampSpec {
  id: string;
  goalNumber: string;
  goalLabel: string;
  emphasisLabel: string;
  title: string;
  officialColor: string;
  inkDarkColor: string;
  description: string;
  footnote: string;
  tilt: string;
  iconKey: "sdg3" | "sdg11" | "sdg9";
  featured?: boolean;
}

export const SDG_STAMPS: SdgStampSpec[] = [
  {
    id: "sdg-3",
    goalNumber: "03",
    goalLabel: "GOAL 03",
    emphasisLabel: "Primary Emphasis",
    title: "Good Health and Well-being",
    officialColor: "#4C9F38",
    inkDarkColor: "#367827",
    description:
      "Supports awareness of indoor temperature, relative humidity, and air-quality-related indicators that influence comfort and well-being—contributing to the awareness goals behind Target 3.9 (reducing illnesses and deaths linked to hazardous air pollution and contamination).",
    footnote:
      "Contributes to environmental monitoring and awareness; does not diagnose, prevent, or treat medical conditions.",
    tilt: "-1.5deg",
    iconKey: "sdg3",
    featured: true,
  },
  {
    id: "sdg-11",
    goalNumber: "11",
    goalLabel: "GOAL 11",
    emphasisLabel: "Primary Emphasis",
    title: "Sustainable Cities and Communities",
    officialColor: "#FD9D24",
    inkDarkColor: "#B86B09",
    description:
      "Supports the vision of healthier, smarter indoor living spaces across homes, schools, and workplaces by making indoor environmental conditions understandable through connected IoT monitoring.",
    footnote: "Promoting smarter environmental awareness in everyday indoor spaces.",
    tilt: "1.4deg",
    iconKey: "sdg11",
    featured: true,
  },
  {
    id: "sdg-9",
    goalNumber: "09",
    goalLabel: "GOAL 09",
    emphasisLabel: "Supporting Goal",
    title: "Industry, Innovation and Infrastructure",
    officialColor: "#FD6925",
    inkDarkColor: "#BA4510",
    description:
      "Demonstrates practical application of IoT, embedded systems, ESP32 microcontrollers, environmental sensors, wireless communication, and mobile app engineering for accessible indoor monitoring.",
    footnote: "Applied connected hardware and software engineering prototype.",
    tilt: "-0.8deg",
    iconKey: "sdg9",
    featured: false,
  },
];
