import CopyButton from "../CopyButton";
import SalesEntryRow from "./SalesEntryRow";
import { CARD } from "../workspaceStyles";

const TITLE =
  "text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Every sale reported today, newest first, with a copy action in the header. */
export default function SalesEntryList({ entries, loading, text, onEdit, onDelete }) {
  return (
    <div className={CARD}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className={TITLE}>Today's Reported Sales</p>
        <CopyButton text={text} label="Copy Report" compact />
      </div>

      {loading ? (
        <p className="text-xs font-medium text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <p className="text-xs font-medium text-muted-foreground">
          Nothing reported yet today.
        </p>
      ) : (
        // Grows with the day's entries and stops at a readable cap, so a busy day
        // scrolls inside the card instead of stretching the whole page.
        <div className="flex max-h-[24rem] flex-col gap-1.5 overflow-y-auto overscroll-contain scroll-smooth pr-1">
          {entries.map((entry) => (
            <SalesEntryRow
              key={entry.id}
              entry={entry}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}