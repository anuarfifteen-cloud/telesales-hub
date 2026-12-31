import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { todayInBrunei } from "@/lib/slots";
import { formatReportDate } from "@/lib/dailySalesReport";
import { TEAM_AGENTS, agentForRosterName, findTeamAgent } from "@/lib/teamAgents";
import { isPaidLeave } from "@/lib/rosterStatus";

const HEADER = "Daily Attendance to ✅ Check In, ⭕ Offday. Individual Update.";

/**
 * The day's attendance list, in the hub's 1–14 order. Off Day and PL come from
 * the active Brunei day's Roster; the tick belongs to the signed-in member only
 * and is saved the moment they copy, so a new day starts clean.
 */
export default function DailyAttendance({ todayOnly = false }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [todayKey, setTodayKey] = useState(() => todayInBrunei());
  // The day this device ticked itself in, so a rollover clears the tick even
  // before the new day's records are read.
  const [localTick, setLocalTick] = useState({ date: "", done: false });

  // Brunei midnight can pass while the tab stays open: re-read the date and the
  // day's roster without a reload.
  useEffect(() => {
    const id = setInterval(() => setTodayKey(todayInBrunei()), 30000);
    return () => clearInterval(id);
  }, []);

  const { data: roster = [] } = useQuery({
    queryKey: ["roster", todayKey],
    queryFn: () => base44.entities.RosterDatabase.filter({ date: todayKey }),
  });

  const { data: checkIns = [] } = useQuery({
    queryKey: ["attendance", todayKey],
    queryFn: () => base44.entities.AttendanceCheckIn.filter({ date_key: todayKey }),
  });

  const myAgent = findTeamAgent(user);
  const saved = checkIns.some((record) => record.user_id === user?.id);
  const checkedIn = saved || (localTick.date === todayKey && localTick.done);

  // Roster rows are matched by saved name (never by number), because the
  // numbering changed while older rows kept the names they were saved with.
  const statusFor = (agent) => {
    const rows = roster.filter(
      (row) => agentForRosterName(row.employee_name)?.number === agent.number
    );
    // Paid leave is read first, so a leave entry saved as an off day still
    // shows as PL rather than Offday.
    if (rows.some((row) => isPaidLeave(row.daily_task))) return " ⭕️ PL";
    if (rows.some((row) => row.shift_type === "Off")) return " ⭕️ Offday";
    return "";
  };

  const lineFor = (agent, tick) => {
    const mark = tick && myAgent?.number === agent.number ? " ✅" : "";
    return `${agent.name}${statusFor(agent)}${mark}`;
  };

  const buildText = (tick) =>
    [
      HEADER,
      formatReportDate(todayKey),
      "",
      ...TEAM_AGENTS.map((agent) => lineFor(agent, tick)),
    ].join("\n");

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
      await base44.entities.AttendanceCheckIn.create({
        user_id: user.id,
        user_name: myAgent.name,
        date_key: todayKey,
        checked_in: true,
      });
      queryClient.invalidateQueries({ queryKey: ["attendance", todayKey] });
    }
    setLocalTick({ date: todayKey, done: true });
    await writeClipboard(buildText(true));
    toast.success("Daily attendance copied");
  };

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-foreground">Daily Attendance</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
            {formatReportDate(todayKey)}
            {todayOnly && (
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[8px] font-black uppercase tracking-[0.08em] text-muted-foreground">
                Today only
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-[11px] font-black uppercase tracking-[0.1em] text-primary-foreground transition hover:opacity-90 active:scale-[0.98]"
        >
          <Copy className="h-3.5 w-3.5" strokeWidth={2.6} /> Copy
        </button>
      </div>

      <p className="mt-2 text-[10px] font-semibold leading-snug text-muted-foreground">
        {HEADER}
      </p>

      <div className="mt-2 rounded-lg bg-muted/40 p-2.5">
        {TEAM_AGENTS.map((agent) => (
          <p key={agent.number} className="text-xs font-semibold text-foreground">
            {lineFor(agent, checkedIn)}
          </p>
        ))}
      </div>
    </div>
  );
}