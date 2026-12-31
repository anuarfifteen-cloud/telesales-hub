/**
 * The team in the hub's own 1–14 order. Every agent dropdown reads this list,
 * so CRM Notes, the Roster assignment selects and the Sales Report all show the
 * same sequence. `aliases` are the nicknames older records were saved with, so
 * a rename never loses an agent's roster status.
 */
export const TEAM_AGENTS = [
  { number: 1, name: "Sasha", fullName: "Siti Nurusuhaddah Binti Haji Selamat", aliases: ["sasha", "nurusuhaddah", "suhaddah"] },
  { number: 2, name: "Kash", fullName: "Mohammad Kashiran Bin Abdullah", aliases: ["kash", "kashiran"] },
  { number: 3, name: "Adibah", fullName: "Nor Adibah Binti Haji Asli", aliases: ["adibah"] },
  { number: 4, name: "Anil", fullName: "Anil Hakim Bin Nurul Arshil Azim", aliases: ["anil"] },
  { number: 5, name: "Kamaliah", fullName: "Nurul Kamaliah Binti Haji Salim", aliases: ["kamaliah"] },
  { number: 6, name: "Aiman", fullName: "Muhd Nur Aiman Najib Bin Jalani", aliases: ["aiman"] },
  { number: 7, name: "Atul", fullName: "Nur Halimatul Binti Haji Assim", aliases: ["atul", "halimatul"] },
  { number: 8, name: "Anwar", fullName: "Mohammad Anwaruddin Bin Embran", aliases: ["anwar", "anwaruddin"] },
  { number: 9, name: "Nurul", fullName: "Nurul' Diana Binti Ya'akub", aliases: ["nurul", "diana"] },
  { number: 10, name: "Nina", fullName: "Nurul Husnina Nadia Binti Johari", aliases: ["nina", "husnina"] },
  { number: 11, name: "Salwa", fullName: "Salwa Binti Lamat", aliases: ["salwa"] },
  { number: 12, name: "Fiqah", fullName: "Siti Nurafiqah Bin Haji Hashim", aliases: ["fiqah", "afiqah", "nurafiqah"] },
  { number: 13, name: "Aziemah", fullName: "Nurul Aziemah@Azimah Binti Asmin", aliases: ["aziemah", "azimah"] },
  { number: 14, name: "Atiqah", fullName: "Nur Atiqah Binti Jeferidin", aliases: ["atiqah"] },
];

/** The nicknames, in order, for the Sales Report dropdowns. */
export const TEAM_AGENT_NAMES = TEAM_AGENTS.map((agent) => agent.name);

/** The legal names, in order, for the CRM Notes agent dropdown. */
export const TEAM_AGENT_FULL_NAMES = TEAM_AGENTS.map((agent) => agent.fullName);

const normalise = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** The team member a signed-in user belongs to, matched on their own name. */
export function findTeamAgent(identity) {
  const name = normalise(identity?.full_name || identity?.fullName || "");
  if (!name) return null;

  const exact = TEAM_AGENTS.find((agent) => normalise(agent.fullName) === name);
  if (exact) return exact;

  const contained = TEAM_AGENTS.find((agent) => name.includes(normalise(agent.fullName)));
  if (contained) return contained;

  // Nicknames last, so "Nurul Husnina ..." never lands on Nurul.
  return (
    TEAM_AGENTS.find((agent) =>
      agent.aliases.some((alias) => new RegExp(`\\b${alias}\\b`).test(name))
    ) || null
  );
}

/** The team member a saved roster name belongs to (new nickname or old one). */
export function agentForRosterName(value) {
  const key = normalise(value);
  if (!key) return null;
  return (
    TEAM_AGENTS.find(
      (agent) => normalise(agent.name) === key || agent.aliases.includes(key)
    ) || null
  );
}