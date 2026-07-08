"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { WS_PATH } from "@/lib/constants";
import type { SensorType } from "@/lib/constants";

export type ReadingEvent = {
  type: "reading";
  sensor: SensorType;
  value: number;
  unit: string;
  isAnomaly: boolean;
  zScore: number | null;
  timestamp: string;
};

export type AlertStreamEvent = {
  type: "alert";
  sensor: SensorType;
  value: number;
  alertType: "threshold" | "anomaly";
  message: string;
  timestamp: string;
};

export type StreamEvent = ReadingEvent | AlertStreamEvent;

type SensorState = {
  value: number;
  unit: string;
  isAnomaly: boolean;
  timestamp: string;
};

type ChartPoint = {
  timestamp: string;
  value: number;
  isAnomaly: boolean;
};

export function useSensorStream() {
  const [connected, setConnected] = useState(false);
  const [sensors, setSensors] = useState<Record<SensorType, SensorState>>({
    temperature: { value: 0, unit: "°C", isAnomaly: false, timestamp: "" },
    pressure: { value: 0, unit: "bar", isAnomaly: false, timestamp: "" },
    vibration: { value: 0, unit: "mm/s", isAnomaly: false, timestamp: "" },
  });
  const [chartData, setChartData] = useState<Record<SensorType, ChartPoint[]>>({
    temperature: [],
    pressure: [],
    vibration: [],
  });
  const [alerts, setAlerts] = useState<AlertStreamEvent[]>([]);
  const [activeAlert, setActiveAlert] = useState<AlertStreamEvent | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const addChartPoint = useCallback((event: ReadingEvent) => {
    setChartData((prev) => {
      const points = [...prev[event.sensor], {
        timestamp: event.timestamp,
        value: event.value,
        isAnomaly: event.isAnomaly,
      }];
      const maxPoints = 300;
      return {
        ...prev,
        [event.sensor]: points.length > maxPoints ? points.slice(-maxPoints) : points,
      };
    });
  }, []);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}${WS_PATH}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data) as StreamEvent;

      if (data.type === "reading") {
        setSensors((prev) => ({
          ...prev,
          [data.sensor]: {
            value: data.value,
            unit: data.unit,
            isAnomaly: data.isAnomaly,
            timestamp: data.timestamp,
          },
        }));
        addChartPoint(data);
      }

      if (data.type === "alert") {
        setAlerts((prev) => [data, ...prev].slice(0, 20));
        setActiveAlert(data);
        setTimeout(() => setActiveAlert(null), 5000);
      }
    };

    return () => ws.close();
  }, [addChartPoint]);

  return { connected, sensors, chartData, alerts, activeAlert };
}
