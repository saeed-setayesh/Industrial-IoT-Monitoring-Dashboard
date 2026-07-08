import type { AlertStreamEvent } from "@/hooks/useSensorStream";

interface AlertBannerProps {
  alert: AlertStreamEvent | null;
}

export function AlertBanner({ alert }: AlertBannerProps) {
  if (!alert) return null;

  const isThreshold = alert.alertType === "threshold";

  return (
    <div
      className={`glass animate-pulse-alert p-4 mb-6 flex items-center gap-3 ${
        isThreshold
          ? "border-amber-500/40 bg-amber-500/10"
          : "border-red-500/40 bg-red-500/10"
      }`}
    >
      <span className="text-xl">{isThreshold ? "⚠️" : "🔴"}</span>
      <div>
        <p className="text-sm font-semibold text-white">
          {isThreshold ? "Threshold Alert" : "Anomaly Detected"}
        </p>
        <p className="text-sm text-slate-300">{alert.message}</p>
      </div>
    </div>
  );
}
