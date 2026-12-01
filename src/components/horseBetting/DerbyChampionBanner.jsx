import { Gem, Trophy } from "lucide-react";
import { monthLabel } from "@/lib/derbyMonth";

/**
 * Last month's champion, still unpaid. It stays on the leaderboard in every
 * later month until the Diamond is actually credited.
 */
export default function DerbyChampionBanner({ archive, claim, busy, onClaim }) {
  const label = monthLabel(archive?.month_key);
  const points = Number(archive?.champion_points) || 0;
  const tied = (archive?.champions || []).length;
  const pending = Boolean(claim?.claim_started) && !claim?.wallet_credited;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-400 bg-gradient-to-br from-amber-200 via-amber-100 to-amber-50 p-3.5 shadow-[0_6px_20px_rgba(212,175,55,0.25)]">
      <div className="flex items-start gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-400 text-amber-950">
          <Trophy className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-700">
            Last month champion · {label}
          </p>
          <h3 className="text-sm font-black leading-tight text-amber-950">
            {tied > 1 ? `You tied for the ${label} title` : `You won ${label}`}
          </h3>
          <p className="mt-0.5 text-[11px] font-semibold text-amber-800">
            {points} points{tied > 1 ? ` · ${tied} players tied at the top` : ""} · 1 Diamond is yours to claim.
          </p>
        </div>
      </div>

      {pending ? (
        <p className="mt-2.5 rounded-full bg-amber-950/10 px-3 py-2 text-center text-[10px] font-black uppercase tracking-widest text-amber-900">
          Paused for admin review
        </p>
      ) : (
        <button
          onClick={onClaim}
          disabled={busy}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-950 py-2.5 text-xs font-black uppercase tracking-widest text-amber-200 shadow-[0_3px_12px_rgba(5,46,34,0.35)] transition hover:brightness-110 disabled:opacity-60"
        >
          <Gem className="h-3.5 w-3.5" /> {busy ? "Claiming…" : "Claim 1 Diamond"}
        </button>
      )}
    </div>
  );
}