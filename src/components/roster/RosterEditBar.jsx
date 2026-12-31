import { useState } from "react";
import { Pencil, Check, Lock } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * The single gate for the selected day's schedule. Pencil, trash, assignment and
 * drag controls stay hidden until the member confirms the popup, and one Done
 * button closes edit mode for the whole day.
 */
export default function RosterEditBar({ canManage, editMode, onStart, onDone }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!canManage) {
    return (
      <p className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-2 text-[11px] font-semibold text-muted-foreground">
        <Lock className="h-3.5 w-3.5" />
        Read-only — the schedule can only be edited for yesterday, today and tomorrow.
      </p>
    );
  }

  return (
    <>
      {editMode ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 dark:border-emerald-800 dark:bg-emerald-950/40">
          <span className="text-[10px] font-black uppercase tracking-[0.1em] text-emerald-700 dark:text-emerald-300">
            Edit mode on
          </span>
          <button
            type="button"
            onClick={onDone}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.08em] text-white transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={2.8} /> Save / Done
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground transition hover:bg-muted active:scale-[0.99]"
        >
          <Pencil className="h-3.5 w-3.5" /> Edit schedule
        </button>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Edit this day's schedule?</AlertDialogTitle>
            <AlertDialogDescription>
              This unlocks the pencil, trash and assignment controls for the selected day. Tap
              Save / Done when you are finished to lock it again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onStart}>Yes, edit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}