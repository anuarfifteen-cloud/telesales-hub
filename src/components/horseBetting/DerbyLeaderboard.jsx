import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import {
  claimMonthDiamond,
  loadMonthStandings,
  loadMyClaims,
  monthLabel,
  syncDerbyMonth,
} from "@/lib/derbyMonth";
import DerbyChampionBanner from "./DerbyChampionBanner";
import DerbyMonthHeader from "./DerbyMonthHeader";
import DerbyStandings from "./DerbyStandings";
import SeasonHistoryDrawer from "./SeasonHistoryDrawer";

/**
 * Monthly Derby standings.
 *
 * The month in play is always provisional. A finished month only becomes final
 * after the visit-triggered reconciliation has read every stored bet and race
 * for it, which is what unlocks its champions' Diamond.
 */
export default function DerbyLeaderboard({ user, onUserUpdate }) {
  const [month, setMonth] = useState(null);
  const [rows, setRows] = useState([]);
  const [past, setPast] = useState([]);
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
      const archive = await base44.entities.DerbySeasonHistory.list({ sort: "-archived_at", limit: 12 });
      setPast(archive.items || []);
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

  // The most recent finished month this player won and has not been paid for.
  const unpaid = past.find(
    (item) =>
      Boolean(item.month_key) &&
      ((item.champions || []).some((c) => c.user_id === user?.id) || item.champion_id === user?.id) &&
      !claimByMonth.get(item.month_key)?.wallet_credited
  );

  const handleClaim = async () => {
    if (!unpaid || busy) return;
    setBusy(true);
    try {
      await claimMonthDiamond({ user, monthKey: unpaid.month_key, points: unpaid.champion_points });
      toast.success("1 Diamond added to your balance! 💎");
      await onUserUpdate?.();
      await refresh();
    } catch (e) {
      toast.error(e?.message || "The Diamond could not be claimed.");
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
        <DerbyChampionBanner
          archive={unpaid}
          claim={claimByMonth.get(unpaid.month_key)}
          busy={busy}
          onClaim={handleClaim}
        />
      )}

      <DerbyStandings
        rows={rows}
        userId={user?.id}
        error={error}
        onOpenHistory={() => setDrawerOpen(true)}
      />

      <p className="rounded-xl border border-border bg-muted/40 px-2.5 py-2 text-[10px] leading-snug text-muted-foreground">
        {monthLabel(month?.month_key)} runs until its last race. Standings stay provisional until the month
        ends — the champions are finalised the first time anyone opens Horse Betting in the next month, and
        everyone tied on the highest positive score can then claim 1 Diamond.
      </p>

      <SeasonHistoryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        history={past}
        userId={user?.id}
      />
    </div>
  );
}