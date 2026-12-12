import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { CHANNEL_LABELS } from "@/lib/dailySalesReport";

const ICON_BTN =
  "flex h-7 w-7 items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground transition hover:border-primary";

/** One reported sale, kept to a single compact row with its edit/delete actions. */
export default function SalesEntryRow({ entry, onEdit, onDelete, readOnly = false }) {
  const [confirming, setConfirming] = useState(false);
  const numbers = (entry.msisdns || []).filter(Boolean);

  return (
    <div className="rounded-xl border border-border bg-background px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-bold leading-tight text-foreground">
            {entry.plan_label}
            <span className="ml-1.5 text-[10px] font-semibold text-muted-foreground">
              {entry.agent} • {CHANNEL_LABELS[entry.channel] || entry.channel}
            </span>
          </p>
          {(numbers.length > 0 || entry.note) && (
            <p className="truncate font-mono text-[10px] leading-tight text-muted-foreground">
              {numbers.join(" & ")}
              {numbers.length > 0 && entry.note ? " · " : ""}
              {entry.note}
            </p>
          )}
        </div>

        {readOnly ? null : confirming ? (
          <div className="flex flex-shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              className="rounded-full bg-destructive px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.08em] text-destructive-foreground"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.08em] text-secondary-foreground"
            >
              Keep
            </button>
          </div>
        ) : (
          <div className="flex flex-shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(entry)}
              aria-label={`Edit ${entry.plan_label}`}
              className={ICON_BTN}
            >
              <Pencil size={12} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${entry.plan_label}`}
              className={`${ICON_BTN} hover:border-destructive hover:text-destructive`}
            >
              <Trash2 size={12} strokeWidth={2.6} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}