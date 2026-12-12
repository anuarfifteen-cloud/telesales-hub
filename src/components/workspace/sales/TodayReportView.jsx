import SalesReportForm from "./SalesReportForm";
import SalesTally from "./SalesTally";
import SalesWhatsAppPreview from "./SalesWhatsAppPreview";
import SalesEntryList from "./SalesEntryList";
import { CARD } from "../workspaceStyles";

const SECTION =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/**
 * Today's Report: the distraction-free shift view. Only today's own date is
 * ever shown here, so the form, the tally, the preview and the list all speak
 * about the same day.
 */
export default function TodayReportView({
  entries,
  loading,
  user,
  formKey,
  reportText,
  onSubmit,
  onEdit,
  onDelete,
  onClearAll,
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <p className={SECTION}>Report New Sale</p>
        <SalesReportForm
          key={formKey}
          entries={entries}
          user={user}
          onSubmit={onSubmit}
          submitLabel="+ Add to Daily Report"
        />
      </div>

      <SalesTally
        entries={entries}
        title="Today's Plan Tally"
        emptyText="No sales reported yet today."
      />

      <SalesWhatsAppPreview text={reportText} />

      <SalesEntryList
        entries={entries}
        loading={loading}
        title="Today's Reported Sales"
        emptyText="Nothing reported yet today."
        onClearAll={onClearAll}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}