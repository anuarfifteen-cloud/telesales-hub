import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  awardsOfArchive,
  claimMonthReward,
  loadAllArchives,
  loadMonthStandings,
  loadMyClaims,
  monthLabel,
  rewardLabel,
  syncDerbyMonth,
} from "@/lib/derbyMonth";
import DerbyMonthHeader from "./DerbyMonthHeader";
import DerbyRewardBanner from "./DerbyRewardBanner";
import DerbyPrizePodium from "./DerbyPrizePodium";
import DerbyStandings from "./DerbyStandings";
import SeasonHistoryDrawer from "./SeasonHistoryDrawer";

/**
 * Monthly Derby standings.
 *
 * The month in play is always provisional. A finished month only becomes final
 * after the visit-triggered reconciliation has read every stored bet and race
 * for it, which is what unlocks its Top 3 rewards.
 */
export default function DerbyLeaderboard({ user, onUserUpdate }) {
  const [month, setMonth] = useState(null);
  const [rows, setRows] = useState([]);
  const [archives, setArchives] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const active = await syncDerbyMonth(user);
      setMonth(active);
      setRows(await loadMonthStandings(active?.month_key));
      // Every archive, not just the recent window, so an old unclaimed reward
      // is still found and offered.
      setArchives(await loadAllArchives());
      setClaims(await loadMyClaims(user?.id));
      setError("");
    } catch {
      setError("The leaderboard could not be loaded. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const myRow = rows.find((row) => row.user_id === user?.id) || null;
  const claimByMonth = new Map(claims.map((row) => [row.month_key, row]));

  // Every finished month this player placed in the Top 3 of and has not been
  // paid for, newest first.
  const unpaidList = archives
    .filter(
      (item) => Boolean(item.month_key) && !claimByMonth.get(item.month_key)?.wallet_credited
    )
    .map((item) => {
      const award = awardsOfArchive(item).find((a) => a.user_id === user?.id);
      return award ? { archive: item, award } : null;
    })
    .filter(Boolean);
  const unpaid = unpaidList[0] || null;

  const handleClaim = async () => {
    if (!unpaid || busy) return;
    setBusy(true);
    try {
      await claimMonthReward({
        user,
        monthKey: unpaid.archive.month_key,
        award: unpaid.award,
      });
      toast.success(`${rewardLabel(unpaid.award)} added to your balance!`);
      await onUserUpdate?.();
      await refresh();
    } catch (e) {
      toast.error(e?.message || "The reward could not be claimed.");
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <DerbyMonthHeader monthKey={month?.month_key} myRow={myRow} total={rows.length} />

      {unpaid && (
        <DerbyRewardBanner
          archive={unpaid.archive}
          award={unpaid.award}
          claim={claimByMonth.get(unpaid.archive.month_key)}
          extra={unpaidList.length - 1}
          busy={busy}
          onClaim={handleClaim}
        />
      )}

      <DerbyPrizePodium />

      <DerbyStandings
        rows={rows}
        userId={user?.id}
        error={error}
        onOpenHistory={() => setDrawerOpen(true)}
      />

      <p className="rounded-xl border border-border bg-muted/40 px-2.5 py-2 text-[10px] leading-snug text-muted-foreground">
        {monthLabel(month?.month_key)} runs until its last race. Standings stay provisional until the month
        ends — the Top 3 are finalised the first time anyone opens Horse Betting in the next month, and each
        of them can then claim their reward: 1st earns 3 Diamonds, 2nd 500 Chips, 3rd 100 Chips. Tied players
        share a rank and are all paid, and a reward waits in later months until it is claimed.
      </p>

      <SeasonHistoryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        history={archives.slice(0, 12)}
        userId={user?.id}
      />
    </div>
  );
}