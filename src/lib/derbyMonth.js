import { base44 } from "@/api/base44Client";
import { bruneiToday } from "@/lib/bruneiDay";
import { placeOf } from "@/lib/derbyFinish";

/**
 * Daily Derby monthly standings and the champion's Diamond.
 *
 * Free-tier friendly: nothing runs on a schedule. The month is played live, and
 * the first player to open Horse Betting in a new month reconciles the finished
 * month from the stored race + bet records, then closes it. Claims stay locked
 * until that reconciliation has completed, so a half-read month can never hand
 * out a Diamond.
 *
 * Standings are always DERIVED from the readable bet and race rows — no browser
 * ever writes another player's score, which is why this needs no cross-owner
 * write permission.
 */

export const POINTS_BY_PLACE = [6, 4, 3, 2, 1, 0];

/** 1st → 6, 2nd → 4, 3rd → 3, 4th → 2, 5th → 1, 6th → 0. */
export function pointsForPlace(place) {
  const p = Number(place);
  return p >= 1 && p <= 6 ? POINTS_BY_PLACE[p - 1] : 0;
}

/* ── Brunei month keys ─────────────────────────────────────────────────── */

/** "2026-12-01" → "2026-12". */
export function monthKeyOf(dateKey) {
  return String(dateKey || "").slice(0, 7);
}

/** The month being played right now, on the network-anchored Brunei clock. */
export function currentMonthKey() {
  return monthKeyOf(bruneiToday());
}

/** First and last race dates of a month key. */
export function monthBounds(monthKey) {
  const [year, month] = String(monthKey || "").split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { first: `${monthKey}-01`, last: `${monthKey}-${String(lastDay).padStart(2, "0")}` };
}

/** "2026-12" → "December 2026". */
export function monthLabel(monthKey) {
  if (!monthKey) return "";
  try {
    return new Date(`${monthKey}-01T00:00:00+08:00`).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "Asia/Brunei",
    });
  } catch {
    return monthKey;
  }
}

/* ── Reads (every page, so a busy month is never half-counted) ─────────── */

const PAGE_SIZE = 200;

