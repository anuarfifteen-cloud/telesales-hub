// Pure helpers for the Workspace Daily Sales Report: choices, labels,
// validation, the day's plan tally and the WhatsApp report text.

export const CHANNELS = [
  { key: "inbound", label: "Inbound" },
  { key: "outbound", label: "Outbound" },
  { key: "online", label: "Online Order" },
];

export const CHANNEL_LABELS = {
  inbound: "Inbound",
  outbound: "Outbound",
  online: "Online Order",
};

export const SALES_AGENTS = [
  "Halimatul",
  "Afiqah",
  "Nurul",
  "Kash",
  "Aziemah",
  "Aiman",
  "Adibah",
  "Husnina",
  "Anwar",
  "Kamaliah",
  "Anil",
  "Salwa",
  "Sasha",
  "Atiqah",
];

/** The dropdown entry that reveals a free-text plan name. */
export const OTHER_OPTION = "Other (Type manually)";

export const PRODUCTS = [
  { key: "easi", label: "Easi" },
  { key: "mobi", label: "Mobi" },
  { key: "infinity", label: "Infinity" },
  { key: "freedom", label: "Freedom" },
  { key: "other", label: OTHER_OPTION },
];

export const PLAN_OPTIONS = {
  mobi: ["Mobi 18", "Mobi 30", "Mobi 50", "Mobi 80", "Mobi Duo", OTHER_OPTION],
  infinity: [
    "Infinity 38",
    "Infinity 58",
    "Infinity 78",
    "Infinity 98",
    "Infinity 148 Unlimited",
    "Infinity 148 Banar2",
    "Infinity 188 Banar2",
    OTHER_OPTION,
  ],
  freedom: ["Freedom 28", "Freedom 48", "Freedom 68", "Freedom 88", OTHER_OPTION],
};

export const MOBI_TYPES = [
  { key: "new", label: "New" },
  { key: "easi", label: "Easi to Mobi (E-M)" },
];

/** The plan a product starts on, so a fresh form is always submittable. */
export function defaultPlanDetail(product) {
  return PLAN_OPTIONS[product]?.[0] || "";
}

/** Picks the team name that appears in the member's own name or email. */
export function matchAgent(user) {
  const haystack = `${user?.full_name || ""} ${user?.email || ""}`.toLowerCase();
  if (!haystack.trim()) return "";
  const longestFirst = [...SALES_AGENTS].sort((a, b) => b.length - a.length);
  return longestFirst.find((name) => haystack.includes(name.toLowerCase())) || "";
}

/** Builds the final plan label exactly as the WhatsApp report writes it. */
export function planLabel({ product, planDetail, customPlan, mobiType }) {
  const typed = String(customPlan || "").trim();

  if (product === "easi") return "Easi";
  if (product === "other") return typed;

  const base = planDetail === OTHER_OPTION ? typed : planDetail || "";
  if (!base) return "";
  return product === "mobi" && mobiType === "easi" ? `E-${base}` : base;
}

/** A Duo plan holds up to two numbers and is never written with a 2x prefix. */
export function isDuoPlan(label) {
  return /duo/i.test(String(label || ""));
}

