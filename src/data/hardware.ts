export interface WorkflowStep {
  id: string;
  stepNumber: string;
  short: string;
  title: string;
  description: string;
}

export interface HardwareComponentSpec {
  id: string;
  code: string;
  short: string;
  name: string;
  category: string;
  tilt: string;
  primaryFunction: string;
  readingType: string;
  systemRole: string;
  technicalNote: string;
  iconKey: "esp32" | "dht22" | "mq135" | "mq2" | "lcd" | "leds" | "fan";
}

export interface ArchitectureLayer {
  layerNumber: string;
  title: string;
  summary: string;
  accent?: boolean;
}

export interface TechStackItem {
  name: string;
  role: string;
}

export const SYSTEM_WORKFLOW: WorkflowStep[] = [
  {
    id: "env",
    stepNumber: "01",
    short: "Indoor Environment",
    title: "1. Indoor Environmental Conditions",
    description:
      "Connected sensors continuously observe ambient temperature, relative humidity, and gas-related air-quality indicators inside the monitored indoor space.",
  },
  {
    id: "sensors",
    stepNumber: "02",
    short: "Sensors",
    title: "2. DHT22, MQ-135 & MQ-2 Acquisition",
    description:
      "The DHT22, MQ-135, and MQ-2 modules measure thermal, moisture, and gas-related indoor environmental inputs simultaneously.",
  },
  {
    id: "esp32",
    stepNumber: "03",
    short: "ESP32 Controller",
    title: "3. ESP32 Hardware Coordination",
    description:
      "The ESP32 microcontroller reads all connected sensor lines, manages on-device indicators, and runs the embedded monitoring cycle.",
  },
  {
    id: "firmware",
    stepNumber: "04",
    short: "Firmware Processing",
    title: "4. Embedded C/C++ Firmware Processing",
    description:
      "Firmware converts raw sensor inputs into structured environmental measurements, updates the LCD readout and status LEDs, and drives the PWM ventilation fan where implemented.",
  },
  {
    id: "wifi-ap",
    stepNumber: "05",
    short: "Local Wi-Fi AP",
    title: "5. Local Wi-Fi Access Point (O2Health)",
    description:
      "The ESP32 creates its own local Wi-Fi Access Point with SSID O2Health so the mobile app can connect directly with zero internet requirement.",
  },
  {
    id: "http-json",
    stepNumber: "06",
    short: "HTTP JSON API",
    title: "6. Local JSON Telemetry Endpoint",
    description:
      "Processed readings are served locally over HTTP as structured JSON at GET http://192.168.4.1/api.",
  },
  {
    id: "mobile-app",
    stepNumber: "07",
    short: "Mobile App",
    title: "7. Flutter / Dart Mobile Reception",
    description:
      "The mobile prototype fetches the local JSON feed, validates device status, and organizes incoming values for effortless inspection.",
  },
  {
    id: "dashboard-alerts",
    stepNumber: "08",
    short: "Dashboard & Alerts",
    title: "8. Visualization & Smart Notifications",
    description:
      "The interface presents readable environmental values, trend curves, status categories, a 0–100 prototype score, and threshold notifications.",
  },
];

