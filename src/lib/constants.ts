export const SENSOR_TYPES = ["temperature", "pressure", "vibration"] as const;
export type SensorType = (typeof SENSOR_TYPES)[number];

export const SENSOR_CONFIG: Record<
  SensorType,
  { label: string; unit: string; base: number; variance: number }
> = {
  temperature: { label: "Temperature", unit: "°C", base: 55, variance: 8 },
  pressure: { label: "Pressure", unit: "bar", base: 2.5, variance: 0.4 },
  vibration: { label: "Vibration", unit: "mm/s", base: 3.5, variance: 1.2 },
};

export const DEFAULT_THRESHOLDS: Record<
  SensorType,
  { min: number; max: number }
> = {
  temperature: { min: 20, max: 85 },
  pressure: { min: 1.0, max: 4.5 },
  vibration: { min: 0, max: 8 },
};

export const Z_SCORE_THRESHOLD = 2.5;
export const ANOMALY_WINDOW_SIZE = 30;
export const SIMULATOR_INTERVAL_MS = 1000;
export const WS_PATH = "/api/ws";

export const ROLLING_WINDOWS = {
  "1m": 60,
  "5m": 300,
  "15m": 900,
} as const;

export type RollingWindow = keyof typeof ROLLING_WINDOWS;
