export interface PrimaryObjective {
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

export interface MonitoringScenario {
  id: "optimal" | "humid" | "ventilation" | "critical";
  label: string;
  temp: string;
  humidity: string;
  gasIndex: string;
  score: number;
  statusCategory: "Excellent" | "Good" | "Warning" | "Critical";
  statusTier: string;
  color: string;
  note: string;
  notificationTitle: string;
  notificationBody: string;
  fanState: string;
  points: number[];
}

export interface ScoreCategoryBand {
  label: string;
  range: string;
  color: string;
  highlighted?: boolean;
}

export const PRIMARY_OBJECTIVES: PrimaryObjective[] = [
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
      "Help occupants understand indoor air conditions and recognize potential air pollution indicators, including smoke strictly as one possible indoor pollutant.",
    iconKey: "wind",
  },
  {
    number: "03",
    title: "Real-Time Environmental Information",
    description:
      "Collect and surface live environmental measurements through connected ESP32 hardware and a local Wi-Fi HTTP JSON endpoint.",
    iconKey: "pulse",
  },
  {
    number: "04",
    title: "Data Visualization",
    description:
      "Transform raw sensor signals into understandable values, historical charts, environmental status categories, and an internal 0–100 prototype score.",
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
      "Unite embedded ESP32 hardware with an approachable mobile interface built for fast glanceable room awareness.",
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

export const MONITORING_SCENARIOS: MonitoringScenario[] = [
  {
    id: "optimal",
    label: "Optimal Room",
    temp: "24°C",
    humidity: "52%",
    gasIndex: "Low",
    score: 84,
    statusCategory: "Excellent",
    statusTier: "Normal Status",
    color: "#42BF45",
    note: "Steady indoor comfort across 6 illustrative intervals",
    notificationTitle: "Indoor Conditions Balanced",
    notificationBody:
      "Ambient temperature, relative humidity, and gas-related readings remain within configured normal bounds.",
    fanState: "Idle",
    points: [82, 83, 85, 84, 86, 84],
  },
  {
    id: "humid",
    label: "Warm & Humid",
    temp: "29°C",
    humidity: "71%",
    gasIndex: "Moderate",
    score: 56,
    statusCategory: "Good",
    statusTier: "Environmental Advisory",
    color: "#0284C7",
    note: "Elevated humidity and warmth shifting comfort indicator",
    notificationTitle: "Environmental Advisory Triggered",
    notificationBody:
      "Relative humidity and thermal readings moved outside preferred comfort bounds; fresh airflow recommended.",
    fanState: "Low PWM",
    points: [74, 68, 63, 60, 58, 56],
  },
  {
    id: "ventilation",
    label: "Poor Ventilation",
    temp: "31°C",
    humidity: "66%",
    gasIndex: "Elevated",
    score: 26,
    statusCategory: "Warning",
    statusTier: "Air Quality Warning",
    color: "#D97706",
    note: "Poor ventilation raising gas-related readings (illustrative)",
    notificationTitle: "Air Quality Warning Active",
    notificationBody:
      "Gas-related indicator values moved into the configured warning zone; increasing room ventilation is advised.",
    fanState: "Mid PWM",
    points: [62, 51, 43, 35, 29, 26],
  },
  {
    id: "critical",
    label: "Critical Threshold",
    temp: "34°C",
    humidity: "74%",
    gasIndex: "High",
    score: 10,
    statusCategory: "Critical",
    statusTier: "Critical Environmental Status",
    color: "#E11D48",
    note: "Configured critical threshold demonstration curve",
    notificationTitle: "Critical Environmental Status",
    notificationBody:
      "Monitored indoor readings reached the configured critical demonstration threshold; immediate room airing advised.",
    fanState: "Max PWM",
    points: [48, 36, 25, 18, 13, 10],
  },
];

export const SCORE_CATEGORY_BANDS: ScoreCategoryBand[] = [
  { label: "Excellent", range: "77 – 100", color: "#42BF45", highlighted: true },
  { label: "Good", range: "35 – 76", color: "#0284C7" },
  { label: "Warning", range: "15 – 34", color: "#D97706" },
  { label: "Critical", range: "0 – 14", color: "#E11D48" },
];

export const POLLUTION_AWARENESS_FACTORS: string[] = [
  "Dust and suspended indoor particulates",
  "Smoke (strictly as one general example of a potential indoor air pollutant)",
  "Gas-related indoor pollutants",
  "Poor indoor air circulation and ventilation",
  "Excessive relative humidity",
  "Uncomfortable indoor ambient temperature",
];
