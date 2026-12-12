import { CalendarDays } from "lucide-react";
import { INPUT } from "../workspaceStyles";
import WorkspaceField from "../WorkspaceField";
import WorkspacePills from "../WorkspacePills";

const MODES = [
  { key: "single", label: "Single Date" },
  { key: "range", label: "Date Range" },
];

const DATE = `${INPUT} sales-input text-xs`;

/** Date scope: one day or a From–To range, with a one-tap return to today. */
export default function SalesFilterDates({
  mode,
  onModeChange,
  singleDate,
  onSingleDateChange,
  fromDate,
  toDate,
  onFromChange,
  onToChange,
  onToday,
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <WorkspacePills
        options={MODES}
        value={mode}
        onChange={onModeChange}
        className="grid grid-cols-2 gap-1.5"
      />

      {mode === "single" ? (
        <WorkspaceField label="Date">
          <input
            type="date"
            value={singleDate}
            onChange={(e) => onSingleDateChange(e.target.value)}
            className={DATE}
          />
        </WorkspaceField>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <WorkspaceField label="From">
            <input
              type="date"
              value={fromDate}
              max={toDate}
              onChange={(e) => onFromChange(e.target.value)}
              className={DATE}
            />
          </WorkspaceField>
          <WorkspaceField label="To">
            <input
              type="date"
              value={toDate}
              min={fromDate}
              onChange={(e) => onToChange(e.target.value)}
              className={DATE}
            />
          </WorkspaceField>
        </div>
      )}

      <button
        type="button"
        onClick={onToday}
        className="inline-flex items-center justify-center gap-1 self-start rounded-full border border-border bg-secondary px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-secondary-foreground transition hover:border-primary"
      >
        <CalendarDays size={12} strokeWidth={3} /> Today
      </button>
    </div>
  );
}