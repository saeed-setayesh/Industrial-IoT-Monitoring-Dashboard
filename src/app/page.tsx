"use client";

import { useState } from "react";
import { useSensorStream } from "@/hooks/useSensorStream";
import { SensorCard } from "@/components/dashboard/SensorCard";
import { LiveChart } from "@/components/dashboard/LiveChart";
import { AlertBanner } from "@/components/dashboard/AlertBanner";
import { AlertLog } from "@/components/dashboard/AlertLog";
import { SENSOR_TYPES, ROLLING_WINDOWS } from "@/lib/constants";
import type { RollingWindow } from "@/lib/constants";

export default function DashboardPage() {
  const { connected, sensors, chartData, alerts, activeAlert } = useSensorStream();
  const [window, setWindow] = useState<RollingWindow>("5m");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Live Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">
            Real-time sensor monitoring with anomaly detection
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
              connected
                ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/10"
                : "text-red-400 border-red-500/40 bg-red-500/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`}
            />
            {connected ? "Connected" : "Disconnected"}
          </span>
          <div className="flex gap-1 glass-subtle p-1">
            {(Object.keys(ROLLING_WINDOWS) as RollingWindow[]).map((w) => (
              <button
                key={w}
                onClick={() => setWindow(w)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  window === w
                    ? "bg-cyan-500/20 text-cyan-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AlertBanner alert={activeAlert} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {SENSOR_TYPES.map((sensor) => (
          <SensorCard
            key={sensor}
            sensor={sensor}
            value={sensors[sensor].value}
            unit={sensors[sensor].unit}
            isAnomaly={sensors[sensor].isAnomaly}
            connected={connected}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {SENSOR_TYPES.map((sensor) => (
            <LiveChart
              key={sensor}
              sensor={sensor}
              data={chartData[sensor]}
              window={window}
            />
          ))}
        </div>
        <div>
          <AlertLog alerts={alerts} />
        </div>
      </div>
    </div>
  );
}
