import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { TEAM_AGENTS } from "@/lib/teamAgents";
import { STATUS_OPTIONS, isStatusEntry, shiftDateKey, statusOf } from "@/lib/rosterStatus";

const DAY_TABS = [
  { offset: -1, label: "Yesterday" },
  { offset: 0, label: "Today" },
  { offset: 1, label: "Tomorrow" },
];

const STATUS_LABEL = { offday: "Offday", pl: "PL" };

/**
 * Offday / PL status entries for the attendance list. Every member can add,
 * switch and remove them — only for today, yesterday and tomorrow, which the
 * backend checks again on every write.
 */
export default function RosterStatusEditor({ today }) {
  const queryClient = useQueryClient();
  const [dayOffset, setDayOffset] = useState(0);
  const [agentNumber, setAgentNumber] = useState("");
  const [status, setStatus] = useState("offday");
  const [busy, setBusy] = useState(false);

  const date = shiftDateKey(today, dayOffset);

  const { data: rows = [] } = useQuery({
    queryKey: ["roster", date],
    queryFn: () => base44.entities.RosterDatabase.filter({ date }),
  });

  const entries = rows.filter(isStatusEntry);
  const takenNumbers = new Set(entries.map((row) => row.employee_number));
  const available = TEAM_AGENTS.filter((agent) => !takenNumbers.has(agent.number));

  const run = async (payload, message) => {
    setBusy(true);
    try {
      await base44.functions.invoke("rosterStatus", payload);
      await queryClient.invalidateQueries({ queryKey: ["roster"] });
      toast.success(message);
      return true;
    } catch (e) {
      toast.error(e?.response?.data?.error || "That change could not be saved.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async () => {
    const agent = TEAM_AGENTS.find((item) => String(item.number) === agentNumber);
    if (!agent) {
      toast.error("Choose a team member.");
      return;
    }
    const saved = await run(
      { action: "create", date, employee_number: agent.number, employee_name: agent.name, status },
      `${agent.name} marked ${STATUS_LABEL[status]}`
    );
    if (saved) setAgentNumber("");
  };

  const handleSwitch = (entry) => {
    const next = statusOf(entry) === "pl" ? "offday" : "pl";
    run({ action: "update", id: entry.id, status: next }, `Switched to ${STATUS_LABEL[next]}`);
  };

  const handleDelete = (entry) => {
    run({ action: "delete", id: entry.id }, "Status removed");
  };

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-sm font-bold text-foreground">Roster Status</p>
      <p className="mt-0.5 text-[10px] font-semibold leading-snug text-muted-foreground">
        Anyone can add, switch or remove Offday / PL. Only today, yesterday and tomorrow.
      </p>

      <div className="mt-2 grid grid-cols-3 gap-1 rounded-full bg-muted p-1">
        {DAY_TABS.map((tab) => (
          <button
            key={tab.offset}
            type="button"
            onClick={() => setDayOffset(tab.offset)}
            className={`rounded-full py-1 text-[10px] font-black uppercase tracking-[0.06em] transition ${
              dayOffset === tab.offset
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-2 space-y-1">
        {entries.length === 0 ? (
          <p className="rounded-lg bg-muted/40 px-2.5 py-2 text-[11px] font-semibold text-muted-foreground">
            No status set for this day yet.
          </p>
        ) : (
          entries.map((entry) => {
            const key = statusOf(entry);
            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-2 py-1.5"
              >
                <span className="min-w-0 truncate text-xs font-semibold text-foreground">
                  {entry.employee_number}. {entry.employee_name}
                </span>
                <div className="flex flex-shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleSwitch(entry)}
                    disabled={busy}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.06em] transition disabled:opacity-50 ${
                      key === "pl"
                        ? "bg-pink-100 text-pink-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {STATUS_LABEL[key]}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry)}
                    disabled={busy}
                    aria-label={`Remove ${entry.employee_name}'s status`}
                    className="rounded-md p-1 text-muted-foreground transition hover:text-red-500 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {available.length > 0 && (
        <div className="mt-2 space-y-1.5 border-t border-border pt-2">
          <div className="flex gap-1.5">
            <select
              value={agentNumber}
              onChange={(e) => setAgentNumber(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-[11px] font-semibold text-foreground focus:outline-none"
            >
              <option value="">Add member…</option>
              {available.map((agent) => (
                <option key={agent.number} value={String(agent.number)}>
                  {agent.number}. {agent.name}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex-shrink-0 rounded-lg border border-border bg-background px-2 py-1.5 text-[11px] font-semibold text-foreground focus:outline-none"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={busy || !agentNumber}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.08em] text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Save status
          </button>
        </div>
      )}
    </div>
  );
}