async function readAllMonthBets(monthKey) {
  const { first, last } = monthBounds(monthKey);
  const rows = [];
  let cursor = null;
  // 50 pages × 200 is far beyond a month of daily bets; the guard only stops a
  // runaway loop if the cursor ever repeats.
  for (let guard = 0; guard < 50; guard += 1) {
    const page = await base44.entities.HorseBet.filter(
      { race_date: { $gte: first, $lte: last } },
      { sort: "created_date", limit: PAGE_SIZE, ...(cursor ? { cursor } : {}) }
    );
    rows.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return rows;
}

async function readAllMonthRaces(monthKey) {
  const { first, last } = monthBounds(monthKey);
  const rows = [];
  let cursor = null;
  for (let guard = 0; guard < 10; guard += 1) {
    const page = await base44.entities.HorseRace.filter(
      { race_date: { $gte: first, $lte: last } },
      { sort: "created_date", limit: 100, ...(cursor ? { cursor } : {}) }
    );
    rows.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return rows;
}

/* ── Standings ─────────────────────────────────────────────────────────── */

/**
 * Every player's points for the month, derived from the stored bets and races.
 *
 * A bet counts once per player per race day, only when its stake was actually
 * confirmed and the day's result exists — so a duplicate row or a reload can
 * never score twice.
 */
export function buildStandings(bets = [], races = []) {
  // Rows arrive oldest-first; the earliest row for a date is the one players
  // actually saw (the same row loadTodayRace keeps), so later duplicates are ignored.
  const raceByDate = new Map();
  for (const race of races || []) {
    if (!raceByDate.has(race.race_date)) raceByDate.set(race.race_date, race);
  }
  const counted = new Set();
  const byUser = new Map();

  for (const bet of bets || []) {
    if (!bet?.user_id || bet.status === "pending") continue;
    const race = raceByDate.get(bet.race_date);
    if (!race?.winning_horse_id || race.status === "cancelled") continue;

    const once = `${bet.user_id}|${bet.race_date}`;
    if (counted.has(once)) continue;
    counted.add(once);

    const place = placeOf(race.horses, race.winning_horse_id, bet.horse_id);
    if (!place) continue;

    const row =
      byUser.get(bet.user_id) || {
        user_id: bet.user_id,
        user_name: bet.user_name || "Player",
        points: 0,
        days: 0,
      };
    row.points += pointsForPlace(place);
    row.days += 1;
    byUser.set(bet.user_id, row);
  }

  return [...byUser.values()]
    .sort((a, b) => b.points - a.points || a.user_name.localeCompare(b.user_name))
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

/** Everyone on the highest positive score — all of them share the title. */
export function championsOf(standings = []) {
  const top = Number(standings?.[0]?.points) || 0;
  if (top <= 0) return [];
  return standings.filter((row) => row.points === top);
}

/** Live standings for a month, straight from the stored records. */
export async function loadMonthStandings(monthKey) {
  if (!monthKey) return [];
  const [bets, races] = await Promise.all([readAllMonthBets(monthKey), readAllMonthRaces(monthKey)]);
  return buildStandings(bets, races);
}

/* ── The month cycle ───────────────────────────────────────────────────── */

async function loadOrCreateMonth() {
  const monthKey = currentMonthKey();
  const page = await base44.entities.DerbySeason.filter(
    { month_key: monthKey },
    { sort: "-created_date", limit: 1 }
  );
  const found = (page.items || [])[0];
  if (found) return found;

  const latest = await base44.entities.DerbySeason.list({ sort: "-season_number", limit: 1 });
  const next = (Number((latest.items || [])[0]?.season_number) || 0) + 1;
  try {
    await base44.entities.DerbySeason.create({
      season_number: next,
      month_key: monthKey,
      final_day: monthBounds(monthKey).last,
      status: "active",
      started_at: new Date().toISOString(),
    });
  } catch {
    /* another player may have created it at the same moment — reread below */
  }

  const again = await base44.entities.DerbySeason.filter(
    { month_key: monthKey },
    { sort: "-created_date", limit: 1 }
  );
  return (again.items || [])[0] || null;
}

/** "2026-12" + (-1) → "2026-11". */
function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}`;
}

/**
 * Reads a whole month and freezes its standings into the archive.
 *
 * Returns false when the month holds no completed race at all, so nothing is
 * archived for a month nobody played. The archive is only ever created once —
 * a repeated visit finds it and skips the write.
 */
async function reconcileMonth({ monthKey, seasonNumber, finalDay }) {
  const bets = await readAllMonthBets(monthKey);
  if (!bets.length) return false;

  const races = await readAllMonthRaces(monthKey);
  const standings = buildStandings(bets, races);
  if (!standings.length) return false;

  const champions = championsOf(standings);
  const archived = await base44.entities.DerbySeasonHistory.filter({ month_key: monthKey }, { limit: 1 });
  if (!(archived.items || []).length) {
    await base44.entities.DerbySeasonHistory.create({
      month_key: monthKey,
      season_number: seasonNumber,
      final_day: finalDay || monthBounds(monthKey).last,
      standings: standings.map((r) => ({
        rank: r.rank,
        user_id: r.user_id,
        user_name: r.user_name,
        points: r.points,
      })),
      champions: champions.map((r) => ({ user_id: r.user_id, user_name: r.user_name, points: r.points })),
      champion_id: champions[0]?.user_id || "",
      champion_name:
        champions.length > 1
          ? `${champions.length} tied champions`
          : champions[0]?.user_name || "No champion",
      champion_points: Number(champions[0]?.points) || 0,
      archived_at: new Date().toISOString(),
    });
  }

  return true;
}

/**
 * Visit heartbeat: finalise every finished month, then return the month in play.
 *
 * The archive is written before the month is closed, so a failed write leaves
 * the month open and the next visit retries; a failed close finds the archive
 * already there and only closes. Either way claims stay locked until it lands.
 */
export async function syncDerbyMonth(user) {
  const current = currentMonthKey();
  const active = await base44.entities.DerbySeason.filter({ status: "active" }, { limit: 50 });
  const finished = (active.items || []).filter((row) => row.month_key && row.month_key < current);

  for (const row of finished) {
    try {
      await reconcileMonth({
        monthKey: row.month_key,
        seasonNumber: row.season_number,
        finalDay: row.final_day,
      });
      const stamp = new Date().toISOString();
      await base44.entities.DerbySeason.update(row.id, {
        status: "closed",
        reconciled_at: stamp,
        reconciled_by: user?.id || "",
        closed_at: stamp,
      });
    } catch {
      /* leave the month open — claims stay locked and the next visit retries */
    }
  }

  // A month played before this system existed has no month row at all, so its
  // champions are still reconciled once straight from the stored bets.
  try {
    const previous = shiftMonth(current, -1);
    const archived = await base44.entities.DerbySeasonHistory.filter(
      { month_key: previous },
      { limit: 1 }
    );
    if (!(archived.items || []).length) {
      const latest = await base44.entities.DerbySeason.list({ sort: "-season_number", limit: 1 });
      const seasonNumber = (Number((latest.items || [])[0]?.season_number) || 0) + 1;
      const done = await reconcileMonth({
        monthKey: previous,
        seasonNumber,
        finalDay: monthBounds(previous).last,
      });
      if (done) {
        const stamp = new Date().toISOString();
        await base44.entities.DerbySeason.create({
          season_number: seasonNumber,
          month_key: previous,
          final_day: monthBounds(previous).last,
          status: "closed",
          started_at: stamp,
          reconciled_at: stamp,
          reconciled_by: user?.id || "",
          closed_at: stamp,
        });
      }
    }
  } catch {
    /* best effort — the next visit tries again */
  }

  return loadOrCreateMonth();
}

/* ── Claims ────────────────────────────────────────────────────────────── */

export async function loadMyClaims(userId) {
  if (!userId) return [];
  const page = await base44.entities.DerbyMonthClaim.filter(
    { user_id: userId },
    { sort: "-month_key", limit: 24 }
  );
  return page.items || [];
}

async function loadMonthClaim(userId, monthKey) {
  if (!userId || !monthKey) return null;
  const page = await base44.entities.DerbyMonthClaim.filter(
    { user_id: userId, month_key: monthKey },
    { limit: 1 }
  );
  return (page.items || [])[0] || null;
}

/** Why a claim row can no longer be actioned, or "" when it is still open. */
export function claimBlockedReason(claim) {
  if (!claim) return "";
  if (claim.wallet_credited) return "This month's Diamond was already credited.";
  if (claim.claim_started) {
    return "Your claim is paused for admin review. Nothing is lost — an admin will confirm it.";
  }
  return "";
}

/**
 * Claims one Diamond for a finished month.
 *
 * The token is written and re-read before the wallet moves, so two devices
 * pressing at once cannot both be paid. An ambiguous wallet write is never
 * retried: the row keeps claim_started without wallet_credited, which blocks
 * every later attempt until an admin verifies the balance.
 */
export async function claimMonthDiamond({ user, monthKey, points }) {
  if (!user?.id) throw new Error("Sign in to claim your Diamond.");
  if (!monthKey) throw new Error("That month could not be identified.");

  const existing = await loadMonthClaim(user.id, monthKey);
  const blocked = claimBlockedReason(existing);
  if (blocked) throw new Error(blocked);

  const token =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const stamp = new Date().toISOString();
  const patch = {
    claim_token: token,
    claim_started: true,
    claim_started_at: stamp,
    wallet_credited: false,
    review_required: false,
    points: Number(points) || 0,
  };

  const row = existing
    ? await base44.entities.DerbyMonthClaim.update(existing.id, patch)
    : await base44.entities.DerbyMonthClaim.create({
        user_id: user.id,
        user_name: user.full_name || user.email?.split("@")[0] || "Player",
        month_key: monthKey,
        ...patch,
      });

  const confirmed = await base44.entities.DerbyMonthClaim.get(row.id);
  if (confirmed?.claim_token !== token) {
    throw new Error("That claim was started on another device. Refresh before trying again.");
  }

  try {
    const me = await base44.auth.me();
    await base44.auth.updateMe({ diamonds: (Number(me?.diamonds) || 0) + 1 });
  } catch {
    await base44.entities.DerbyMonthClaim.update(row.id, {
      review_required: true,
      review_note: "Diamond credit did not confirm — an admin must check the balance.",
    }).catch(() => {});
    throw new Error("The Diamond could not be confirmed. It is paused for admin review — please don't retry.");
  }

  try {
    await base44.entities.DerbyMonthClaim.update(row.id, {
      wallet_credited: true,
      credited_at: new Date().toISOString(),
    });
  } catch {
    // The credit landed but could not be recorded. claim_started without
    // wallet_credited keeps the claim frozen until an admin verifies it.
    throw new Error("The Diamond was credited but the record did not save. It is paused for admin review.");
  }

  return true;
}

/**
 * Administrator resolution. `action` is one of:
 *   mark_credited   — the admin verified the Diamond did reach the balance
 *   authorize_retry — the admin verified it did NOT, and the player may try again
 */
export async function adminResolveClaim({ adminUser, claim, action }) {
  const stamp = new Date().toISOString();
  const by = adminUser?.full_name || "admin";

  if (action === "mark_credited") {
    return base44.entities.DerbyMonthClaim.update(claim.id, {
      wallet_credited: true,
      credited_at: stamp,
      review_required: false,
      review_note: `Confirmed credited by ${by}`,
      resolved_by: by,
    });
  }

  return base44.entities.DerbyMonthClaim.update(claim.id, {
    claim_started: false,
    claim_token: "",
    review_required: false,
    review_note: `Retry authorised by ${by} after verifying the Diamond was not credited`,
    resolved_by: by,
  });
}