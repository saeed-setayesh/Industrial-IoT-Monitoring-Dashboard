import { ANOMALY_WINDOW_SIZE, Z_SCORE_THRESHOLD } from "./constants";
import type { SensorType } from "./constants";

const windows = new Map<SensorType, number[]>();

function getWindow(sensor: SensorType): number[] {
  if (!windows.has(sensor)) {
    windows.set(sensor, []);
  }
  return windows.get(sensor)!;
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const avg = mean(values);
  const variance =
    values.reduce((sum, v) => sum + (v - avg) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

export function detectAnomaly(
  sensor: SensorType,
  value: number
): { isAnomaly: boolean; zScore: number } {
  const window = getWindow(sensor);
  window.push(value);
  if (window.length > ANOMALY_WINDOW_SIZE) {
    window.shift();
  }

  if (window.length < 10) {
    return { isAnomaly: false, zScore: 0 };
  }

  const historical = window.slice(0, -1);
  const avg = mean(historical);
  const std = stdDev(historical);
  const zScore = std === 0 ? 0 : (value - avg) / std;
  const isAnomaly = Math.abs(zScore) > Z_SCORE_THRESHOLD;

  return { isAnomaly, zScore };
}

export function resetAnomalyWindows(): void {
  windows.clear();
}
