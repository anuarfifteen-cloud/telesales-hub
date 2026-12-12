import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { CHANNEL_LABELS } from "@/lib/dailySalesReport";

const ICON_BTN =
  "flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground transition hover:border-primary";

/** One reported sale, with the edit and delete actions for the whole team. */
export default function SalesEntryRow({ entry, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const numbers = (entry.msisdns || []).filter(Boolean);

  return (
    <div className="rounded-2xl border border-border bg-background px-3 py-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold leading-tight text-foreground">
            {entry.plan_label}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">
            {entry.agent} • {CHANNEL_LABELS[entry.channel] || entry.channel}
          </p>
          {numbers.length > 0 && (
            <p className="mt-1 font-mono text-[11px] text-foreground">
              {numbers.join(" & ")}
            </p>
          )}
          {entry.note && (
            <p className="mt-0.5 text-[11px] italic text-muted-foreground">
              {entry.note}
            </p>
          )}
        </div>

        {confirming ? (
          <div className="flex flex-shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              className="rounded-full bg-destructive px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-destructive-foreground"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full border border-border bg-secondary px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-secondary-foreground"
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
              <Pencil size={13} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${entry.plan_label}`}
              className={`${ICON_BTN} hover:border-destructive hover:text-destructive`}
            >
              <Trash2 size={13} strokeWidth={2.6} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}