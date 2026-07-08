import { SENSOR_CONFIG, SENSOR_TYPES } from "./constants";
import type { SensorType } from "./constants";

let spikeCounter = 0;

function randomNoise(variance: number): number {
  return (Math.random() - 0.5) * 2 * variance;
}

export type SimulatedReading = {
  sensor: SensorType;
  value: number;
  unit: string;
  timestamp: string;
};

export function generateReading(sensor: SensorType): SimulatedReading {
  const config = SENSOR_CONFIG[sensor];
  let value = config.base + randomNoise(config.variance);

  spikeCounter++;
  if (spikeCounter % 25 === 0) {
    value += config.variance * (3 + Math.random() * 2) * (Math.random() > 0.5 ? 1 : -1);
  }

  if (sensor === "temperature") {
    value = Math.round(value * 10) / 10;
  } else if (sensor === "pressure") {
    value = Math.round(value * 100) / 100;
  } else {
    value = Math.round(value * 10) / 10;
  }

  return {
    sensor,
    value,
    unit: config.unit,
    timestamp: new Date().toISOString(),
  };
}

export function generateAllReadings(): SimulatedReading[] {
  return SENSOR_TYPES.map((sensor) => generateReading(sensor));
}
