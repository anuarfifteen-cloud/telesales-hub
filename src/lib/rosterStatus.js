// Shared helpers for a roster status entry: the Offday / PL marker the Daily
// Attendance list reads. Status entries live in the RosterDatabase rows, so the
// Shifts board and the attendance list never disagree.

const PAID_LEAVE = /\bPL\b|paid leave/i;

/** True when a task text marks the member as on paid leave. */
export function isPaidLeave(task) {
  return PAID_LEAVE.test(String(task || ""));
}

/** YYYY-MM-DD shifted by whole days, using plain calendar arithmetic. */
export function shiftDateKey(dateKey, days) {
  const [y, m, d] = String(dateKey || "").split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}