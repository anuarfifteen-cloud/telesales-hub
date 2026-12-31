import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * The shared Roster date bar, shown under the Shifts / Attendance pills on both
 * sub-tabs: step the viewed day with the arrows, or jump straight back to today's
 * Brunei date. The Shifts view follows the chosen day; Attendance stays on today.
 */
export default function RosterDateBar({ label, isToday, canPrev, canNext, onPrev, onNext, onToday }) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Previous day"
        className="rounded-md p-1 text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex min-w-0 items-center gap-1.5">
        <span className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
          {label}
        </span>
        <button
          type="button"
          onClick={onToday}
          className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.08em] transition ${
            isToday
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-secondary text-secondary-foreground hover:border-primary/50"
          }`}
        >
          Today
        </button>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        aria-label="Next day"
        className="rounded-md p-1 text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}