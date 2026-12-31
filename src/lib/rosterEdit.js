import { base44 } from "@/api/base44Client";
import { ADMIN_PIN, isAdminUnlocked } from "./adminPin";

/**
 * Every roster write goes through the rosterEdit function, which re-checks the
 * yesterday / today / tomorrow window (Asia/Brunei) before touching a record and
 * reports its refusal in the message we surface to the member.
 */
async function run(payload) {
  try {
    // An unlocked admin dashboard sends its PIN, which lets the server accept a
    // date outside the yesterday / today / tomorrow window.
    const res = await base44.functions.invoke("rosterEdit", {
      ...payload,
      ...(isAdminUnlocked() ? { admin_pin: ADMIN_PIN } : {}),
    });
    return res?.data ?? {};
  } catch (e) {
    throw new Error(e?.response?.data?.error || "That change could not be saved.");
  }
}

/** Adds a member to a shift; the server appends it to the end of that card. */
export function createRosterEntry(entry) {
  return run({ action: "create", ...entry });
}

/** Edits the name, task, caption or avatar letters of one assignment. */
export function updateRosterEntry(id, patch) {
  return run({ action: "update", id, ...patch });
}

export function deleteRosterEntry(id) {
  return run({ action: "delete", id });
}

/** Saves a drag-and-drop reorder for the whole day, in the order given. */
export function reorderRosterEntries(date, ids) {
  return run({ action: "reorder", date, ids });
}