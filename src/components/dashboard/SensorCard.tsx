import { SENSOR_CONFIG } from "@/lib/constants";
import type { SensorType } from "@/lib/constants";

interface SensorCardProps {
  sensor: SensorType;
  value: number;
  unit: string;
  isAnomaly: boolean;
  connected: boolean;
}

const sensorIcons: Record<SensorType, string> = {
  temperature: "🌡️",
  pressure: "⚙️",
  vibration: "📳",
};

export function SensorCard({ sensor, value, unit, isAnomaly, connected }: SensorCardProps) {
  const config = SENSOR_CONFIG[sensor];
  const statusColor = isAnomaly
    ? "text-red-400 border-red-500/40 bg-red-500/10"
    : "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";

  return (
    <div className="glass p-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full -translate-y-8 translate-x-8" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{config.label}</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold text-white tabular-nums">
              {value.toFixed(sensor === "pressure" ? 2 : 1)}
            </span>
            <span className="text-slate-400 text-sm">{unit}</span>
          </div>
        </div>
        <span className="text-2xl">{sensorIcons[sensor]}</span>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusColor}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isAnomaly ? "bg-red-400" : "bg-emerald-400"}`} />
          {isAnomaly ? "Anomaly" : "Normal"}
        </span>
        <span className="text-xs text-slate-500">
          {connected ? "Live" : "Disconnected"}
        </span>
      </div>
    </div>
  );
}
