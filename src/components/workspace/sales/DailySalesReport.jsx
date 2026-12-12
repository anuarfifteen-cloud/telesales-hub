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
  validateRange,
} from "@/lib/dailySalesReport";
import SalesViewToggle from "./SalesViewToggle";
import TodayReportView from "./TodayReportView";
import HistoryFiltersView from "./HistoryFiltersView";
import SalesEditDialog from "./SalesEditDialog";
import { CARD } from "../workspaceStyles";

/**
 * Workspace → Daily Sales Report, split into two views: today's shift entry and
 * a history lookup. The history filters live here, so switching views keeps the
 * dates and agent the member already chose.
 */
export default function DailySalesReport() {
  const { user } = useAuth();
  const [today] = useState(() => bruneiToday());
  const [view, setView] = useState("today");

  // Today's Report always reads today's own date key.
  const [todayEntries, setTodayEntries] = useState([]);
  const [todayLoading, setTodayLoading] = useState(true);
  const [formKey, setFormKey] = useState(0);

  // History & Filters keeps its selections while the views are switched.
  const [mode, setMode] = useState("single");
  const [singleDate, setSingleDate] = useState(today);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [agent, setAgent] = useState("all");
  const [agentChannel, setAgentChannel] = useState("all");
  const [historyEntries, setHistoryEntries] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [editing, setEditing] = useState(null);

  const rangeError = mode === "range" ? validateRange(fromDate, toDate) : "";

  const loadToday = useCallback(async () => {
    const page = await base44.entities.DailySalesReport.filter(
      { date_key: today },
      { sort: "-created_date", limit: 200 }
    );
    setTodayEntries(page.items || []);
    setTodayLoading(false);
  }, [today]);

  const loadHistory = useCallback(async () => {
    // An inverted range is refused, so nothing is read for it.
    if (rangeError) {
      setHistoryEntries([]);
      setHistoryLoading(false);
      return;
    }
    setHistoryLoading(true);
    const query =
      mode === "range"
        ? { date_key: { $gte: fromDate, $lte: toDate } }
        : { date_key: singleDate };
    const page = await base44.entities.DailySalesReport.filter(query, {
      sort: "-created_date",
      limit: 200,
    });
    setHistoryEntries(page.items || []);
    setHistoryLoading(false);
  }, [mode, singleDate, fromDate, toDate, rangeError]);

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  useEffect(() => {
    if (view === "history") loadHistory();
  }, [view, loadHistory]);

  const refresh = async () => {
    await loadToday();
    if (view === "history") await loadHistory();
  };

  // A date is only ever stored once it is a real YYYY-MM-DD key, so a half
  // typed value can never reach a query.
  const changeSingleDate = (value) => {
    if (isValidDateKey(value)) setSingleDate(value);
  };

  const changeFromDate = (value) => {
    if (isValidDateKey(value)) setFromDate(value);
  };

  const changeToDate = (value) => {
    if (isValidDateKey(value)) setToDate(value);
  };

  const chooseMode = (next) => {
    // A range opens on the day already being looked at.
    if (next === "range") {
      setFromDate(singleDate);
      setToDate(singleDate);
    }
    setMode(next);
  };

  // Resets the lookup dates to today without leaving the history view.
  const resetDates = () => {
    setSingleDate(today);
    setFromDate(today);
    setToDate(today);
  };

  const chooseAgent = (value) => {
    setAgent(value);
    // All agents reads every channel; a named agent never sees Online Order.
    if (value === "all") setAgentChannel("all");
  };

  const changeView = (next) => {
    setEditing(null);
    setView(next);
  };

  const handleCreate = async (payload) => {
    await base44.entities.DailySalesReport.create({
      ...payload,
      date_key: today,
      reported_by_name: user?.full_name || user?.email || "",
    });
    setFormKey((key) => key + 1);
    toast.success("Added to today's report");
    await refresh();
  };

  const handleSave = async (id, payload) => {
    await base44.entities.DailySalesReport.update(id, payload);
    setEditing(null);
    await refresh();
  };

  const handleDelete = async (id) => {
    await base44.entities.DailySalesReport.delete(id);
    await refresh();
  };

  // Scoped to today's Asia/Brunei date key, so no other day is ever cleared.
  const handleClearAll = async () => {
    await base44.entities.DailySalesReport.deleteMany({ date_key: today });
    toast.success("Today's reported sales cleared");
    await refresh();
  };

  // Only a single day that is today may be changed; a past day and any range
  // stay view and copy only.
  const historyEditable = mode === "single" && singleDate === today;

  const visibleHistory = filterEntries(historyEntries, agent, agentChannel);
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

  // The preview is a whole-day, every-agent report, so it is only offered when
  // the lookup is exactly that.
  const showPreview = mode === "single" && agent === "all";
  const previewText = showPreview
    ? buildWhatsAppReport(historyEntries, singleDate)
    : null;
  const previewNote =
    showPreview && singleDate !== today
      ? `Full daily report for ${formatReportDate(singleDate)}.`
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
        <div className="mt-3">
          <SalesViewToggle view={view} onChange={changeView} />
        </div>
      </div>

      {view === "today" ? (
        <TodayReportView
          entries={todayEntries}
          loading={todayLoading}
          user={user}
          formKey={formKey}
          reportText={buildWhatsAppReport(todayEntries, today)}
          onSubmit={handleCreate}
          onEdit={setEditing}
          onDelete={handleDelete}
          onClearAll={handleClearAll}
        />
      ) : (
        <HistoryFiltersView
          dates={{
            mode,
            onModeChange: chooseMode,
            singleDate,
            onSingleDateChange: changeSingleDate,
            fromDate,
            toDate,
            onFromChange: changeFromDate,
            onToChange: changeToDate,
            onToday: resetDates,
          }}
          agent={{
            agent,
            onAgentChange: chooseAgent,
            agentChannel,
            onAgentChannelChange: setAgentChannel,
          }}
          summary={summary}
          rangeError={rangeError}
          entries={visibleHistory}
          loading={historyLoading}
          reportText={previewText}
          previewNote={previewNote}
          readOnly={!historyEditable}
          // A clear wipes the whole day, so it is only offered on the unfiltered
          // today lookup instead of over a partial agent slice.
          canClear={historyEditable && agent === "all"}
          onClearAll={handleClearAll}
          onEdit={setEditing}
          onDelete={handleDelete}
          onBackToToday={() => changeView("today")}
        />
      )}

      <SalesEditDialog
        entry={editing}
        entries={view === "today" ? todayEntries : historyEntries}
        user={user}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />
    </div>
  );
}