export interface NavLinkItem {
  label: string;
  href: string;
  cursor: string;
}

export const NAV_ITEMS: NavLinkItem[] = [
  { label: "About", href: "#about", cursor: "EXPLORE" },
  { label: "How It Works", href: "#how-it-works", cursor: "INSPECT" },
  { label: "Monitoring", href: "#monitoring", cursor: "INTERACT" },
  { label: "Technology", href: "#technology", cursor: "INSPECT" },
  { label: "SDGs", href: "#sdgs", cursor: "EXPLORE" },
  { label: "Team", href: "#team", cursor: "PROFILE" },
];

export interface ObjectiveItem {
  number: string;
  title: string;
  description: string;
  iconKey:
    | "thermometer"
    | "wind"
    | "pulse"
    | "chart"
    | "bell"
    | "mobile"
    | "leaf";
}

export const OBJECTIVES: ObjectiveItem[] = [
  {
    number: "01",
    title: "Indoor Environmental Monitoring",
    description:
      "Continuously observe key indoor environmental parameters including ambient temperature, relative humidity, and gas-related indicators.",
    iconKey: "thermometer",
  },
  {
    number: "02",
    title: "Air Quality Awareness",
    description:
      "Help occupants understand indoor air conditions and recognize potential air pollution indicators, including smoke as one possible indoor pollutant.",
    iconKey: "wind",
  },
  {
    number: "03",
    title: "Real-Time Environmental Information",
    description:
      "Collect and surface live environmental measurements through connected ESP32 hardware and a local Wi-Fi JSON API.",
    iconKey: "pulse",
  },
  {
    number: "04",
    title: "Data Visualization",
    description:
      "Transform raw sensor signals into understandable values, historical charts, environmental status categories, and an internal 0–100 score.",
    iconKey: "chart",
  },
  {
    number: "05",
    title: "Smart Environmental Notifications",
    description:
      "Inform occupants when monitored indoor readings shift away from preferred ranges or reach configured warning thresholds.",
    iconKey: "bell",
  },
  {
    number: "06",
    title: "Connected Monitoring Experience",
    description:
      "Unite embedded hardware with an approachable mobile interface designed for fast glanceable room awareness.",
    iconKey: "mobile",
  },
  {
    number: "07",
    title: "Healthier Indoor Spaces",
    description:
      "Encourage environmental awareness and support informed everyday decisions about indoor comfort and ventilation.",
    iconKey: "leaf",
  },
];

export interface WorkflowStepItem {
  short: string;
  title: string;
  desc: string;
}

export const WORKFLOW_STEPS: WorkflowStepItem[] = [
  {
    short: "Environment",
    title: "1. Indoor Environmental Measurement",
    desc: "Environmental sensors continuously sample ambient temperature, relative humidity, and gas-related air-quality indicators inside the monitored room.",
  },
  {
    short: "Sensors",
    title: "2. ESP32 Sensor Acquisition",
    desc: "The ESP32 microcontroller reads incoming signals from the connected DHT22, MQ-135, and MQ-2 sensor modules.",
  },
  {
    short: "Firmware",
    title: "3. Embedded Firmware Processing",
    desc: "Embedded C/C++ firmware processes raw sensor values, updates local LCD and status LEDs, and manages the PWM ventilation fan where implemented.",
  },
  {
    short: "Local API",
    title: "4. Local HTTP JSON Endpoint",
    desc: "The ESP32 exposes processed environmental readings as structured JSON at GET http://192.168.4.1/api over its local Wi-Fi Access Point.",
  },
  {
    short: "Wi-Fi AP",
    title: "5. Direct Local Connection",
    desc: "The mobile application connects directly to the ESP32 Wi-Fi Access Point (SSID: O2Health) without needing an external internet connection.",
  },
  {
    short: "Data Sync",
    title: "6. Mobile Data Reception",
    desc: "The Flutter/Dart mobile prototype receives the JSON payload, validates device connectivity, and calculates the display state.",
  },
  {
    short: "Dashboard",
    title: "7. Dashboards & Trend Charts",
    desc: "Readings are visualized as readable values, historical trend curves, environmental status levels, and the 0–100 prototype Air Quality Score.",
  },
  {
    short: "Alerts",
    title: "8. Environmental Notifications",
    desc: "When monitored readings move outside preferred comfort bounds or reach configured warning levels, the application surfaces clear environmental alerts.",
  },
];

