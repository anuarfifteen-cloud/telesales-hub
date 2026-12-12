import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { bruneiToday } from "@/lib/bruneiDay";
import {
  AGENT_CHANNEL_OPTIONS,
  buildWhatsAppReport,
  filterEntries,
  formatReportDate,
  isValidDateKey,
  scopeLabel,
} from "@/lib/dailySalesReport";
import SalesFilterBar from "./SalesFilterBar";
import SalesReportForm from "./SalesReportForm";
import SalesTally from "./SalesTally";
import SalesEntryList from "./SalesEntryList";
import SalesWhatsAppPreview from "./SalesWhatsAppPreview";
import SalesEditDialog from "./SalesEditDialog";
import { CARD } from "../workspaceStyles";

const SECTION =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Workspace → Daily Sales Report: the shared sales board and WhatsApp text. */
export default function DailySalesReport() {
  const { user } = useAuth();
  const [today] = useState(() => bruneiToday());
  const [mode, setMode] = useState("single");
  const [singleDate, setSingleDate] = useState(today);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [agent, setAgent] = useState("all");
  const [agentChannel, setAgentChannel] = useState("all");
  const [entries, setEntries] = useState([]);
  const [previewEntries, setPreviewEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);

  // A date is only ever stored once it is a real YYYY-MM-DD key, so the single
  // date behind the preview can never be empty or half typed.
  const changeSingleDate = (value) => {
    if (isValidDateKey(value)) setSingleDate(value);
  };

  const changeFromDate = (value) => {
    if (!isValidDateKey(value)) return;
    setFromDate(value);
    // A range is never inverted: To follows a later From.
    if (value > toDate) setToDate(value);
  };

  const changeToDate = (value) => {
    if (!isValidDateKey(value)) return;
    setToDate(value);
    if (value < fromDate) setFromDate(value);
  };

  const chooseMode = (next) => {
    if (next === "range") {
      // A range opens on the day already being viewed.
      setFromDate(singleDate);
      setToDate(singleDate);
    } else if (!isValidDateKey(singleDate)) {
      setSingleDate(today);
    }
    setMode(next);
  };

  // Returns to the one valid single day the report is written for.
  const resetToToday = () => {
    setMode("single");
    setSingleDate(today);
    setFromDate(today);
    setToDate(today);
  };

  const chooseAgent = (value) => {
    setAgent(value);
    if (value === "all") setAgentChannel("all");
  };

  const load = useCallback(async () => {
    const query =
      mode === "range"
        ? { date_key: { $gte: fromDate, $lte: toDate } }
        : { date_key: singleDate };
    const page = await base44.entities.DailySalesReport.filter(query, {
      sort: "-created_date",
      limit: 200,
    });
    const items = page.items || [];
    setEntries(items);

    // The preview is always one full day, so a ranged view reads that day on
    // its own instead of reusing the multi-day slice.
    if (mode === "range") {
      const day = await base44.entities.DailySalesReport.filter(
        { date_key: singleDate },
        { sort: "-created_date", limit: 200 }
      );
      setPreviewEntries(day.items || []);
    } else {
      setPreviewEntries(items);
    }
    setLoading(false);
  }, [mode, singleDate, fromDate, toDate]);

  useEffect(() => {
    load();
  }, [load]);

  // Only today's own single-date view may change records; a past day and any
  // range are read and copy only.
  const editable = mode === "single" && singleDate === today;

  const handleCreate = async (payload) => {
    await base44.entities.DailySalesReport.create({
      ...payload,
      date_key: today,
      reported_by_name: user?.full_name || user?.email || "",
    });
    setFormKey((key) => key + 1);
    toast.success("Added to today's report");
    await load();
  };

  const handleSave = async (id, payload) => {
    await base44.entities.DailySalesReport.update(id, payload);
    setEditing(null);
    await load();
  };

  const handleDelete = async (id) => {
    await base44.entities.DailySalesReport.delete(id);
    await load();
  };

  // Scoped to today's Asia/Brunei date key, so no other day's report is ever
  // touched by a clear.
  const handleClearAll = async () => {
    await base44.entities.DailySalesReport.deleteMany({ date_key: today });
    toast.success("Today's reported sales cleared");
    await load();
  };

  const visibleEntries = filterEntries(entries, agent, agentChannel);
  const scope = scopeLabel({ mode, singleDate, fromDate, toDate });
  const channelShort = AGENT_CHANNEL_OPTIONS.find(
    (option) => option.key === agentChannel
  )?.short;
  const summary = [
    scope,
    agent === "all" ? "All Agents" : agent,
    agent === "all" ? null : channelShort,
  ]
    .filter(Boolean)
    .join(" • ");

  const filtered = agent !== "all" || mode === "range" || !editable;
  const listTitle = filtered ? `Reported Sales • ${summary}` : "Today's Reported Sales";
  const tallyTitle = filtered ? `Plan Tally • ${summary}` : "Today's Plan Tally";
  const emptyText = editable
    ? "Nothing reported yet today."
    : "No sales reported for this selection.";

  const reportText = buildWhatsAppReport(previewEntries, singleDate);
  const previewNote =
    mode === "range" || singleDate !== today || agent !== "all"
      ? `This preview is the full daily report for ${formatReportDate(
          singleDate
        )} only, not the filtered or multi-day view above.`
      : "";

  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <h2 className="text-lg font-black leading-tight text-foreground">
          Daily Sales Report
        </h2>
        <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">
          Workspace • Submit sales &amp; copy daily WhatsApp report
        </p>
      </div>

      <SalesFilterBar
        summary={summary}
        dates={{
          mode,
          onModeChange: chooseMode,
          singleDate,
          onSingleDateChange: changeSingleDate,
          fromDate,
          toDate,
          onFromChange: changeFromDate,
          onToChange: changeToDate,
          onToday: resetToToday,
        }}
        agent={{
          agent,
          onAgentChange: chooseAgent,
          agentChannel,
          onAgentChannelChange: setAgentChannel,
        }}
      />

      <div className={CARD}>
        <p className={SECTION}>Report New Sale</p>
        {editable ? (
          <SalesReportForm
            key={formKey}
            entries={entries}
            user={user}
            onSubmit={handleCreate}
            submitLabel="+ Add to Daily Report"
          />
        ) : (
          <p className="text-[11px] font-semibold leading-snug text-muted-foreground">
            {scope} is view and copy only. Use the Today button to report a new
            sale.
          </p>
        )}
      </div>

      <SalesTally
        entries={visibleEntries}
        title={tallyTitle}
        emptyText={emptyText}
      />

      <SalesWhatsAppPreview text={reportText} note={previewNote} />

      <SalesEntryList
        entries={visibleEntries}
        loading={loading}
        title={listTitle}
        emptyText={emptyText}
        readOnly={!editable}
        // A clear always wipes the whole day, so it is only offered on the
        // unfiltered today view instead of over a partial agent slice.
        canClear={editable && agent === "all"}
        onClearAll={handleClearAll}
        onEdit={setEditing}
        onDelete={handleDelete}
      />

      <SalesEditDialog
        entry={editable ? editing : null}
        entries={entries}
        user={user}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />
    </div>
  );
}