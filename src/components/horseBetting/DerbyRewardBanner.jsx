import { Coins, Gem, Trophy } from "lucide-react";
import { monthLabel, rewardLabel } from "@/lib/derbyMonth";
import { ordinal } from "@/lib/derbyFinish";

/**
 * An unclaimed monthly Top 3 reward: 3 Diamonds for 1st, 500 Chips for 2nd,
 * 100 Chips for 3rd. It stays on the leaderboard in every later month until
 * the reward is actually credited.
 */
export default function DerbyRewardBanner({ archive, award, claim, extra, busy, onClaim }) {
  const label = monthLabel(archive?.month_key);
  const rank = Number(award?.rank) || 0;
  const points = Number(award?.points) || 0;
  const isDiamond = award?.reward_type !== "chips";
  const tied = (archive?.standings || []).filter((row) => Number(row.points) === points).length;
  const pending = Boolean(claim?.claim_started) && !claim?.wallet_credited;
  const reward = rewardLabel(award);
  const Icon = isDiamond ? Gem : Coins;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-400 bg-gradient-to-br from-amber-200 via-amber-100 to-amber-50 p-3.5 shadow-[0_6px_20px_rgba(212,175,55,0.25)]">
      <div className="flex items-start gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-400 text-amber-950">
          <Trophy className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-700">
            {label} monthly reward
          </p>
          <h3 className="text-sm font-black leading-tight text-amber-950">
            {tied > 1 ? `You tied for ${ordinal(rank)} place` : `You finished ${ordinal(rank)}`}
          </h3>
          <p className="mt-0.5 text-[11px] font-semibold text-amber-800">
            {points} points{tied > 1 ? ` · ${tied} players tied on ${points}` : ""} · {reward} is yours to
            claim.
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
          <Icon className="h-3.5 w-3.5" /> {busy ? "Claiming…" : `Claim ${reward}`}
        </button>
      )}

      {extra > 0 && !pending && (
        <p className="mt-2 text-center text-[10px] font-bold text-amber-800">
          You also have {extra} more unclaimed month{extra === 1 ? "" : "s"} waiting.
        </p>
      )}
    </div>
  );
}