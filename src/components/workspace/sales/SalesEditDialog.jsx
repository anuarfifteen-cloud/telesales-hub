import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SalesReportForm from "./SalesReportForm";

/** Edits one of today's reported sales in a dialog. */
export default function SalesEditDialog({ entry, entries, user, onClose, onSave }) {
  return (
    <Dialog open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Reported Sale</DialogTitle>
        </DialogHeader>
        {entry && (
          <SalesReportForm
            key={entry.id}
            initial={entry}
            entries={entries}
            user={user}
            onSubmit={(payload) => onSave(entry.id, payload)}
            submitLabel="Save Changes"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}