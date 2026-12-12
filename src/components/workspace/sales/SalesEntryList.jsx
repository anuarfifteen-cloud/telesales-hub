import SalesEntryRow from "./SalesEntryRow";
import { CARD } from "../workspaceStyles";

const TITLE =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Every sale reported today, newest first. */
export default function SalesEntryList({ entries, loading, onEdit, onDelete }) {
  return (
    <div className={CARD}>
      <p className={TITLE}>Today's Reported Sales</p>
      {loading ? (
        <p className="text-xs font-medium text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <p className="text-xs font-medium text-muted-foreground">
          Nothing reported yet today.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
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