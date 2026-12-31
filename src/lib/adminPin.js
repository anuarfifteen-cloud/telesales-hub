/**
 * The admin dashboard PIN. Unlocking the dashboard also lifts the roster date
 * window, so an admin can schedule any day. The PIN travels with each roster
 * write so the server can allow the out-of-window date instead of refusing it.
 */
export const ADMIN_PIN = "030225";

let unlocked = false;

export function setAdminUnlocked(value) {
  unlocked = !!value;
}

export function isAdminUnlocked() {
  return unlocked;
}