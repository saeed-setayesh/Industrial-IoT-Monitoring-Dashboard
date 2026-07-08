"use client";

import { useState, useCallback } from "react";
import { subHours, format } from "date-fns";
import { DateRangePicker } from "@/components/history/DateRangePicker";
import { ReadingsTable } from "@/components/history/ReadingsTable";
import { SENSOR_TYPES } from "@/lib/constants";
import type { SensorType } from "@/lib/constants";
import type { SensorReading } from "@/lib/db/schema";

function toLocalDatetime(date: Date): string {
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

export default function HistoryPage() {
  const now = new Date();
  const [from, setFrom] = useState(toLocalDatetime(subHours(now, 1)));
  const [to, setTo] = useState(toLocalDatetime(now));
  const [sensor, setSensor] = useState<SensorType | "all">("all");
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReadings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
      limit: "1000",
    });
    if (sensor !== "all") params.set("sensor", sensor);

    try {
      const res = await fetch(`/api/readings?${params}`);
      const data = await res.json();
      setReadings(data.readings ?? []);
    } catch {
      setReadings([]);
    } finally {
      setLoading(false);
    }
  }, [from, to, sensor]);

  const exportCsv = () => {
    const params = new URLSearchParams({
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
    });
    if (sensor !== "all") params.set("sensor", sensor);
    window.open(`/api/readings/export?${params}`, "_blank");
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Historical Data</h2>
        <p className="text-slate-400 text-sm mt-1">
          Query past sensor readings and export to CSV
        </p>
      </div>

      <div className="glass p-6 mb-6 space-y-4">
        <DateRangePicker from={from} to={to} onFromChange={setFrom} onToChange={setTo} />

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Sensor</label>
            <select
              value={sensor}
              onChange={(e) => setSensor(e.target.value as SensorType | "all")}
              className="glass-subtle px-3 py-2 text-sm text-white bg-transparent outline-none focus:ring-1 focus:ring-cyan-500/50"
            >
              <option value="all" className="bg-slate-900">All Sensors</option>
              {SENSOR_TYPES.map((s) => (
                <option key={s} value={s} className="bg-slate-900 capitalize">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchReadings}
            disabled={loading}
            className="px-5 py-2 rounded-xl text-sm font-medium bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 transition-colors disabled:opacity-50"
          >
            {loading ? "Loading..." : "Query"}
          </button>

          <button
            onClick={exportCsv}
            className="px-5 py-2 rounded-xl text-sm font-medium bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      <ReadingsTable readings={readings} loading={loading} />
    </div>
  );
}
