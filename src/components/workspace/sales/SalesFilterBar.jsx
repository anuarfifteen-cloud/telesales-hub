import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import SalesFilterDates from "./SalesFilterDates";
import SalesFilterAgent from "./SalesFilterAgent";
import { CARD } from "../workspaceStyles";

/** Collapsible filter bar, so the daily form stays quick when it is collapsed. */
export default function SalesFilterBar({ summary, dates, agent }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={CARD}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          <SlidersHorizontal size={12} strokeWidth={3} /> Filters
        </span>
        <span className="flex min-w-0 items-center gap-2">
          <span className="sales-badge truncate rounded-full border border-border bg-secondary px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.08em] text-secondary-foreground">
            {summary}
          </span>
          <ChevronDown
            size={14}
            strokeWidth={3}
            className={`flex-shrink-0 text-muted-foreground transition ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-3 border-t border-border pt-3">
          <SalesFilterDates {...dates} />
          <SalesFilterAgent {...agent} />
        </div>
      )}
    </div>
  );
}