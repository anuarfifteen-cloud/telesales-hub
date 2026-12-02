/**
 * Finishing order and finish times for the Daily Derby.
 *
 * The order is untouched: the saved winner covers the full distance and every
 * other runner falls short by its own fixed pace, so the places are decided by
 * exactly that pace — the same order the field is drawn in.
 *
 * The clock times on top of that order are drawn once per race from its date,
 * so every race has its own overall pace and its own margins, while a replay of
 * the same race always shows the same times.
 */
function seed(id = "") {
  let h = 7;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997;
  return h;
}

function paceFor(id) {
  return 0.9 + (seed(id) % 7) / 100;
}

export const phaseFor = (id) => (seed(id) % 628) / 100;

/** Every runner's id, from the winner down to the last horse home. */
export function finishOrder(horses = [], winnerId) {
  return (horses || [])
    .map((h) => ({
      id: h.id,
      number: Number(h.number) || 0,
      progress: h.id === winnerId ? 1 : Math.min(0.97, paceFor(h.id)),
    }))
    .sort((a, b) => b.progress - a.progress || a.number - b.number)
    .map((row) => row.id);
}

/** 1-based finishing place of one horse, or 0 when it is not in the field. */
export function placeOf(horses, winnerId, horseId) {
  if (!horseId) return 0;
  const idx = finishOrder(horses, winnerId).indexOf(horseId);
  return idx < 0 ? 0 : idx + 1;
}

/* ── Race clock ─────────────────────────────────────────────────────────── */

function seedFromText(text = "") {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(text) {
  let a = seedFromText(text);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The race clock, in place order: index 0 is the winner, index 5 the last home.
 * Each race gets its own winning time and its own margins, always strictly
 * increasing, so no two meets read the same.
 */
export function seededRaceTimes(raceDate, fieldSize = 6) {
  const rand = seededRandom(`${raceDate || "race"}:times`);
  const size = Math.max(2, Number(fieldSize) || 6);
  const times = [];

  // The winner's own time drifts from meet to meet (70.50s – 78.50s).
  let seconds = 70.5 + rand() * 8;
  times.push(Number(seconds.toFixed(2)));

  for (let place = 2; place <= size; place += 1) {
    // Margins widen towards the back of the field, and never repeat.
    seconds += 0.12 + rand() * (0.35 + place * 0.28);
    const rounded = Number(seconds.toFixed(2));
    const previous = times[times.length - 1];
    times.push(rounded > previous ? rounded : Number((previous + 0.01).toFixed(2)));
  }

  return times;
}

/**
 * Seconds for every runner in the field, keyed by horse id.
 *
 * The times saved on the race record win, so a replay never re-rolls the clock.
 * A race saved before times existed falls back to the same date-drawn times.
 */
export function timesForRace(horses = [], winnerId, raceDate, savedTimes) {
  const order = finishOrder(horses, winnerId);
  const drawn = seededRaceTimes(raceDate, Math.max(order.length, 2));
  const times = {};

  order.forEach((id, i) => {
    const saved = Number(savedTimes?.[id]);
    times[id] = Number.isFinite(saved) && saved > 0 ? saved : drawn[i] ?? drawn[drawn.length - 1];
  });

  return times;
}

/** How far behind the winner the last horse is drawn, as a share of the track. */
const FIELD_SPREAD = 0.075;

/**
 * Each runner's drawn pace, derived from its own clock time: the winner runs the
 * full distance, and the further behind its time, the shorter it finishes. The
 * order on the track therefore always matches the official result.
 */
export function pacesFor(horses = [], winnerId, times = {}) {
  const order = finishOrder(horses, winnerId);
  if (!order.length) return {};

  const leaderId = order[0];
  const winnerTime = Number(times[leaderId]) || 0;
  const lastTime = Number(times[order[order.length - 1]]) || winnerTime;
  const span = Math.max(0.01, lastTime - winnerTime);

  const paces = {};
  order.forEach((id) => {
    if (id === leaderId) {
      paces[id] = 1;
      return;
    }
    const behind = Math.max(0, (Number(times[id]) || winnerTime) - winnerTime) / span;
    paces[id] = Math.min(0.995, 1 - FIELD_SPREAD * behind);
  });

  return paces;
}

/** Official time as m:ss.hh (or ss.hh under a minute), to the hundredth. */
export function formatRaceTime(seconds) {
  const total = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(total / 60);
  const secs = total - mins * 60;
  const secStr = secs.toFixed(2).padStart(5, "0");
  return mins > 0 ? `${mins}:${secStr}` : `${secStr}s`;
}

/** 1st through 6th with finish times — shared by the results overlay and the bet card. */
export function raceResults(horses = [], winnerId, options = {}) {
  const list = horses || [];
  const times = timesForRace(list, winnerId, options.raceDate, options.times);

  return finishOrder(list, winnerId).map((id, i) => {
    const horse = list.find((h) => h.id === id) || { id, name: "Unknown", number: 0 };
    const seconds = Number(times[id]) || 0;
    return { ...horse, place: i + 1, seconds, time: formatRaceTime(seconds) };
  });
}

export function ordinal(n) {
  const num = Number(n) || 0;
  const rem10 = num % 10;
  const rem100 = num % 100;
  if (rem10 === 1 && rem100 !== 11) return `${num}st`;
  if (rem10 === 2 && rem100 !== 12) return `${num}nd`;
  if (rem10 === 3 && rem100 !== 13) return `${num}rd`;
  return `${num}th`;
}