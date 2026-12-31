import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Pencil, RotateCcw, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { todayInBrunei } from "@/lib/slots";
import { formatReportDate } from "@/lib/dailySalesReport";
import { TEAM_AGENTS, agentForRosterName, findTeamAgent } from "@/lib/teamAgents";
import { isPaidLeave } from "@/lib/rosterStatus";
import AttendanceStatusEditor from "./AttendanceStatusEditor";

const HEADER = "Daily Attendance to ✅ Check In, ⭕ Offday. Individual Update.";

const MARKERS = { active: "", off: " ⭕️ Offday", pl: " ⭕️ PL" };

// Hand-typed attendance text, kept on this device only and keyed by the Brunei
// day (DD.MM.YYYY) it was written for, so it survives tab switches and reloads
// within that day and a new day starts from the Roster again.
const DRAFT_STORAGE_KEY = "ts-hub.attendance-drafts";

function readDrafts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * The day's attendance list, in the hub's 1–14 order. Off Day and PL come from
 * the active Brunei day's Roster, unless a manual override was set for that day;
 * the tick belongs to the signed-in member only and is saved the moment they
 * copy, so a new day starts clean.
 */
export default function DailyAttendance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [todayKey, setTodayKey] = useState(() => todayInBrunei());
  // The day this device ticked itself in, so a rollover clears the tick even
  // before the new day's records are read.
  const [localTick, setLocalTick] = useState({ date: "", done: false });
  // Manual Offday / PL corrections, keyed by the Brunei day (DD.MM.YYYY) they
  // were made on, so a new day falls straight back to the Roster.
  const [overridesByDate, setOverridesByDate] = useState({});
  const [editorOpen, setEditorOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  // Free-form attendance text per Brunei day, plus whether the textarea is open.
  const [drafts, setDrafts] = useState(readDrafts);
  const [textEditing, setTextEditing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // A full or blocked store never blocks the copy button.
    }
  }, [drafts]);

  // Brunei midnight can pass while the tab stays open: re-read the date and the
  // day's roster without a reload.
  useEffect(() => {
    const id = setInterval(() => setTodayKey(todayInBrunei()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  const { data: roster = [] } = useQuery({
    queryKey: ["roster", todayKey],
    queryFn: () => base44.entities.RosterDatabase.filter({ date: todayKey }),
  });

  const { data: checkIns = [] } = useQuery({
    queryKey: ["attendance", todayKey],
    queryFn: () => base44.entities.AttendanceCheckIn.filter({ date_key: todayKey }),
  });

  const dateKey = formatReportDate(todayKey);
  const overrides = overridesByDate[dateKey] || {};

  const myAgent = findTeamAgent(user);
  const saved = checkIns.some((record) => record.user_id === user?.id);
  const checkedIn = saved || (localTick.date === todayKey && localTick.done);

  // Roster rows are matched by saved name (never by number), because the
  // numbering changed while older rows kept the names they were saved with.
  const rosterStatus = (agent) => {
    const rows = roster.filter(
      (row) => agentForRosterName(row.employee_name)?.number === agent.number
    );
    // Paid leave is read first, so a leave entry saved as an off day still
    // shows as PL rather than Offday.
    if (rows.some((row) => isPaidLeave(row.daily_task))) return "pl";
    if (rows.some((row) => row.shift_type === "Off")) return "off";
    return "active";
  };

  const statusOf = (agent) => overrides[agent.number] || rosterStatus(agent);

  const statuses = useMemo(() => {
    const next = {};
    TEAM_AGENTS.forEach((agent) => {
      next[agent.number] = overrides[agent.number] || rosterStatus(agent);
    });
    return next;
  }, [roster, overrides]);

  const counts = useMemo(() => {
    const values = Object.values(statuses);
    return {
      working: values.filter((value) => value === "active").length,
      pl: values.filter((value) => value === "pl").length,
      off: values.filter((value) => value === "off").length,
    };
  }, [statuses]);

  const lineFor = (agent, tick) => {
    const mark = tick && myAgent?.number === agent.number ? " ✅" : "";
    return `${agent.name}${MARKERS[statusOf(agent)]}${mark}`;
  };

  const buildText = (tick) =>
    [HEADER, dateKey, "", ...TEAM_AGENTS.map((agent) => lineFor(agent, tick))].join("\n");

  // The auto-generated list for the day, and the hand-typed text that replaces
  // it once the member edits it.
  const autoText = buildText(checkedIn);
  const draft = drafts[dateKey];
  const hasDraft = typeof draft === "string" && draft.trim().length > 0;
  const isCustom = hasDraft && draft !== autoText;

  const updateDraft = (value) => setDrafts((prev) => ({ ...prev, [dateKey]: value }));

  const resetText = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[dateKey];
      return next;
    });
    setTextEditing(false);
    toast.success("Attendance text reset to Roster");
  };

  const writeClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers and non-secure contexts have no clipboard API.
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
  };

  const handleCopy = async () => {
    if (myAgent && !saved) {
      // The tick is recorded once for today; a failed write never blocks a copy.
      await base44.entities.AttendanceCheckIn.create({
        user_id: user.id,
        user_name: myAgent.name,
        date_key: todayKey,
        checked_in: true,
      })
        .then(() => queryClient.invalidateQueries({ queryKey: ["attendance", todayKey] }))
        .catch(() => {});
    }
    setLocalTick({ date: todayKey, done: true });
    // A hand-typed draft is copied exactly as written; otherwise the generated list.
    await writeClipboard(hasDraft ? draft : buildText(true));
    setCopied(true);
    toast.success("Daily attendance copied");
  };

  const setOverride = (number, status) => {
    setOverridesByDate((prev) => ({
      ...prev,
      [dateKey]: { ...(prev[dateKey] || {}), [number]: status },
    }));
  };

  const resetOverrides = () => {
    setOverridesByDate((prev) => {
      const next = { ...prev };
      delete next[dateKey];
      return next;
    });
  };

  const pills = [
    { label: "Working", value: counts.working, tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
    { label: "PL", value: counts.pl, tone: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300" },
    { label: "Offday", value: counts.off, tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" },
    {
      label: "You",
      value: checkedIn ? "✅" : "—",
      tone: checkedIn
        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
        : "bg-muted text-muted-foreground",
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">Daily Attendance</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
            {dateKey}
            {isCustom && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.06em] text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                Custom edit
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setEditorOpen((open) => !open)}
            aria-expanded={editorOpen}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-2 text-[10px] font-black uppercase tracking-[0.08em] transition active:scale-[0.98] ${
              editorOpen
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2.6} /> Edit Offday / PL
          </button>
          <button
            type="button"
            onClick={() => setTextEditing((open) => !open)}
            aria-expanded={textEditing}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-2 text-[10px] font-black uppercase tracking-[0.08em] transition active:scale-[0.98] ${
              textEditing
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2.6} /> Edit
          </button>
          <button
            type="button"
            onClick={resetText}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-2 text-[10px] font-black uppercase tracking-[0.08em] text-muted-foreground transition hover:bg-accent hover:text-accent-foreground active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.6} /> Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-[11px] font-black uppercase tracking-[0.1em] text-primary-foreground transition hover:opacity-90 active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={3} /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={2.6} /> Copy
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        {pills.map((pill) => (
          <span
            key={pill.label}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${pill.tone}`}
          >
            {pill.label} <span className="tabular-nums">{pill.value}</span>
          </span>
        ))}
      </div>

      <p className="mt-2 text-[10px] font-semibold leading-snug text-muted-foreground">{HEADER}</p>

      {textEditing ? (
        <textarea
          value={draft ?? autoText}
          onChange={(event) => updateDraft(event.target.value)}
          rows={14}
          spellCheck={false}
          aria-label="Editable daily attendance text"
          className="mt-2 w-full resize-y rounded-lg border border-border bg-card px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      ) : (
        <div className="mt-2 rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1">
          {(hasDraft ? draft.split("\n") : TEAM_AGENTS.map((agent) => lineFor(agent, checkedIn))).map(
            (line, index) => {
              const isMe = myAgent && line.startsWith(`${myAgent.name}`) && line.includes("✅");
              return (
                <p
                  key={index}
                  className={`whitespace-pre-wrap border-b border-border/40 py-1 text-[11px] leading-tight last:border-b-0 ${
                    isMe ? "font-black text-primary" : "font-semibold text-foreground"
                  }`}
                >
                  {line || "\u00A0"}
                </p>
              );
            }
          )}
        </div>
      )}

      {editorOpen && (
        <AttendanceStatusEditor
          dateKey={dateKey}
          statuses={statuses}
          onSelect={setOverride}
          onReset={resetOverrides}
        />
      )}
    </div>
  );
}