export interface HardwareStampItem {
  code: string;
  name: string;
  short: string;
  category: string;
  tilt: string;
  fn: string;
  readings: string;
  role: string;
  note: string;
  iconKey: "esp32" | "dht22" | "mq135" | "mq2" | "lcd" | "leds" | "fan";
}

export const HARDWARE_STAMPS: HardwareStampItem[] = [
  {
    code: "HW-01",
    name: "ESP32 Microcontroller",
    short: "ESP32",
    category: "Main Microcontroller · Unit 01",
    tilt: "-1.5deg",
    fn: "Central embedded controller responsible for acquiring sensor signals, processing environmental readings, and hosting the local wireless interface.",
    readings: "Digital & analog sensor inputs; serves structured JSON over HTTP.",
    role: 'Coordinates connected hardware, hosts Wi-Fi AP "O2Health" (192.168.4.1/api), and drives local outputs.',
    note: "Operates locally over Wi-Fi AP with zero internet requirement for local hardware communication.",
    iconKey: "esp32",
  },
  {
    code: "HW-02",
    name: "DHT22 Sensor",
    short: "DHT22",
    category: "Temperature & Humidity · Unit 02",
    tilt: "1.2deg",
    fn: "Measures ambient indoor temperature and relative humidity inside the monitored room.",
    readings: "Ambient temperature (°C) and relative humidity (%).",
    role: "Provides essential thermal and moisture context needed to interpret indoor environmental comfort.",
    note: "Presented according to verified prototype capabilities without unverified calibration claims.",
    iconKey: "dht22",
  },
  {
    code: "HW-03",
    name: "MQ-135 Sensor",
    short: "MQ-135",
    category: "Gas / Air-Quality Indicator · Unit 03",
    tilt: "-1.1deg",
    fn: "Provides gas-related sensor readings used as an indicator for general indoor air-quality awareness.",
    readings: "Analog gas-related indicator signal processed by the ESP32.",
    role: "Contributes to indoor air-quality status awareness alongside ambient comfort readings.",
    note: "Not described as a certified CO2 measurement device and does not claim to measure every air pollutant.",
    iconKey: "mq135",
  },
  {
    code: "HW-04",
    name: "MQ-2 Sensor",
    short: "MQ-2",
    category: "Gas Sensor · Unit 04",
    tilt: "1.4deg",
    fn: "Gas sensor module providing gas-related environmental readings within the indoor monitoring node.",
    readings: "Analog gas-related indicator signal monitored by firmware.",
    role: "Supports gas-related indoor environmental awareness as part of the multi-sensor monitoring array.",
    note: "Described strictly for verified gas-related environmental monitoring—not as a certified smoke or hazard alarm.",
    iconKey: "mq2",
  },
  {
    code: "HW-05",
    name: "LCD Display",
    short: "LCD",
    category: "Local Readout · Unit 05",
    tilt: "-1.3deg",
    fn: "Displays live environmental values directly on the hardware enclosure for immediate glanceable reading.",
    readings: "Local character display driven by ESP32 firmware.",
    role: "Allows occupants in the room to read current environmental status even without opening the mobile app.",
    note: "On-device visual output supporting local standalone usability.",
    iconKey: "lcd",
  },
  {
    code: "HW-06",
    name: "Status LEDs",
    short: "LEDs",
    category: "Visual Indicator · Unit 06",
    tilt: "1.1deg",
    fn: "Provides simple physical light feedback indicating the hardware state and environmental status category.",
    readings: "Discrete GPIO indicator signals controlled by the ESP32.",
    role: "Offers immediate color-coded room awareness directly from the physical unit.",
    note: "Visual status cue implemented alongside the LCD and mobile dashboard.",
    iconKey: "leds",
  },
  {
    code: "HW-07",
    name: "PWM Ventilation Fan",
    short: "PWM Fan",
    category: "Actuated Output · Unit 07",
    tilt: "-1.0deg",
    fn: "PWM-controlled ventilation fan connected to the ESP32 to support responsive airflow actuation where implemented.",
    readings: "Pulse-Width Modulation (PWM) control signal from ESP32.",
    role: "Demonstrates how environmental readings can drive physical ventilation response inside the prototype enclosure.",
    note: "Controlled by ESP32 firmware according to implemented prototype thresholds.",
    iconKey: "fan",
  },
];

