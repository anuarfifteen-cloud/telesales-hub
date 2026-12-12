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

/** Every sale reported today, newest first, with a confirmed Clear All action. */
export default function SalesEntryList({
  entries,
  loading,
  onClearAll,
  onEdit,
  onDelete,
}) {
  return (
    <div className={CARD}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className={TITLE}>Today's Reported Sales</p>
        {entries.length > 0 && (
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