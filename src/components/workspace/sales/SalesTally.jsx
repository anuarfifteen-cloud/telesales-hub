import { buildTally } from "@/lib/dailySalesReport";
import { CARD } from "../workspaceStyles";

const TITLE =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Cumulative count per final plan name — in the app only, never copied. */
export default function SalesTally({
  entries,
  title = "Today's Plan Tally",
  emptyText = "No sales reported yet today.",
}) {
  const tally = buildTally(entries);

  return (
    <div className={CARD}>
      <p className={TITLE}>{title}</p>
      {tally.length === 0 ? (
        <p className="text-xs font-medium text-muted-foreground">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {tally.map(({ label, count }) => (
            <span
              key={label}
              className="sales-badge rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-bold text-secondary-foreground"
            >
              {label}: {count}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}