export interface ArchitectureLayerItem {
  layer: string;
  title: string;
  summary: string;
  highlighted?: boolean;
}

export const ARCHITECTURE_LAYERS: ArchitectureLayerItem[] = [
  {
    layer: "Layer 01",
    title: "Physical Environment",
    summary:
      "The indoor space whose temperature, humidity, and air indicators are observed.",
  },
  {
    layer: "Layer 02",
    title: "Sensors",
    summary:
      "DHT22, MQ-135, and MQ-2 environmental modules capturing room measurements.",
  },
  {
    layer: "Layer 03",
    title: "Embedded Controller",
    summary:
      "ESP32 microcontroller interfacing sensors, LCD, LEDs, and PWM fan.",
  },
  {
    layer: "Layer 04",
    title: "Firmware & Processing",
    summary:
      "Reads sensor inputs, processes measurements, and formats structured responses.",
  },
  {
    layer: "Layer 05",
    title: "Communication",
    summary: "AP: O2Health · 192.168.4.1/api · JSON over HTTP",
    highlighted: true,
  },
  {
    layer: "Layer 06",
    title: "Mobile Application",
    summary:
      "Presents live readings, score categories, historical charts, and notifications.",
  },
];

export type ScenarioKey = "optimal" | "humid" | "ventilation" | "critical";

export interface MonitoringScenarioData {
  key: ScenarioKey;
  temp: string;
  hum: string;
  gas: string;
  aqs: number;
  status: string;
  color: string;
  note: string;
  points: number[];
}

export const SCENARIOS: Record<ScenarioKey, MonitoringScenarioData> = {
  optimal: {
    key: "optimal",
    temp: "24°C",
    hum: "52%",
    gas: "Low",
    aqs: 84,
    status: "Excellent",
    color: "#42BFA5",
    note: "Steady indoor comfort across 6 illustrative intervals",
    points: [82, 83, 85, 84, 86, 84],
  },
  humid: {
    key: "humid",
    temp: "29°C",
    hum: "71%",
    gas: "Moderate",
    aqs: 56,
    status: "Good",
    color: "#0284C7",
    note: "Elevated humidity & warmth shifting comfort indicator",
    points: [74, 68, 63, 60, 58, 56],
  },
  ventilation: {
    key: "ventilation",
    temp: "31°C",
    hum: "66%",
    gas: "Elevated",
    aqs: 26,
    status: "Warning",
    color: "#D97706",
    note: "Poor ventilation raising gas-related readings (demo)",
    points: [62, 51, 43, 35, 29, 26],
  },
  critical: {
    key: "critical",
    temp: "34°C",
    hum: "74%",
    gas: "High",
    aqs: 10,
    status: "Critical",
    color: "#E11D48",
    note: "Configured critical threshold demonstration curve",
    points: [48, 36, 25, 18, 13, 10],
  },
};

export interface SimLevelItem {
  label: string;
  subLabel: string;
  stage: string;
  scenario: ScenarioKey;
  bg: string;
  fabric: string;
  barColor: string;
  textColor: string;
  temp: string;
  hum: string;
  aqs: string;
  fan: string;
  notifTitle: string;
  notifBody: string;
}