/** A real calendar date key (YYYY-MM-DD), checked before it is ever queried. */
export function isValidDateKey(value) {
  const text = String(value || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** The From–To guardrail: an inverted or unreadable range is refused inline. */
export function validateRange(fromDate, toDate) {
  if (!isValidDateKey(fromDate) || !isValidDateKey(toDate)) {
    return "Choose a valid From and To date.";
  }
  if (fromDate > toDate) {
    return "From date cannot be after the To date.";
  }
  return "";
}

/** The agent channel scope: an Online Order is never counted as an agent sale. */
export const AGENT_CHANNEL_OPTIONS = [
  { key: "all", label: "All Agent Channels (Inbound & Outbound)", short: "In + Out" },
  { key: "inbound", label: "Inbound Only", short: "Inbound" },
  { key: "outbound", label: "Outbound Only", short: "Outbound" },
];

/** The selected day or range as the report's DD.MM.YYYY text. */
export function scopeLabel({ mode, singleDate, fromDate, toDate }) {
  if (mode === "range") {
    return `${formatReportDate(fromDate)} – ${formatReportDate(toDate)}`;
  }
  return formatReportDate(singleDate);
}

/** Narrows the loaded entries to the chosen agent and that agent's channel. */
export function filterEntries(entries, agent, agentChannel) {
  if (agent === "all") return entries;
  return entries.filter(
    (entry) =>
      entry.agent === agent &&
      entry.channel !== "online" &&
      (agentChannel === "all" || entry.channel === agentChannel)
  );
}

/** YYYY-MM-DD → DD.MM.YYYY, the report's date form. */
export function formatReportDate(dateKey) {
  const parts = String(dateKey || "").split("-");
  if (parts.length !== 3) return String(dateKey || "");
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

/** One sale per number; a numberless entry counts once; a Duo counts its numbers. */
export function buildTally(entries) {
  const counts = new Map();
  entries.forEach((entry) => {
    const numbers = (entry.msisdns || []).filter(Boolean).length;
    const count = isDuoPlan(entry.plan_label)
      ? Math.max(1, numbers)
      : numbers || 1;
    counts.set(entry.plan_label, (counts.get(entry.plan_label) || 0) + count);
  });
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/** Two numbers read "a & b", three or more read "a, b, c". */
function joinNumbers(numbers) {
  if (numbers.length === 0) return "";
  if (numbers.length === 1) return numbers[0];
  if (numbers.length === 2) return `${numbers[0]} & ${numbers[1]}`;
  return numbers.join(", ");
}

function formatGroup({ agent, plan, bundles }) {
  const numbers = bundles.flatMap((bundle) =>
    (bundle.msisdns || []).map((number) => String(number).trim()).filter(Boolean)
  );
  // A Duo bundle is one item however many numbers it carries; every other plan
  // counts one item per number, and a numberless sale counts as one.
  const count = isDuoPlan(plan) ? bundles.length : numbers.length || bundles.length;
  const prefix = count > 1 ? `${count}x ` : "";
  const list = joinNumbers(numbers);
  return `- ${agent} - ${prefix}${plan}${list ? ` (${list})` : ""}`;
}

/** Groups today's sales by agent + final plan inside one channel, in the
 *  order each agent's plan was first reported that day. */
function channelRows(entries) {
  const ordered = [...entries].sort(
    (a, b) => new Date(a.created_date || 0) - new Date(b.created_date || 0)
  );
  const groups = new Map();
  ordered.forEach((entry) => {
    const key = `${entry.agent}||${entry.plan_label}`;
    if (!groups.has(key)) {
      groups.set(key, { agent: entry.agent, plan: entry.plan_label, bundles: [] });
    }
    groups.get(key).bundles.push(entry);
  });
  return [...groups.values()].map(formatGroup);
}

/** The copyable WhatsApp report for today's sales. */
export function buildWhatsAppReport(entries, dateKey) {
  const date = formatReportDate(dateKey);
  const lines = [`*TS SALES ${date}*`];

  CHANNELS.forEach((channel) => {
    lines.push("");
    lines.push(
      channel.key === "online" ? `*Online order ${date}*` : channel.label
    );
    const rows = channelRows(entries.filter((e) => e.channel === channel.key));
    if (rows.length === 0) lines.push("-");
    else lines.push(...rows);
  });

  return lines.join("\n");
}

/**
 * Finds the first clash between the numbers being submitted and today's other
 * entries, or a repeat inside the same submission. The entry being edited is
 * skipped so its own numbers never block it.
 */
export function findDuplicateMsisdn(entries, numbers, excludeId) {
  const owner = new Map();
  entries.forEach((entry) => {
    if (excludeId && entry.id === excludeId) return;
    (entry.msisdns || []).forEach((number) => {
      const key = String(number).trim();
      if (key) owner.set(key, entry.agent);
    });
  });

  const seen = new Set();
  for (const number of numbers) {
    if (seen.has(number)) return { msisdn: number, sameForm: true };
    seen.add(number);
    if (owner.has(number)) return { msisdn: number, agent: owner.get(number) };
  }
  return null;
}