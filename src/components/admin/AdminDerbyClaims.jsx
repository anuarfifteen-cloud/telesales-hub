import { useCallback, useEffect, useState } from "react";
import { Gem, RefreshCw, ShieldQuestion } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { adminResolveClaim, monthLabel, rewardLabel } from "@/lib/derbyMonth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const ACTIONS = {
  mark_credited: "Mark credited (reward reached the balance)",
  authorize_retry: "Authorise a retry (reward was not credited)",
};

/**
 * Monthly Derby Top 3 reward claims that could not be confirmed.
 *
 * A claim is frozen the moment its wallet write is ambiguous, so it can never
 * pay twice. Only an admin can close it — after checking the player's balance.
 */
export default function AdminDerbyClaims() {
  const [adminUser, setAdminUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(null); // { claim, action }
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await base44.entities.DerbyMonthClaim.list({ sort: "-created_date", limit: 200 });
      setRows(page.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    base44.auth.me().then(setAdminUser).catch(() => {});
    load().catch(() => setLoading(false));
  }, [load]);

  const frozen = rows.filter((row) => row.claim_started && !row.wallet_credited);
  const credited = rows.filter((row) => row.wallet_credited);

  const run = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await adminResolveClaim({ adminUser, claim: pending.claim, action: pending.action });
      toast.success("Claim updated.");
      setPending(null);
      await load();
    } catch {
      toast.error("That resolution did not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-white p-4" style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">💎 Derby Monthly Reward Claims</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Top 3 monthly reward claims (3 Diamonds / 500 Chips / 100 Chips) whose credit could not be
              confirmed. Check the player&apos;s balance before resolving — nothing is paid from here.
            </p>
          </div>
          <button
            onClick={() => load()}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-border bg-white px-2 py-2 text-center">
          <p className="text-lg font-black tabular-nums text-rose-600">{frozen.length}</p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Needs review</p>
        </div>
        <div className="rounded-xl border border-border bg-white px-2 py-2 text-center">
          <p className="text-lg font-black tabular-nums text-emerald-600">{credited.length}</p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Credited</p>
        </div>
      </div>

      {loading && <div className="h-20 animate-pulse rounded-2xl bg-muted" />}

      {!loading && frozen.length === 0 && (
        <div className="rounded-2xl border border-border bg-white p-4 text-sm text-slate-500">
          No claims are waiting for review.
        </div>
      )}

      {frozen.map((claim) => (
        <div key={claim.id} className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{claim.user_name || claim.user_id}</p>
              <p className="text-[11px] font-semibold text-slate-600">
                {monthLabel(claim.month_key)} · {claim.rank ? `Rank ${claim.rank} · ` : ""}
                <span className="font-black text-slate-900">{rewardLabel(claim)}</span> ·{" "}
                {Number(claim.points) || 0} pts · started{" "}
                {claim.claim_started_at ? new Date(claim.claim_started_at).toLocaleString("en-GB", { timeZone: "Asia/Brunei" }) : "—"}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full border border-rose-300 bg-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-rose-700">
              <ShieldQuestion className="h-3 w-3" /> Frozen
            </span>
          </div>

          {claim.review_note && (
            <p className="mt-2 rounded-lg bg-white px-2 py-1.5 text-[10px] font-semibold text-rose-800">
              {claim.review_note}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              onClick={() => setPending({ claim, action: "mark_credited" })}
              className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <Gem className="mr-1 inline h-3 w-3" />
              Already credited
            </button>
            <button
              onClick={() => setPending({ claim, action: "authorize_retry" })}
              className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
            >
              Not credited — allow retry
            </button>
          </div>
        </div>
      ))}

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending ? ACTIONS[pending.action] : ""} — {pending?.claim.user_name}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.action === "mark_credited"
                ? `This closes the claim as paid. Only continue if you have confirmed ${rewardLabel(pending?.claim)} is already on their balance.`
                : `This unlocks the claim so the player can press Claim again. Only continue if you have confirmed ${rewardLabel(pending?.claim)} was NOT added.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={run} disabled={busy} style={{ background: "#d4af37", color: "#052e22" }}>
              {busy ? "Saving…" : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}