export const SIM_LEVELS: SimLevelItem[] = [
  {
    label: "Normal Status",
    subLabel: "Readings within configured normal ranges.",
    stage: "Baseline",
    scenario: "optimal",
    bg: "#E8F6F3",
    fabric: "#42BF45",
    barColor: "#42BFA5",
    textColor: "#173B4D",
    temp: "24°C",
    hum: "52%",
    aqs: "84",
    fan: "Idle",
    notifTitle: "Indoor Conditions Balanced",
    notifBody:
      "Ambient temperature, relative humidity, and gas-related readings remain within configured normal bounds.",
  },
  {
    label: "Environmental Advisory",
    subLabel: "Parameter shifting outside preferred comfort.",
    stage: "Comfort Drift",
    scenario: "humid",
    bg: "#EAF4FA",
    fabric: "#0284C7",
    barColor: "#0284C7",
    textColor: "#0C4A6E",
    temp: "29°C",
    hum: "71%",
    aqs: "56",
    fan: "45% PWM",
    notifTitle: "Comfort Range Advisory",
    notifBody:
      "Relative humidity and room warmth moved outside preferred comfort bounds; moderate ventilation suggested.",
  },
  {
    label: "Air Quality Warning",
    subLabel: "Air-quality-related readings require attention.",
    stage: "Elevated Gas",
    scenario: "ventilation",
    bg: "#FDF5E6",
    fabric: "#D97706",
    barColor: "#D97706",
    textColor: "#78350F",
    temp: "31°C",
    hum: "66%",
    aqs: "26",
    fan: "80% PWM",
    notifTitle: "Air Quality Warning Triggered",
    notifBody:
      "Gas-related indicator readings increased in the monitored space; improving room airflow is recommended.",
  },
  {
    label: "Critical Environmental Status",
    subLabel: "Configured critical threshold reached.",
    stage: "Critical Threshold",
    scenario: "critical",
    bg: "#FCEEEF",
    fabric: "#E11D48",
    barColor: "#E11D48",
    textColor: "#881337",
    temp: "34°C",
    hum: "74%",
    aqs: "10",
    fan: "100% PWM",
    notifTitle: "Critical Environmental Threshold Reached",
    notifBody:
      "Configured critical prototype threshold reached across monitored sensors. Local status LEDs and maximum PWM fan actuation engaged.",
  },
];

export const TECH_STACK_ITEMS = [
  { name: "ESP32", role: "Microcontroller" },
  { name: "Embedded C/C++", role: "Device Firmware" },
  { name: "DHT22", role: "Temp & Humidity" },
  { name: "MQ-135", role: "Air-Quality Sensor" },
  { name: "MQ-2", role: "Gas Sensor" },
  { name: "Wi-Fi", role: "Local AP Mode" },
  { name: "HTTP", role: "Local REST API" },
  { name: "JSON", role: "Telemetry Format" },
  { name: "Flutter / Dart", role: "Mobile Prototype" },
];

export const ENGINEERING_FIELDS = [
  "Internet of Things (IoT)",
  "Embedded Systems",
  "Electronics",
  "Sensor Integration",
  "Wireless Communication",
  "Mobile App Development",
  "Environmental Data Monitoring",
  "UI/UX Design",
];

export interface SdgCollectorStamp {
  id: string;
  colSpanClass: string;
  tilt: string;
  number: string;
  goalLabel: string;
  emphasis: string;
  officialColor: string;
  inkDark: string;
  borderAlpha: string;
  title: string;
  body: string;
  footnote: string;
  iconKey: "sdg3" | "sdg11" | "sdg9";
  minHeightClass: string;
}

export const SDG_COLLECTOR_STAMPS: SdgCollectorStamp[] = [
  {
    id: "sdg-3",
    colSpanClass: "lg:col-span-5",
    tilt: "-1.5deg",
    number: "03",
    goalLabel: "GOAL 03",
    emphasis: "Primary Emphasis",
    officialColor: "#4C9F38",
    inkDark: "#367827",
    borderAlpha: "rgba(76, 159, 56, 0.45)",
    title: "Good Health and Well-being",
    body: "Supports awareness of indoor temperature, relative humidity, and air-quality-related indicators that influence comfort and well-being—contributing to the awareness goals behind Target 3.9 (reducing illnesses and deaths from hazardous air pollution and contamination).",
    footnote:
      "Contributes to environmental monitoring and awareness; does not diagnose, prevent, or treat medical conditions.",
    iconKey: "sdg3",
    minHeightClass: "min-h-[455px]",
  },
  {
    id: "sdg-11",
    colSpanClass: "lg:col-span-4",
    tilt: "1.4deg",
    number: "11",
    goalLabel: "GOAL 11",
    emphasis: "Primary Emphasis",
    officialColor: "#FD9D24",
    inkDark: "#B86B09",
    borderAlpha: "rgba(253, 157, 36, 0.5)",
    title: "Sustainable Cities and Communities",
    body: "Supports the vision of healthier, smarter indoor living spaces across homes, schools, and workplaces by making indoor environmental conditions understandable through connected IoT monitoring.",
    footnote:
      "Promoting smarter environmental awareness in everyday indoor spaces.",
    iconKey: "sdg11",
    minHeightClass: "min-h-[435px]",
  },
  {
    id: "sdg-9",
    colSpanClass: "lg:col-span-3",
    tilt: "-1.2deg",
    number: "09",
    goalLabel: "GOAL 09",
    emphasis: "Supporting Goal",
    officialColor: "#FD6925",
    inkDark: "#BA4510",
    borderAlpha: "rgba(253, 105, 37, 0.45)",
    title: "Industry, Innovation & Infrastructure",
    body: "Demonstrates practical use of IoT, embedded systems, microcontrollers, smart sensors, wireless communication, and mobile app engineering for accessible monitoring.",
    footnote: "Applied connected hardware & software engineering.",
    iconKey: "sdg9",
    minHeightClass: "min-h-[395px]",
  },
];

