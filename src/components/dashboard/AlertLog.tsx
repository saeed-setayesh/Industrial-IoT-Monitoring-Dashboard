import { format } from "date-fns";
import type { AlertStreamEvent } from "@/hooks/useSensorStream";
import { GlassCard } from "@/components/ui/GlassCard";

interface AlertLogProps {
  alerts: AlertStreamEvent[];
}

export function AlertLog({ alerts }: AlertLogProps) {
  return (
    <GlassCard className="h-full">
      <h3 className="text-sm font-semibold text-white mb-4">Alert Log</h3>
      {alerts.length === 0 ? (
        <p className="text-sm text-slate-500">No alerts yet</p>
      ) : (
        <ul className="space-y-3 max-h-[400px] overflow-y-auto">
          {alerts.map((alert, i) => (
            <li
              key={`${alert.timestamp}-${i}`}
              className="glass-subtle p-3 text-sm"
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                    alert.alertType === "threshold"
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-red-500/20 text-red-300"
                  }`}
                >
                  {alert.alertType}
                </span>
                <span className="text-slate-500 text-xs">
                  {format(new Date(alert.timestamp), "HH:mm:ss")}
                </span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">{alert.message}</p>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