export const VERIFIED_HARDWARE: HardwareComponentSpec[] = [
  {
    id: "esp32",
    code: "HW-01",
    short: "ESP32",
    name: "ESP32 Microcontroller",
    category: "Main Controller · Unit 01",
    tilt: "-1.5deg",
    primaryFunction:
      "Central embedded microcontroller responsible for reading sensor channels, processing environmental data, and hosting the local Wi-Fi HTTP server.",
    readingType: "Digital & analog sensor acquisition; serves JSON over HTTP.",
    systemRole:
      "Coordinates DHT22, MQ-135, and MQ-2 sensors, drives the LCD, status LEDs, and PWM fan, and hosts SSID O2Health at 192.168.4.1.",
    technicalNote:
      "Designed for standalone local operation without external internet dependencies in the current prototype.",
    iconKey: "esp32",
  },
  {
    id: "dht22",
    code: "HW-02",
    short: "DHT22",
    name: "DHT22 Sensor",
    category: "Temperature & Humidity · Unit 02",
    tilt: "1.2deg",
    primaryFunction:
      "Monitors ambient indoor temperature and relative humidity inside the space.",
    readingType: "Ambient temperature (°C) and relative humidity (%) digital signal.",
    systemRole:
      "Establishes baseline indoor thermal and moisture awareness to interpret everyday room comfort.",
    technicalNote:
      "Presented strictly according to prototype integration without unverified laboratory calibration claims.",
    iconKey: "dht22",
  },
  {
    id: "mq135",
    code: "HW-03",
    short: "MQ-135",
    name: "MQ-135 Sensor",
    category: "Air-Quality Indicator · Unit 03",
    tilt: "-1.1deg",
    primaryFunction:
      "Gas and air-quality-related sensor supplying general indoor air-quality indicator readings.",
    readingType: "Analog gas-related air-quality signal read by the ESP32 ADC.",
    systemRole:
      "Supports general indoor air-quality awareness and contributes to status level visualization.",
    technicalNote:
      "Not described as a certified CO2 sensor and does not claim to isolate or measure every indoor air pollutant.",
    iconKey: "mq135",
  },
  {
    id: "mq2",
    code: "HW-04",
    short: "MQ-2",
    name: "MQ-2 Sensor",
    category: "Gas Sensor · Unit 04",
    tilt: "1.4deg",
    primaryFunction:
      "Gas sensor providing gas-related environmental indicator readings within the sensor array.",
    readingType: "Analog gas-related indicator signal processed by firmware.",
    systemRole:
      "Enhances indoor gas-related environmental monitoring alongside temperature, humidity, and air-quality awareness.",
    technicalNote:
      "Positioned strictly for indoor environmental gas-related monitoring—not as a certified gas, smoke, or hazard alarm.",
    iconKey: "mq2",
  },
  {
    id: "lcd",
    code: "HW-05",
    short: "LCD",
    name: "LCD Display",
    category: "On-Device Readout · Unit 05",
    tilt: "-1.3deg",
    primaryFunction:
      "Displays live environmental readings directly on the physical O2Health hardware unit.",
    readingType: "Local character display driven directly by ESP32 firmware.",
    systemRole:
      "Makes room measurements immediately visible inside the space even without opening the mobile app.",
    technicalNote:
      "Complements the Flutter mobile interface with standalone physical visibility.",
    iconKey: "lcd",
  },
  {
    id: "leds",
    code: "HW-06",
    short: "LEDs",
    name: "Status LEDs",
    category: "Visual Feedback · Unit 06",
    tilt: "1.1deg",
    primaryFunction:
      "Provides quick visual light indicators reflecting monitored indoor conditions at a glance.",
    readingType: "Discrete GPIO status outputs controlled by ESP32 firmware.",
    systemRole:
      "Offers instant ambient feedback directly from the enclosure without needing a screen interaction.",
    technicalNote:
      "Maps cleanly to the prototype environmental status categories.",
    iconKey: "leds",
  },
  {
    id: "pwm-fan",
    code: "HW-07",
    short: "PWM Fan",
    name: "PWM-Controlled Ventilation Fan",
    category: "Ventilation Output · Unit 07",
    tilt: "-1.0deg",
    primaryFunction:
      "Variable-speed ventilation fan controlled via Pulse-Width Modulation (PWM) from the ESP32 where implemented.",
    readingType: "PWM duty-cycle output signal generated by the ESP32 controller.",
    systemRole:
      "Demonstrates how local environmental monitoring can actuate physical airflow response inside the hardware prototype.",
    technicalNote:
      "Operates according to implemented firmware rules during prototype demonstration.",
    iconKey: "fan",
  },
];

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    layerNumber: "Layer 01",
    title: "Physical Environment",
    summary: "The indoor space whose ambient temperature, humidity, and air conditions are monitored.",
  },
  {
    layerNumber: "Layer 02",
    title: "Sensors",
    summary: "DHT22, MQ-135, and MQ-2 sensor modules capturing room environmental inputs.",
  },
  {
    layerNumber: "Layer 03",
    title: "Embedded Controller",
    summary: "ESP32 microcontroller interfacing the sensor array, LCD, status LEDs, and PWM fan.",
  },
  {
    layerNumber: "Layer 04",
    title: "Firmware & Data Processing",
    summary: "Embedded C/C++ logic reading inputs, processing values, and formatting telemetry.",
  },
  {
    layerNumber: "Layer 05",
    title: "Communication",
    summary: "Local Wi-Fi AP (O2Health) serving JSON over HTTP at 192.168.4.1/api.",
    accent: true,
  },
  {
    layerNumber: "Layer 06",
    title: "Mobile Application",
    summary: "Flutter / Dart interface displaying scores, trends, notifications, and device status.",
  },
];

export const CONFIRMED_TECH_STACK: TechStackItem[] = [
  { name: "ESP32", role: "Microcontroller" },
  { name: "Embedded C/C++", role: "Device Firmware" },
  { name: "DHT22", role: "Temp & Humidity" },
  { name: "MQ-135", role: "Air-Quality Indicator" },
  { name: "MQ-2", role: "Gas Sensor" },
  { name: "Wi-Fi", role: "Local AP Mode" },
  { name: "HTTP", role: "Local REST API" },
  { name: "JSON", role: "Telemetry Format" },
  { name: "Flutter / Dart", role: "Mobile Prototype" },
];

export const ENGINEERING_DISCIPLINES: string[] = [
  "Internet of Things (IoT)",
  "Embedded Systems",
  "Electronics",
  "Sensor Integration",
  "Wireless Communication",
  "Mobile App Development",
  "Environmental Data Monitoring",
  "UI/UX Design",
];

export const NAV_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Monitoring", href: "#monitoring" },
  { label: "Technology", href: "#technology" },
  { label: "SDGs", href: "#sdgs" },
  { label: "Team", href: "#team" },
] as const;
