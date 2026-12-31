import { TEAM_AGENTS } from "@/lib/teamAgents";

const OPTIONS = [
  { key: "active", label: "Active" },
  { key: "off", label: "Offday" },
  { key: "pl", label: "PL" },
];

/**
 * Manual Offday / PL editor for the day's attendance list. The 14 agents are
 * listed in the hub's own 1–14 order, each with the three statuses it can take,
 * so a correction for one day never touches the Roster itself.
 */
export default function AttendanceStatusEditor({ dateKey, statuses, onSelect, onReset }) {
  return (
    <div className="mt-2 rounded-lg border border-border bg-muted/30 p-2">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Manual status · {dateKey}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="flex-shrink-0 rounded-full border border-border bg-card px-2 py-1 text-[10px] font-bold text-foreground transition hover:bg-accent active:scale-[0.98]"
        >
          Reset to Roster
        </button>
      </div>

      <div className="max-h-64 space-y-1 overflow-y-auto pr-0.5">
        {TEAM_AGENTS.map((agent) => (
          <div
            key={agent.number}
            className="flex items-center justify-between gap-2 rounded-md bg-card/70 px-2 py-1"
          >
            <span className="min-w-0 truncate text-[11px] font-semibold text-foreground">
              <span className="text-muted-foreground">{agent.number}.</span> {agent.name}
            </span>
            <div className="flex flex-shrink-0 gap-1">
              {OPTIONS.map((option) => {
                const active = statuses[agent.number] === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => onSelect(agent.number, option.key)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition active:scale-[0.97] ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}