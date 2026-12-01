import { monthLabel } from "@/lib/derbyMonth";

/** Personal month summary: points, rank, and how provisional the standings are. */
export default function DerbyMonthHeader({ monthKey, myRow, total }) {
  const points = Number(myRow?.points) || 0;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-amber-400/40 p-3.5"
      style={{ background: "linear-gradient(150deg,#0f3b28 0%,#0a2a1d 60%,#072018 100%)" }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 0 2px rgba(212,175,55,0.18)" }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-300/80">
            Daily Derby · {monthLabel(monthKey)}
          </p>
          <h2 className="mt-0.5 text-2xl font-black leading-none text-amber-50">
            {points}
            <span className="ml-1 text-sm font-bold text-amber-200/60">pts</span>
          </h2>
        </div>
        <span className="shrink-0 rounded-full border border-amber-400/50 bg-amber-400/10 px-2 py-1 text-[9px] font-black uppercase tracking-widest text-amber-200">
          {myRow ? `Rank ${myRow.rank}` : "Unranked"}
        </span>
      </div>

      <p className="relative mt-2 text-[11px] font-semibold text-amber-200/75">
        {total > 0
          ? `${total} player${total === 1 ? "" : "s"} scoring this month.`
          : "No points scored this month yet."}{" "}
        Standings are provisional until the month ends.
      </p>
    </div>
  );
}