import { History } from "lucide-react";
import { POINTS_BY_PLACE } from "@/lib/derbyMonth";
import { ordinal } from "@/lib/derbyFinish";

function initialsOf(name) {
  const parts = (name || "?").trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "?";
}

/** The month's live standings plus the points each finishing place earns. */
export default function DerbyStandings({ rows = [], userId, onOpenHistory, error }) {
  return (
    <div className="rounded-2xl border border-border bg-white/95 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
          Monthly standings
        </p>
        <button
          onClick={onOpenHistory}
          className="flex items-center gap-1 rounded-full border border-border px-2 py-1 text-[10px] font-black uppercase tracking-wider text-muted-foreground transition hover:text-foreground"
        >
          <History className="h-3 w-3" /> Past months
        </button>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1">
        {POINTS_BY_PLACE.map((value, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg bg-muted/50 px-1.5 py-1">
            <span className="text-[10px] font-bold text-muted-foreground">{ordinal(i + 1)}</span>
            <span className="text-[10px] font-black tabular-nums text-foreground">+{value} pts</span>
          </div>
        ))}
      </div>

      {error && (
        <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-2 text-[11px] font-semibold text-rose-700">{error}</p>
      )}

      {rows.length === 0 ? (
        <p className="mt-2 rounded-xl border border-dashed border-border px-3 py-6 text-center text-[11px] font-semibold text-muted-foreground">
          No points yet this month. A bet scores 6 points for a winning horse, down to 1 point for
          fifth — once per race day.
        </p>
      ) : (
        <div className="mt-2 flex flex-col gap-1">
          {rows.map((row) => {
            const mine = row.user_id === userId;
            return (
              <div
                key={row.user_id}
                className={`flex items-center gap-2 rounded-xl px-2 py-1.5 ${
                  mine ? "bg-amber-50 ring-1 ring-amber-300" : "bg-muted/40"
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-black ${
                    row.rank === 1
                      ? "bg-amber-300 text-amber-950"
                      : row.rank === 2
                        ? "bg-slate-200 text-slate-700"
                        : row.rank === 3
                          ? "bg-orange-200 text-orange-900"
                          : "bg-white text-muted-foreground"
                  }`}
                >
                  {row.rank}
                </span>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-900 text-[9px] font-black text-amber-200">
                  {initialsOf(row.user_name)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-foreground">
                  {row.user_name || "Player"}
                  {mine && <span className="ml-1 text-[9px] font-black uppercase text-amber-600">You</span>}
                </span>
                <span className="shrink-0 text-[10px] font-semibold text-muted-foreground">
                  {row.days} race{row.days === 1 ? "" : "s"}
                </span>
                <span className="shrink-0 text-[11px] font-black tabular-nums text-foreground">{row.points}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}