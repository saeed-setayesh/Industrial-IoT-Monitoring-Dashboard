"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import { format } from "date-fns";
import { SENSOR_CONFIG, ROLLING_WINDOWS } from "@/lib/constants";
import type { SensorType, RollingWindow } from "@/lib/constants";

type ChartPoint = {
  timestamp: string;
  value: number;
  isAnomaly: boolean;
};

interface LiveChartProps {
  sensor: SensorType;
  data: ChartPoint[];
  window: RollingWindow;
}

export function LiveChart({ sensor, data, window }: LiveChartProps) {
  const config = SENSOR_CONFIG[sensor];
  const maxPoints = ROLLING_WINDOWS[window];
  const sliced = data.slice(-maxPoints);

  const chartData = sliced.map((point) => ({
    time: format(new Date(point.timestamp), "HH:mm:ss"),
    value: point.value,
    isAnomaly: point.isAnomaly,
    timestamp: point.timestamp,
  }));

  const anomalyPoints = chartData.filter((p) => p.isAnomaly);

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">{config.label}</h3>
        <span className="text-xs text-slate-500">{config.unit}</span>
      </div>
      <div className="h-48">
        {chartData.length < 2 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            Waiting for data...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="time"
                tick={{ fill: "#64748b", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(15,23,42,0.9)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "#94a3b8" }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#22d3ee"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "#22d3ee" }}
              />
              {anomalyPoints.map((point, i) => (
                <ReferenceDot
                  key={`${point.timestamp}-${i}`}
                  x={point.time}
                  y={point.value}
                  r={5}
                  fill="#ef4444"
                  stroke="#ef4444"
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
