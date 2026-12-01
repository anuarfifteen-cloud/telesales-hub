import { base44 } from "@/api/base44Client";
import { bruneiToday } from "@/lib/bruneiDay";
import { placeOf } from "@/lib/derbyFinish";
import { logChipMovement } from "@/lib/chipLog";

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

  const sorted = [...byUser.values()].sort(
    (a, b) => b.points - a.points || a.user_name.localeCompare(b.user_name)
  );

  // Standard competition ranking: equal points share a rank and the next score
  // takes the next position after the whole tie group (1, 1, 3).
  let lastPoints = null;
  let lastRank = 0;
  return sorted.map((row, i) => {
    const rank = row.points === lastPoints ? lastRank : i + 1;
    lastPoints = row.points;
    lastRank = rank;
    return { ...row, rank };
  });
}

/** Everyone on the highest positive score — all of them share the title. */
export function championsOf(standings = []) {
  const top = Number(standings?.[0]?.points) || 0;
  if (top <= 0) return [];
  return standings.filter((row) => row.points === top);
}

/* ── Top 3 rewards ─────────────────────────────────────────────────────── */

/** What each paid rank earns. Rank 1 pays Diamonds, 2 and 3 pay Chips. */
export const TOP_REWARDS = {
  1: { reward_type: "diamond", reward_amount: 3 },
  2: { reward_type: "chips", reward_amount: 500 },
  3: { reward_type: "chips", reward_amount: 100 },
};

/**
 * The payable awards for a month, derived from points alone.
 *
 * Ranks are recomputed with standard competition ranking rather than read from
 * a stored rank, so an archive written under the older rule still resolves to
 * the same Top 3. Everyone tied on a paid rank gets that rank's reward, and a
 * player on 0 points is never paid.
 */
export function topAwardsOf(rows = []) {
  const sorted = [...(rows || [])].sort(
    (a, b) =>
      (Number(b?.points) || 0) - (Number(a?.points) || 0) ||
      String(a?.user_name || "").localeCompare(String(b?.user_name || ""))
  );

  const awards = [];
  let lastPoints = null;
  let lastRank = 0;

  sorted.forEach((row, i) => {
    const points = Number(row?.points) || 0;
    const rank = points === lastPoints ? lastRank : i + 1;
    lastPoints = points;
    lastRank = rank;

    if (points <= 0 || !row?.user_id) return;
    const reward = TOP_REWARDS[rank];
    if (!reward) return;

    awards.push({
      rank,
      user_id: row.user_id,
      user_name: row.user_name || "Player",
      points,
      reward_type: reward.reward_type,
      reward_amount: reward.reward_amount,
    });
  });

  return awards;
}

/** A month's awards, falling back to its frozen standings for older archives. */
export function awardsOfArchive(archive) {
  if (!archive) return [];
  if (Array.isArray(archive.awards) && archive.awards.length) return archive.awards;
  return topAwardsOf(archive.standings || []);
}

/** "3 Diamonds" / "500 Chips" — also reads legacy claim rows with no reward stored. */
export function rewardLabel(award) {
  if (!award) return "";
  const type = award.reward_type === "chips" ? "chips" : "diamond";
  const amount = Number(award.reward_amount) || (type === "diamond" ? 1 : 0);
  const noun = type === "chips" ? "Chip" : "Diamond";
  return `${amount} ${noun}${amount === 1 ? "" : "s"}`;
}

/** Live standings for a month, straight from the stored records. */
export async function loadMonthStandings(monthKey) {
  if (!monthKey) return [];
  const [bets, races] = await Promise.all([readAllMonthBets(monthKey), readAllMonthRaces(monthKey)]);
  return buildStandings(bets, races);
}

/**
 * Every archived month, newest first.
 *
 * Read in full rather than as a fixed recent window, so a reward left unclaimed
 * for longer than the history the drawer shows is still found.
 */
export async function loadAllArchives() {
  const rows = [];
  let cursor = null;
  for (let guard = 0; guard < 20; guard += 1) {
    const page = await base44.entities.DerbySeasonHistory.list({
      sort: "-month_key",
      limit: 100,
      ...(cursor ? { cursor } : {}),
    });
    rows.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return rows;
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
      awards: topAwardsOf(standings),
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
    { sort: "-month_key", limit: 100 }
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
  if (claim.wallet_credited) return "This month's reward was already credited.";
  if (claim.claim_started) {
    return "Your claim is paused for admin review. Nothing is lost — an admin will confirm it.";
  }
  return "";
}

/**
 * Claims one month's Top 3 reward — Diamonds for 1st, Chips for 2nd or 3rd.
 *
 * The token is written and re-read before the wallet moves, so two devices
 * pressing at once cannot both be paid. An ambiguous wallet write is never
 * retried: the row keeps claim_started without wallet_credited, which blocks
 * every later attempt until an admin verifies the balance.
 */
export async function claimMonthReward({ user, monthKey, award }) {
  if (!user?.id) throw new Error("Sign in to claim your reward.");
  if (!monthKey || !award?.user_id) throw new Error("That reward could not be identified.");

  const amount = Number(award.reward_amount) || 0;
  const type = award.reward_type === "chips" ? "chips" : "diamond";
  if (amount <= 0) throw new Error("That reward is not payable.");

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
    points: Number(award.points) || 0,
    rank: Number(award.rank) || 0,
    reward_type: type,
    reward_amount: amount,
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

  const what = rewardLabel({ reward_type: type, reward_amount: amount });

  try {
    const me = await base44.auth.me();
    if (type === "chips") {
      const balanceAfter = (Number(me?.casinoChips) || 0) + amount;
      await base44.auth.updateMe({ casinoChips: balanceAfter });
      logChipMovement({
        user,
        mode: "wallet",
        action_type: "win",
        amount,
        balance_after: balanceAfter,
        chips_won: amount,
        detail: `Daily Derby ${monthKey} monthly reward (rank ${Number(award.rank) || 0}) ${what}`,
      });
    } else {
      await base44.auth.updateMe({ diamonds: (Number(me?.diamonds) || 0) + amount });
    }
  } catch {
    await base44.entities.DerbyMonthClaim.update(row.id, {
      review_required: true,
      review_note: `${what} credit did not confirm — an admin must check the balance.`,
    }).catch(() => {});
    throw new Error(`The ${what} could not be confirmed. It is paused for admin review — please don't retry.`);
  }

  try {
    await base44.entities.DerbyMonthClaim.update(row.id, {
      wallet_credited: true,
      credited_at: new Date().toISOString(),
    });
  } catch {
    // The credit landed but could not be recorded. claim_started without
    // wallet_credited keeps the claim frozen until an admin verifies it.
    throw new Error(`The ${what} was credited but the record did not save. It is paused for admin review.`);
  }

  return true;
}

/**
 * Administrator resolution. `action` is one of:
 *   mark_credited   — the admin verified the reward did reach the balance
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
    review_note: `Retry authorised by ${by} after verifying the reward was not credited`,
    resolved_by: by,
  });
}