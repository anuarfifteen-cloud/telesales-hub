import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import SalesEntryRow from "./SalesEntryRow";
import { CARD } from "../workspaceStyles";

const TITLE =
  "text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";
const CLEAR_BTN =
  "inline-flex items-center gap-1 rounded-full border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-destructive transition hover:bg-destructive/20";

/**
 * Every reported sale in the current scope, newest first, with a confirmed
 * Clear All action. A past day or a range is read only, so the clear and the
 * row actions disappear there.
 */
export default function SalesEntryList({
  entries,
  loading,
  title = "Today's Reported Sales",
  emptyText = "Nothing reported yet today.",
  readOnly = false,
  canClear = !readOnly,
  onClearAll,
  onEdit,
  onDelete,
}) {
  return (
    <div className={CARD}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className={TITLE}>{title}</p>
        {canClear && entries.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button type="button" className={CLEAR_BTN}>
                <Trash2 size={11} strokeWidth={3} /> Clear All
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear today's reported sales?</AlertDialogTitle>
                <AlertDialogDescription>
                  All {entries.length} sale{entries.length === 1 ? "" : "s"}{" "}
                  reported today will be permanently removed. Sales from any
                  other day are never touched.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onClearAll}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Confirm / Clear All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {loading ? (
        <p className="text-xs font-medium text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <p className="text-xs font-medium text-muted-foreground">{emptyText}</p>
      ) : (
        // Grows with the entries and stops at a readable cap, so a busy scope
        // scrolls inside the card instead of stretching the whole page.
        <div className="flex max-h-[24rem] flex-col gap-1.5 overflow-y-auto overscroll-contain scroll-smooth pr-1">
          {entries.map((entry) => (
            <SalesEntryRow
              key={entry.id}
              entry={entry}
              readOnly={readOnly}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}