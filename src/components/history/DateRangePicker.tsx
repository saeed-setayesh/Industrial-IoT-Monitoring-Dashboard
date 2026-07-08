"use client";

interface DateRangePickerProps {
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

export function DateRangePicker({ from, to, onFromChange, onToChange }: DateRangePickerProps) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">From</label>
        <input
          type="datetime-local"
          value={from}
          onChange={(e) => onFromChange(e.target.value)}
          className="glass-subtle px-3 py-2 text-sm text-white bg-transparent outline-none focus:ring-1 focus:ring-cyan-500/50"
        />
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">To</label>
        <input
          type="datetime-local"
          value={to}
          onChange={(e) => onToChange(e.target.value)}
          className="glass-subtle px-3 py-2 text-sm text-white bg-transparent outline-none focus:ring-1 focus:ring-cyan-500/50"
        />
      </div>
    </div>
  );
}