export interface FounderMember {
  id: string;
  name: string;
  arName: string;
  role: string;
  focus: string;
  phone: string;
  email: string;
  linkedin: string;
  photo: string;
  initials: string;
  accent: string;
}

export const FOUNDERS: FounderMember[] = [
  {
    id: "01",
    name: "Abed Waheed",
    arName: "عابد",
    role: "Co-Founder · O2Health",
    focus:
      "Core contributor to the O2Health IoT indoor environmental monitoring platform—bridging embedded ESP32 hardware, wireless telemetry, and accessible room awareness.",
    phone: "01288060975",
    email: "abedwaheed466@gmail.com",
    linkedin: "https://www.linkedin.com/in/abed-waheed-53118a410",
    photo: "/founders/abed.png",
    initials: "AW",
    accent: "#42BFA5",
  },
  {
    id: "02",
    name: "Mariam Mohamed",
    arName: "مريم",
    role: "Co-Founder · O2Health",
    focus:
      "Core contributor to the O2Health IoT indoor environmental monitoring platform—focused on clear environmental insight, sustainability alignment, and user-centered design.",
    phone: "01270824392",
    email: "mariam.mh.25.7.2009@gmail.com",
    linkedin: "https://www.linkedin.com/in/mariam-mohamed-37b855379",
    photo: "/founders/mariam.png",
    initials: "MM",
    accent: "#42BF45",
  },
  {
    id: "03",
    name: "Ali Mohamed",
    arName: "علي",
    role: "Co-Founder · O2Health",
    focus:
      "Core contributor to the O2Health IoT indoor environmental monitoring platform—supporting system integration, local network connectivity, and real-time room monitoring.",
    phone: "0110209798",
    email: "alimohamed101108@gmail.com",
    linkedin: "https://www.linkedin.com/in/alimohamed-",
    photo: "/founders/ali.png",
    initials: "AM",
    accent: "#52D1B7",
  },
  {
    id: "04",
    name: "Hashem Rashed",
    arName: "هاشم",
    role: "Co-Founder · O2Health",
    focus:
      "Core contributor to the O2Health IoT indoor environmental monitoring platform—driving prototype engineering, sensor validation, and connected hardware-software reliability.",
    phone: "01501400131",
    email: "Hashemrashed9@gmail.com",
    linkedin:
      "https://www.linkedin.com/in/hashem-rashed-25aaa4367?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    photo: "/founders/hashem.png",
    initials: "HR",
    accent: "#38BDF8",
  },
  {
    id: "05",
    name: "Adel Mohammed",
    arName: "عادل",
    role: "Co-Founder · O2Health",
    focus:
      "Core contributor to the O2Health IoT indoor environmental monitoring platform—contributing to embedded monitoring workflows, environmental testing, and platform architecture.",
    phone: "01227758433",
    email: "adelmohammed2008262@gmail.com",
    linkedin:
      "https://www.linkedin.com/in/adel-mohammed-241563453?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    photo: "/founders/adel.png",
    initials: "AM",
    accent: "#A3E635",
  },
];
