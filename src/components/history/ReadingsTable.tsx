import { format } from "date-fns";
import type { SensorReading } from "@/lib/db/schema";

interface ReadingsTableProps {
  readings: SensorReading[];
  loading: boolean;
}

export function ReadingsTable({ readings, loading }: ReadingsTableProps) {
  if (loading) {
    return (
      <div className="glass p-8 text-center text-slate-400 text-sm">
        Loading readings...
      </div>
    );
  }

  if (readings.length === 0) {
    return (
      <div className="glass p-8 text-center text-slate-400 text-sm">
        No readings found for the selected range.
      </div>
    );
  }

  return (
    <div className="glass overflow-hidden">
      <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-900/90 backdrop-blur-sm">
            <tr className="text-left text-slate-400 border-b border-white/10">
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Sensor</th>
              <th className="px-4 py-3 font-medium">Value</th>
              <th className="px-4 py-3 font-medium">Unit</th>
              <th className="px-4 py-3 font-medium">Anomaly</th>
            </tr>
          </thead>
          <tbody>
            {readings.map((reading) => (
              <tr
                key={reading.id}
                className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
              >
                <td className="px-4 py-2.5 text-slate-300 tabular-nums">
                  {format(reading.recordedAt, "yyyy-MM-dd HH:mm:ss")}
                </td>
                <td className="px-4 py-2.5 text-white capitalize">{reading.sensorType}</td>
                <td className="px-4 py-2.5 text-cyan-300 tabular-nums font-medium">
                  {reading.value}
                </td>
                <td className="px-4 py-2.5 text-slate-400">{reading.unit}</td>
                <td className="px-4 py-2.5">
                  {reading.isAnomaly ? (
                    <span className="px-2 py-0.5 rounded text-xs bg-red-500/20 text-red-300">
                      Yes
                    </span>
                  ) : (
                    <span className="text-slate-500 text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-white/10 text-xs text-slate-500">
        {readings.length} reading{readings.length !== 1 ? "s" : ""} shown
      </div>
    </div>
  );
}
