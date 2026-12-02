import { Coins, Crown } from "lucide-react";

/**
 * Prize-only Top 3 podium for the monthly Derby.
 * It shows what each finishing place pays — never who is currently sitting
 * there — so nothing on it can read as a provisional winner.
 */
const COLUMNS = [
  {
    place: 2,
    amount: "500",
    unit: "CHIPS",
    icon: Coins,
    height: "h-14",
    badge: "border-slate-300 bg-gradient-to-b from-white to-slate-100 text-slate-700",
    pedestal: "border-slate-300 bg-gradient-to-b from-slate-200 to-slate-400 text-slate-700",
  },
  {
    place: 1,
    amount: "3",
    unit: "DIAMONDS",
    icon: Crown,
    height: "h-24",
    badge:
      "border-amber-400 bg-gradient-to-b from-amber-100 to-amber-300 text-amber-950 shadow-[0_0_14px_-4px_rgba(245,158,11,0.8)]",
    pedestal:
      "border-amber-500 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-amber-950",
  },
  {
    place: 3,
    amount: "100",
    unit: "CHIPS",
    icon: Coins,
    height: "h-10",
    badge: "border-orange-300 bg-gradient-to-b from-orange-50 to-orange-200 text-orange-900",
    pedestal: "border-orange-300 bg-gradient-to-b from-orange-200 to-orange-400 text-orange-950",
  },
];

export default function DerbyPrizePodium() {
  return (
    <div className="rounded-2xl border border-border bg-white/95 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
          Top 3 prizes
        </p>
        <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">
          Monthly
        </span>
      </div>

      <div className="mt-2.5 flex items-end gap-1.5">
        {COLUMNS.map(({ place, amount, unit, icon: Icon, height, badge, pedestal }) => (
          <div key={place} className="flex flex-1 flex-col items-center gap-1">
            <div className={`w-full rounded-xl border px-1 py-1.5 text-center ${badge}`}>
              <Icon className="mx-auto h-3.5 w-3.5" strokeWidth={2.6} />
              <p className="mt-0.5 text-[14px] font-black leading-none tabular-nums">{amount}</p>
              <p className="mt-0.5 text-[7.5px] font-black uppercase tracking-[0.08em]">{unit}</p>
            </div>
            <div
              className={`flex w-full items-start justify-center rounded-t-lg border-x border-t pt-1 ${height} ${pedestal}`}
            >
              <span className="text-[15px] font-black leading-none tabular-nums">{place}</span>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-2 text-[10px] font-semibold leading-snug text-muted-foreground">
        Prizes are paid to the Top 3 once the month&apos;s last race finishes.
      </p>
    </div>
  );
}