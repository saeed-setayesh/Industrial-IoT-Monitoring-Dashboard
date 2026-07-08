import { db } from "./db";
import { alerts, thresholds } from "./db/schema";
import { desc, eq } from "drizzle-orm";
import { DEFAULT_THRESHOLDS } from "./constants";
import type { SensorType } from "./constants";

export type AlertEvent = {
  type: "alert";
  sensor: SensorType;
  value: number;
  alertType: "threshold" | "anomaly";
  message: string;
  timestamp: string;
};

const thresholdCache = new Map<SensorType, { min: number; max: number }>();
const lastAlertTime = new Map<string, number>();
const ALERT_COOLDOWN_MS = 5000;

async function getThreshold(sensor: SensorType): Promise<{ min: number; max: number }> {
  if (thresholdCache.has(sensor)) {
    return thresholdCache.get(sensor)!;
  }

  const [row] = await db
    .select()
    .from(thresholds)
    .where(eq(thresholds.sensorType, sensor))
    .limit(1);

  const config = row
    ? { min: row.minValue, max: row.maxValue }
    : DEFAULT_THRESHOLDS[sensor];

  thresholdCache.set(sensor, config);
  return config;
}

export async function refreshThresholdCache(): Promise<void> {
  thresholdCache.clear();
  for (const sensor of ["temperature", "pressure", "vibration"] as SensorType[]) {
    await getThreshold(sensor);
  }
}

function shouldThrottle(key: string): boolean {
  const last = lastAlertTime.get(key) ?? 0;
  const now = Date.now();
  if (now - last < ALERT_COOLDOWN_MS) return true;
  lastAlertTime.set(key, now);
  return false;
}

export async function checkThresholdAlert(
  sensor: SensorType,
  value: number
): Promise<AlertEvent | null> {
  const { min, max } = await getThreshold(sensor);

  if (value >= min && value <= max) return null;

  const key = `threshold:${sensor}`;
  if (shouldThrottle(key)) return null;

  const direction = value < min ? "below minimum" : "above maximum";
  const message = `${sensor} reading ${value.toFixed(2)} is ${direction} (range: ${min}–${max})`;

  await db.insert(alerts).values({
    sensorType: sensor,
    value,
    thresholdMin: min,
    thresholdMax: max,
    alertType: "threshold",
    message,
  });

  return {
    type: "alert",
    sensor,
    value,
    alertType: "threshold",
    message,
    timestamp: new Date().toISOString(),
  };
}

export async function createAnomalyAlert(
  sensor: SensorType,
  value: number,
  zScore: number
): Promise<AlertEvent | null> {
  const key = `anomaly:${sensor}`;
  if (shouldThrottle(key)) return null;

  const message = `Anomaly detected on ${sensor}: value ${value.toFixed(2)} (z-score: ${zScore.toFixed(2)})`;

  await db.insert(alerts).values({
    sensorType: sensor,
    value,
    alertType: "anomaly",
    message,
  });

  return {
    type: "alert",
    sensor,
    value,
    alertType: "anomaly",
    message,
    timestamp: new Date().toISOString(),
  };
}

export async function getRecentAlerts(limit = 50) {
  return db
    .select()
    .from(alerts)
    .orderBy(desc(alerts.createdAt))
    .limit(limit);
}
