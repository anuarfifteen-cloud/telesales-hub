import { ArrowLeft, Info } from "lucide-react";
import SalesFilterDates from "./SalesFilterDates";
import SalesFilterAgent from "./SalesFilterAgent";
import SalesTally from "./SalesTally";
import SalesEntryList from "./SalesEntryList";
import SalesWhatsAppPreview from "./SalesWhatsAppPreview";
import { CARD } from "../workspaceStyles";

const TITLE =
  "text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";
const BACK_BTN =
  "inline-flex flex-shrink-0 items-center gap-1 rounded-full border border-border bg-secondary px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-secondary-foreground transition hover:border-primary";

/**
 * History & Filters: the lookup and audit view. It always shows its date and
 * agent controls, and only offers the WhatsApp preview when the lookup is one
 * full day for every agent.
 */
export default function HistoryFiltersView({
  dates,
  agent,
  summary,
  rangeError,
  entries,
  loading,
  reportText,
  previewNote,
  readOnly,
  canClear,
  onClearAll,
  onEdit,
  onDelete,
  onBackToToday,
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className={TITLE}>History &amp; Filters</p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-muted-foreground">
              {summary}
            </p>
          </div>
          <button type="button" onClick={onBackToToday} className={BACK_BTN}>
            <ArrowLeft size={12} strokeWidth={3} /> Back to Today&apos;s Report
          </button>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-3">
          <SalesFilterDates {...dates} />
          {rangeError && (
            <p className="flex items-start gap-1.5 rounded-xl border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[10px] font-semibold leading-snug text-destructive">
              <Info size={12} strokeWidth={2.8} className="mt-0.5 flex-shrink-0" />
              {rangeError}
            </p>
          )}
          <SalesFilterAgent {...agent} />
        </div>
      </div>

      <SalesTally
        entries={entries}
        title={`Plan Tally • ${summary}`}
        emptyText="No sales reported for this selection."
      />

      {reportText && (
        <SalesWhatsAppPreview text={reportText} note={previewNote} />
      )}

      <SalesEntryList
        entries={entries}
        loading={loading}
        title={`Reported Sales • ${summary}`}
        emptyText="No sales reported for this selection."
        readOnly={readOnly}
        canClear={canClear}
        onClearAll={onClearAll}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}