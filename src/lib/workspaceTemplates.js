// Pure frontend text builders for the Workspace tab: no records, no integrations.

import { TEAM_AGENT_FULL_NAMES } from "@/lib/teamAgents";

// The team in the hub's own 1–14 order (Sasha, Kash, Adibah, … Atiqah).
export const CRM_AGENTS = TEAM_AGENT_FULL_NAMES;

/** Where the closed order came from — always the note's first line. */
export const SALES_CHANNELS = [
  "ORDER FROM INBOUND 16888",
  "ORDER FROM OUTBOUND 16888",
  "ORDER FROM ONLINE 8616888",
  "ORDER FROM POP UP",
];

/** The pop-up channel: its XXXX is filled with the chosen pop-up location. */
export const POP_UP_CHANNEL = SALES_CHANNELS[3];

/** Pop-up locations offered for that channel; OTHER reveals a free-text place. */
export const POP_UP_LOCATIONS = [
  "DST CARNIVAL",
  "CONSUMER FAIR ICC",
  "IMMIGRATION",
  "YAYASAN",
  "OTHER",
];

/** How the order was registered — Port In swaps the note's second line. */
export const REGISTRATION_TYPES = [
  { key: "new", label: "New Registration" },
  { key: "port_in", label: "Port In" },
];

/** Source telcos a Port In order can come from. */
export const PORT_IN_TELCOS = ["IMAGINE", "PROGRESIF"];

/** Freedom registration choices, written into the note exactly as shown. */
export const FREEDOM_PLAN_TYPES = [
  "$18 NON-CONTRACT (10GB)",
  "$28 NON-CONTRACT (18GB)",
  "$48 NON-CONTRACT (32GB)",
  "$68 NON-CONTRACT (50GB)",
  "$88 NON-CONTRACT (70GB)",
  "$18 MORE DATA (12GB) 24M CONTRACT",
  "$28 MORE DATA (20GB) 24M CONTRACT",
  "$48 MORE DATA (35GB) 24M CONTRACT",
  "$68 MORE DATA (55GB) 24M CONTRACT",
  "$88 MORE DATA (75GB) 24M CONTRACT",
  "$28 DEVICE TPLINK (18GB) 24M CONTRACT",
  "$48 DEVICE TPLINK (32GB) 24M CONTRACT",
  "$68 DEVICE TPLINK (50GB) 24M CONTRACT",
  "$88 DEVICE TPLINK (70GB) 24M CONTRACT",
];

/** Mobi registration choices, written into the note exactly as shown. */
export const MOBI_PLAN_TYPES = [
  "$18 NON-CONTRACT (6GB)",
  "$30 NON-CONTRACT (15GB)",
  "$50 NON-CONTRACT (30GB)",
  "$80 NON-CONTRACT (65GB)",
  "$18 MORE DATA (8GB) 24M CONTRACT",
  "$30 MORE DATA (18GB) 24M CONTRACT",
  "$50 MORE DATA (35GB) 24M CONTRACT",
  "$80 MORE DATA (70GB) 24M CONTRACT",
];

/** Mobi Biz registration type, offered only while the plan is Mobi. */
export const MOBI_BIZ_REGISTRATION_TYPE = { key: "mobi_biz", label: "CEP PLAN" };

/** Mobi Duo registration type, offered only while the plan is Mobi. */
export const MOBI_DUO_REGISTRATION_TYPE = { key: "mobi_duo", label: "Mobi Duo" };

/** The two note variants a Mobi Duo registration can produce. */
export const MOBI_DUO_MODES = [
  { key: "new", label: "New Registration" },
  { key: "existing", label: "Existing Mobi Plan" },
];

/** CEP locations a CEP plan order can be registered under. */
export const CEP_LOCATIONS = ["BRITISH GARRISSON", "OTHERS"];

/** The six Mobi Biz plans, written into the note exactly as shown. */
export const MOBI_BIZ_PLANS = [
  "MOBI BIZ 18 MORE DATA 8GB (12 MONTHS CONTRACT)",
  "MOBI BIZ 30 MORE DATA 20GB (12 MONTHS CONTRACT)",
  "MOBI BIZ 50 MORE DATA 40GB (12 MONTHS CONTRACT)",
  "MOBI BIZ 18 PAYLESS ($15) 6GB (12 MONTHS CONTRACT)",
  "MOBI BIZ 30 PAYLESS ($25) 6GB (12 MONTHS CONTRACT)",
  "MOBI BIZ 50 PAYLESS ($45) 6GB (12 MONTHS CONTRACT)",
];

/** Infinity WiFi CEP options, offered beside the Mobi Biz plans. */
export const INFINITY_WIFI_CEP_PLANS = [
  "INFINITY 38 (600GB) 24M CONTRACT",
  "INFINITY 58 (1000GB) 24M CONTRACT",
  "INFINITY 98 (2000GB) 24M CONTRACT",
];

/** Everything the CEP PLAN selector offers. */
export const CEP_PLAN_OPTIONS = [...MOBI_BIZ_PLANS, ...INFINITY_WIFI_CEP_PLANS];

/**
 * Reads the tier and the GB figure straight from the selected option, so every
 * PAYLESS entry carries its own data amount (6GB / 15GB / 30GB) instead of the
 * matching MORE DATA amount. "MOBI BIZ PLAN" is an optional prefix in the label.
 */
export function mobiBizPlanParts(plan) {
  const text = String(plan || "").trim();
  const tierMatch = text.match(/MOBI BIZ\s+(?:PLAN\s+)?(\d+)/i);
  const tier = tierMatch?.[1] || "";
  const data = text.match(/(\d+)\s*GB/i)?.[1] || "";
  return { tier, data: data ? `${data}GB` : "" };
}

/**
 * Builds the CEP note: the place, the formatted plan line, then the agent and
 * the DD.MM.YYYY date. An Infinity WiFi option becomes its own BIZ plan line.
 */
export function buildMobiBizNote({ cepLocation, cepPlace, mobiBizPlan, agent, date }) {
  const typed = String(cepPlace || "").trim();
  const place = cepLocation === CEP_LOCATIONS[1] ? typed || "[CEP Place]" : cepLocation;
  const plan = String(mobiBizPlan || MOBI_BIZ_PLANS[0]).trim();

  let planLine;
  if (/^INFINITY/i.test(plan)) {
    const tier = plan.match(/INFINITY\s+(\d+)/i)?.[1] || "";
    const quota = plan.match(/\((\d+)\s*GB\)/i)?.[1] || "";
    planLine = `INFINITY BIZ PLAN ${tier} (${quota}GB) PLAN (24 MONTHS CONTRACT)`;
  } else {
    const { tier, data } = mobiBizPlanParts(plan);
    // A PAYLESS plan keeps its full label (tier, PAYLESS price and GB); a MORE DATA
    // plan keeps the existing tier + GB note form.
    planLine = /PAYLESS/i.test(plan)
      ? plan
      : `MOBI BIZ PLAN ${tier} ${data} (12 MONTHS CONTRACT)`;
  }

  return [
    `CEP PLAN UNDER ${place}`,
    "",
    planLine,
    "",
    // The note body is written in caps, so the agent name is uppercased to match.
    `ATTENDED BY TELESALES AGENT: ${agent ? String(agent).toUpperCase() : "[Agent]"}`,
    `DATE: ${formatNoteDate(date)}`,
  ].join("\n");
}

const MOBI_DUO_LINES = [
  "*CONTRACT PERIOD OF 24 MTHS (REMAIN ACTIVE)",
  "*DATA ACCESS WILL BE CHARGED ONCE EXCEED THE ENTITLEMENT.",
  "*DATA BUNDLES WILL RESET WITH FULL QUOTA BY NEXT BILLING CYCLE.",
  "*USSD *400# TO VIEW BILL & BUNDLES.",
  "*USSD *433# OR MYDST APPS TO PURCHASE ADD ON.",
  "*BUNDLE AND RENTAL WILL BE PRO-RATED ONCE ACTIVATED.",
];

/** Builds the copyable Mobi Duo note for the chosen variant. */
export function buildMobiDuoNote({
  mode,
  applyWith,
  newMsisdn,
  mobiSubId,
  mobiPlanTier,
  agent,
  date,
}) {
  const heading =
    mode === "existing"
      ? "EXISTING MOBI TO MOBI DUO CONTRACT PLAN"
      : "NEW REGISTRATION MOBI WITH DUO CONTRACT PLAN";

  return [
    heading,
    "",
    `APPLY MOBI DUO PLAN WITH : ${fill(applyWith, "[Apply With]")}`,
    `NEW MOBI MSISDN: ${fill(newMsisdn, "[New Mobi MSISDN]")}`,
    `MOBI SUB ID : ${fill(mobiSubId, "[Mobi Sub ID]")}`,
    `PLAN : MOBI ${fill(mobiPlanTier, "[Plan Tier]")}`,
    "",
    agreementBlock(agent, formatNoteDate(date)),
    "",
    "ALREADY INFORMED & SUB ACKNOWLEDGED:",
    ...MOBI_DUO_LINES,
  ].join("\n");
}

/** Resolves the note's first line, filling XXXX with the chosen pop-up location. */
function resolveSalesChannel(channel, popUpLocation, popUpCustom) {
  if (channel !== POP_UP_CHANNEL) return channel || SALES_CHANNELS[0];
  const typed = String(popUpCustom || "").trim();
  const place = popUpLocation === POP_UP_LOCATIONS[4] ? typed : popUpLocation;
  return `ORDER FROM POP UP ${(place || "XXXX").toUpperCase()}`;
}

/** Infinity registration choices, written into the note exactly as shown. */
export const INFINITY_PLAN_TYPES = [
  "$38 (650GB) 24M CONTRACT",
  "$58 (1000GB) 24M CONTRACT",
  "$78 (1500GB) 24M CONTRACT",
  "$98 (2000GB) 24M CONTRACT",
  "$148 (2500GB) 24M CONTRACT",
  "$148 BUL (UNLIMITED) 24M CONTRACT",
  "$188 BUL (UNLIMITED) 24M CONTRACT",
];

export const BRANCHES = [
  "Rimba Point",
  "Yayasan",
  "Airport Mall",
  "Brunei International Airport",
  "Gadong",
  "Tutong",
  "KB",
  "Temburong",
];

/** Branch pick-up ticket choices. */
export const PICKUP_ITEMS = ["Easi Prepaid", "Mobi Postpaid", "Freedom"];

/** Pick-up window: 9:00 AM through 11:30 PM only, in 30-minute steps. */
export const PICKUP_MERIDIEMS = ["AM", "PM"];

/** Times (hour:minute only) bookable inside the chosen period. */
export function pickupTimesFor(meridiem) {
  const start = meridiem === "AM" ? 9 * 60 : 12 * 60;
  const end = meridiem === "AM" ? 12 * 60 : 24 * 60;
  const slots = [];
  for (let minutes = start; minutes < end; minutes += 30) {
    const hour24 = Math.floor(minutes / 60);
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    slots.push(`${hour12}:${String(minutes % 60).padStart(2, "0")}`);
  }
  return slots;
}

/** "9:00" + "PM" → "9:00 PM", the exact form the ticket note writes. */
export function formatPickupTime(time, meridiem) {
  return time ? `${time} ${meridiem}` : "";
}
export const PAYMENT_STATUSES = ["Not Yet Paid", "Already Paid"];

/** YYYY-MM-DD → DD.MM.YYYY, the one date format every note is written in. */
export function formatNoteDate(iso) {
  if (!iso) return "[Date]";
  const parts = String(iso).split("-");
  if (parts.length !== 3) return String(iso);
  const [y, m, d] = parts;
  return `${d}.${m}.${y}`;
}

function agreementBlock(agent, dateText) {
  return [
    "AS AGREED BY SUB THROUGH TELESALES",
    // The note body is written in caps, so the agent name is uppercased to match.
    `TELESALES AGENT: ${agent ? agent.toUpperCase() : "[Agent]"}`,
    `DATE: ${dateText}`,
  ].join("\n");
}

const EASI_LINES = [
  "*EASI PREPAID PAY PER USE BASIS.",
  "*USSD *100# TO VIEW EASI MENU.",
  "*USSD *133# OR MYDST APP TO PURCHASE ADD ON.",
];

const MOBI_LINES = [
  "*DATA ACCESS WILL BE CHARGED ONCE EXCEED THE ENTITLEMENT.",
  "*DATA BUNDLES WILL RESET WITH FULL QUOTA BY NEXT BILLING CYCLE.",
  "*USSD *400# TO VIEW BILL & BUNDLES.",
  "*USSD *433# OR MYDST APPS TO PURCHASE ADD ON.",
  "*BUNDLE AND RENTAL WILL BE PRO-RATED ONCE ACTIVATED.",
];

const MOBI_MIGRATION_LINES = [
  "*REMAINING CREDIT BALANCE EXCEEDING $5 WILL BE CARRY FORWARD AS BILL.",
  "*ANY EASI ADD ON DATA AND CREDIT BALANCE BELOW $5 WILL BE FORFEITED.",
];

const FREEDOM_LINES = [
  "*DATA ACCESS WILL BE SUSPENDED UPON EXHAUSTION OF BUNDLE.",
  "*DATA BUNDLES WILL RESET WITH FULL QUOTA BY NEXT BILLING CYCLE.",
  "*USSD *400# TO VIEW BILL & BUNDLES.",
  "*USSD *433# OR MYDST APPS TO PURCHASE ADD ON.",
  "*BUNDLE AND RENTAL WILL BE PRO-RATED ONCE ACTIVATED.",
];

const INFINITY_LINES = [
  "*DATA SPEED WILL REDUCE ONCE EXCEED THE ENTITLEMENT/QUOTA.",
  "*DATA BUNDLES WILL RESET EVERY 1st OF THE MONTH.",
  "*OUTGOING CALL WILL BE CHARGE $0.05CENTS/MINUTE.",
  "*DOWNLOAD THE MYDST APP TO EASILY MANAGE YOUR INFINITY ACCOUNT ALL IN ONE PLACE.",
  "*BUNDLE AND RENTAL WILL BE PRO-RATED ONCE ACTIVATED.",
];

/** Builds the copyable CRM registration note for the selected plan. */
export function buildCrmNote({
  plan,
  freedomPlanType,
  mobiPlanType,
  infinityPlanType,
  agent,
  date,
  includeMigration,
  salesChannel,
  popUpLocation,
  popUpCustom,
  registrationType,
  portInTelco,
}) {
  const dateText = formatNoteDate(date);
  const channel = resolveSalesChannel(salesChannel, popUpLocation, popUpCustom);
  const isPortIn = registrationType === "port_in";
  // The note opens on its product line; the old title line above it was removed.
  let product = "";
  let heading = "";
  let lines = [];

  if (plan === "easi") {
    product = "EASI PREPAID";
    heading = `NEW REGISTER ${product}`;
    lines = EASI_LINES;
  } else if (plan === "mobi") {
    product = `MOBI ${mobiPlanType || MOBI_PLAN_TYPES[0]}`;
    // A migration note also carries the credit terms; a port in never migrates.
    if (includeMigration && !isPortIn) {
      heading = `MIGRATION FROM EASI TO NEW REGISTER ${product}`;
      lines = [...MOBI_LINES, ...MOBI_MIGRATION_LINES];
    } else {
      heading = `NEW REGISTER ${product}`;
      lines = MOBI_LINES;
    }
  } else if (plan === "freedom") {
    product = `FREEDOM ${freedomPlanType || FREEDOM_PLAN_TYPES[0]}`;
    heading = `NEW REGISTER ${product}`;
    lines = FREEDOM_LINES;
  } else {
    product = `INFINITY ${infinityPlanType || INFINITY_PLAN_TYPES[0]}`;
    heading = `NEW REGISTER ${product}`;
    lines = INFINITY_LINES;
  }

  // A port in names the source telco and the product instead of the register line.
  const line2 = isPortIn
    ? `PORT IN FROM ${portInTelco || PORT_IN_TELCOS[0]} TO ${product}`
    : heading;

  return [
    channel,
    line2,
    "",
    agreementBlock(agent, dateText),
    "",
    "ALREADY INFORMED & SUB ACKNOWLEDGED:",
    ...lines,
  ].join("\n");
}

/** Fixed lead-in printed before the chosen SIMPACK reason. */
export const SIMPACK_REMARKS_PREFIX = "Register simcard from Google form due to";

/** Reason presets offered for a SIMPACK note; the first one is the default. */
export const SIMPACK_REASONS = [
  "failed registration thru MyDST / Mismatch.",
  "Customer only provided Copy of Passport by the employee.",
  "Customer is holding Military ID / Diplomat",
];

/** Joins the fixed prefix and a reason into the one Remarks line. */
export function simpackRemarksFor(reason) {
  return `${SIMPACK_REMARKS_PREFIX} ${reason}`;
}

/** Every ready-made Remarks line, in dropdown order. */
export const SIMPACK_REMARKS = SIMPACK_REASONS.map(simpackRemarksFor);

/** Builds the short SIMPACK note: sold by, date and remark, one line each. */
export function buildSimpackNote({ soldBy, date, remarks }) {
  return [
    `Sold by : ${String(soldBy || "").trim()}`,
    `Date : ${formatDotDate(date)}`,
    `Remarks : ${String(remarks || "").trim()}`,
  ].join("\n");
}

// `guideline` is the internal routing note shown above the preview only — it is
// never written into the ticket body, so it can never be copied to the clipboard.
export const BCAE_CATEGORIES = [
  {
    key: "pickup",
    label: "Branch Pick-Up",
    title: "Online Order Branch Pick-Up",
    guideline: "Assign to Branches Officer",
  },
  {
    key: "activation",
    label: "SIM Activation",
    title: "SIM Received Not Active Yet",
    guideline: "Assign to Customer Fulfilment",
  },
  {
    key: "infinity",
    label: "Infinity Recontract",
    title: "Infinity Recontract SMS Link",
    guideline: "Assign to Branch Officer",
  },
  {
    key: "mobi",
    label: "Mobi Recontract",
    title: "Mobi More Data / Payless Recontract",
    guideline: "Assign to Branches Officer",
  },
  {
    key: "urgent",
    label: "URGENT DELIVERY",
    title: "Urgent Delivery Request",
    guideline: "Assign to Customer Fulfilment",
  },
];

/** Plans offered in the recontract ticket dropdowns. */
export const MOBI_PLANS = ["Mobi 18", "Mobi 30", "Mobi 50", "Mobi 80"];

/** Recontract contract types. */
export const CONTRACT_TYPES = ["More Data", "Payless"];

/** Data quota (GB) per Mobi plan, for each contract type. */
export const MOBI_DATA_QUOTAS = {
  "More Data": { "Mobi 18": 8, "Mobi 30": 18, "Mobi 50": 35, "Mobi 80": 70 },
  Payless: { "Mobi 18": 6, "Mobi 30": 15, "Mobi 50": 30, "Mobi 80": 65 },
};

/** The quota that belongs to a Mobi plan + contract type combination. */
export function mobiQuotaFor(plan, contract) {
  return MOBI_DATA_QUOTAS[contract]?.[plan] ?? "";
}

/** The current plan's own contract state, chosen separately from the upgrade. */
export const MOBI_CURRENT_CONTRACTS = ["Non-Contract", "More Data", "Payless"];

/** Contract type a current-plan state reads its quota from: More Data uses the
 *  contract quotas, while Payless and Non-Contract share the non-contract set. */
function mobiQuotaKey(contract) {
  return contract === "More Data" ? "More Data" : "Payless";
}

/** The quota options offered for the current plan's own contract state. */
export function mobiCurrentQuotasFor(contract) {
  return MOBI_PLANS.map((plan) => MOBI_DATA_QUOTAS[mobiQuotaKey(contract)][plan]);
}

/** The current plan's own quota, used as that dropdown's selection. */
export function mobiCurrentQuotaFor(plan, contract) {
  return mobiQuotaFor(plan, mobiQuotaKey(contract));
}

/** The plan's monthly tier amount, read from its name (Mobi 18 → 18). */
export function mobiTierOf(plan) {
  const digits = String(plan || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

/** The extra deposit owed when upgrading to a higher tier, in dollars. */
export function mobiDepositDifference(currentPlan, upgradePlan) {
  const difference = mobiTierOf(upgradePlan) - mobiTierOf(currentPlan);
  return difference > 0 ? difference : 0;
}

/** Flat fee acknowledged when the target plan is a lower tier than the current one. */
export const MOBI_DOWNGRADE_FEE = 10;

/** Billing state written into the Mobi ticket's first status line. */
export const MOBI_BILLING_STATUSES = [
  { key: "none", label: "No Outstanding Bills" },
  { key: "current", label: "Current Bills" },
];

/** Contract state written into the Mobi ticket's second status line. */
export const MOBI_CONTRACT_STATUSES = [
  { key: "active", label: "Not Under Contract" },
  { key: "ends", label: "Contract Ends" },
];

/** Infinity recontract plans, contracts and speeds. Infinity has no Payless tier. */
export const INFINITY_PLANS = [
  "Infinity 38",
  "Infinity 58",
  "Infinity 78",
  "Infinity 98",
  "Infinity 148",
  "Infinity 148 BUL",
  "Infinity 188 BUL",
];
export const INFINITY_CONTRACTS = ["More Data", "Device"];
export const INFINITY_SPEEDS = ["100Mbps", "200Mbps", "500Mbps"];

/** The current plan's own contract state, chosen separately from the add-on. */
export const INFINITY_CURRENT_CONTRACTS = ["Non-Contract", "24M Contract"];

/** The plan's monthly tier amount, read from its name (Infinity 38 → 38). */
export function infinityTierOf(plan) {
  const digits = String(plan || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

/** The extra deposit owed when upgrading to a higher tier, in dollars. */
export function infinityDepositDifference(currentPlan, upgradePlan) {
  const difference = infinityTierOf(upgradePlan) - infinityTierOf(currentPlan);
  return difference > 0 ? difference : 0;
}

/** The only Infinity data quotas a ticket may carry. */
export const INFINITY_DATA_QUOTAS = [650, 1000, 1500, 2000, 2500, "UNLIMITED"];

/** Quota choices used by a non-contract plan and by a DEVICE add-on. */
export const INFINITY_DEVICE_QUOTAS = [350, 700, 1100, 1300, 2000, "UNLIMITED"];

/** The quota options offered for the current plan's own contract state. */
export function infinityCurrentQuotasFor(contract) {
  return contract === INFINITY_CURRENT_CONTRACTS[0]
    ? INFINITY_DEVICE_QUOTAS
    : INFINITY_DATA_QUOTAS;
}

/** The quota options offered for the upgrade option's contract type. */
export function infinityUpgradeQuotasFor(contract) {
  return String(contract || "").toUpperCase() === "DEVICE"
    ? INFINITY_DEVICE_QUOTAS
    : INFINITY_DATA_QUOTAS;
}

/** Keeps a quota selection to one of the options actually offered. */
export function infinityQuotaWithin(value, options) {
  const text = String(value ?? "");
  return options.some((option) => String(option) === text) ? text : String(options[0]);
}

/** Each plan's official quota, pre-selected when that plan is chosen. */
export const INFINITY_PLAN_QUOTAS = {
  "Infinity 38": 650,
  "Infinity 58": 1000,
  "Infinity 78": 1500,
  "Infinity 98": 2000,
  "Infinity 148": 2500,
  "Infinity 148 BUL": "UNLIMITED",
  "Infinity 188 BUL": "UNLIMITED",
};

/** The full allowed quota list for the ticket's dropdown. */
export function infinityQuotasFor() {
  return INFINITY_DATA_QUOTAS;
}

/** The quota that belongs to a plan, used as the dropdown's selection. */
export function infinityDefaultQuotaFor(plan) {
  return INFINITY_PLAN_QUOTAS[plan] ?? INFINITY_DATA_QUOTAS[0];
}

/** The current plan's default quota, kept valid for its contract state. */
export function infinityCurrentQuotaFor(plan, contract) {
  return infinityQuotaWithin(infinityDefaultQuotaFor(plan), infinityCurrentQuotasFor(contract));
}

/** The upgrade option's default quota, kept valid for its contract type. */
export function infinityUpgradeQuotaFor(plan, contract) {
  return infinityQuotaWithin(infinityDefaultQuotaFor(plan), infinityUpgradeQuotasFor(contract));
}

/** Renders an ISO date (YYYY-MM-DD) as the ticket's DD.MM.YYYY form. */
export function formatDotDate(isoDate) {
  const parts = String(isoDate || "").split("-");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return "";
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

/** Fills a value, falling back to the template's own bracket label. */
function fill(value, placeholder) {
  const text = value === null || value === undefined ? "" : String(value).trim();
  return text || placeholder;
}

/** Builds the copyable BCAE ticket body for the selected category. */
export function buildBcaeNote(category, fields) {
  const ref = fill(fields.ref, "[BCAE Ref]");
  const date = fill(formatNoteDate(fields.date), "[Date]");
  const subId = fill(fields.subId, "[Sub ID]");
  // Mobi and Infinity recontracts reference the account, not the subscription.
  const accId = fill(fields.subId, "[Acc ID]");
  // SIM Activation refers to the order, never the subscription.
  const orderId = fill(fields.subId, "[Order ID]");
  const name = fill(fields.customerName, "[Customer Name]");
  const ic = fill(fields.ic, "[IC No]");
  const contact = fill(fields.contact, "[Contact No]");
  const branch = fill(fields.branch, "[Selected Branch]");

  if (category === "pickup") {
    const item = fill(fields.pickupItem, "[Item for Pick Up]");
    const pickupDate = fill(formatDotDate(fields.pickupDate), "[Pick-Up Date]");
    const pickupTime = fill(fields.pickupTime, "[Pick-Up Time]");
    const alreadyPaid = fields.pickupStatus === PAYMENT_STATUSES[1];
    const action = alreadyPaid ? "pick up" : "make payment and pick up";

    return [
      `BCAE Ref: ${ref}`,
      "",
      `Order date: ${date}`,
      `Order ID: ${subId}`,
      `Name: ${name}`,
      `Date/Time for pickup: ${pickupDate}, ${pickupTime}`,
      `Location: ${branch}`,
      `Item for pick up: ${item}`,
      `Number to be contacted: ${contact}`,
      "",
      `Remarks: Sub would like to ${action} the SIM card at the ${branch} Branch on ${pickupDate}, ${pickupTime} onwards. kindly assist, thank you.`,
    ].join("\n");
  }

  if (category === "activation") {
    // "Today" keeps the sentence bare; a chosen date is written in DD.MM.YYYY.
    const received =
      fields.simReceivedMode === "date"
        ? `on ${fill(formatDotDate(fields.simReceivedDate), "[SIM Received Date]")}`
        : "today";
    // Instant Delivery asks for the IMSI and for activation to proceed.
    const instant = Boolean(fields.instantDelivery);
    const imsiLine = instant ? [`IMSI No: ${fill(fields.imsi, "[IMSI No]")}`] : [];
    const remarks = instant
      ? `Remarks: Sub received simcard ${received}, kindly proceed with activation. Thank You (Instant Delivery)`
      : `Remarks: Sub received simcard ${received} and claiming line is not active yet.`;

    return [
      `BCAE Ref: ${ref}`,
      "",
      `Order date: ${date}`,
      `Order ID: ${orderId}`,
      ...imsiLine,
      "Complaints No: ",
      `Customer name: ${name}`,
      `IC No: ${ic}`,
      `Number to be contacted: ${contact}`,
      "",
      remarks,
    ].join("\n");
  }

  if (category === "urgent") {
    const complaints = fill(fields.complaintsNo, "[Complaints No]");
    const deliveryOrder = fill(fields.doRef, "[DO]");

    return [
      `Require urgent assistance with the delivery for the following customer today, ${date}. The customer has already completed the payment and called to request immediate delivery, as the item is needed urgently.`,
      "",
      "Delivery Details:",
      `BCAE Ref: ${ref}`,
      `Order ID: ${subId}`,
      `Complaints No: ${complaints}`,
      `DO: ${deliveryOrder} (Kindly assist with this request)`,
      "",
      "Customer Information:",
      `Name: ${name}`,
      `IC No: ${ic}`,
      `Contact No: ${contact}`,
      "",
      "Your prompt help with this urgent delivery is greatly appreciated.",
      "",
      "Thank you.",
    ].join("\n");
  }

  if (category === "infinity") {
    const currentPlan = fill(fields.infinityCurrentPlan, "[Infinity Current Plan]");
    const currentContract = fill(fields.infinityCurrentContract, "[Infinity Current Contract]");
    // UNLIMITED carries no unit; every numeric quota is written in GB.
    const currentQuotaValue = fill(fields.infinityCurrentDataQuota, "[Infinity Current Data Quota]");
    const currentQuota =
      currentQuotaValue === "UNLIMITED" ? currentQuotaValue : `${currentQuotaValue}GB`;
    const currentSpeed = fill(fields.infinityCurrentSpeed, "[Infinity Current Speed]");

    const upgradePlan = fill(fields.infinityUpgradePlan, "[Infinity Upgrade Plan]");
    const contract = fill(fields.infinityContract, "[Infinity Contract]");
    const quotaValue = fill(fields.infinityDataQuota, "[Infinity Data Quota]");
    const quota = quotaValue === "UNLIMITED" ? quotaValue : `${quotaValue}GB`;
    const speed = fill(fields.infinitySpeed, "[Infinity Speed]");
    const effectiveDate = fill(formatDotDate(fields.infinityEffectiveDate), "[Effective Date]");

    const serviceLine = fill(fields.serviceLine, "[Service Line]");

    // A higher upgrade tier carries an extra deposit; equal or lower tiers do not.
    const deposit = infinityDepositDifference(
      fields.infinityCurrentPlan,
      fields.infinityUpgradePlan
    );
    const depositLine = deposit
      ? ` Sub acknowledges there will be a $${deposit} additional deposit reflected on the next bill.`
      : "";

    return [
      `BCAE REF: ${ref}`,
      "",
      `Call date: ${date}`,
      `Acc ID/Service line: ${accId} / ${serviceLine}`,
      `Customer name: ${name}`,
      `IC No: ${ic}`,
      `Contact num: ${contact}`,
      "",
      `Current Plan: ${currentPlan} ${currentContract} - ${currentQuota} | ${currentSpeed}`,
      `Infinity add on choice: ${upgradePlan} 24M Contract - ${contract} ${quota} | ${speed}`,
      `*Effective Date: ${effectiveDate}*`,
      "",
      `Remarks: Sub would like to recontract with ${upgradePlan} ${contract} effective ${effectiveDate}.${depositLine} Please assist and contact sub at ${contact}. Thank you.`,
    ].join("\n");
  }

  const currentPlan = fill(fields.mobiCurrentPlan, "[Current Plan]");
  const currentContract = fill(fields.mobiCurrentContract, "[Current Contract]");
  const currentQuota = `${fill(fields.mobiCurrentDataQuota, "[Current Data Quota]")}GB`;
  const upgradePlan = fill(fields.mobiUpgradePlan, "[Upgrade Plan]");
  const contractType = fill(fields.mobiContract, "[Contract Type]");
  const dataQuota = fill(fields.mobiDataQuota, "[Data Quota]");
  const effectiveDate = fill(formatDotDate(fields.mobiEffectiveDate), "[Effective Date]");

  // A higher target tier is an upgrade carrying an extra deposit, a lower one is a
  // downgrade carrying the flat fee, and the same tier is a plain recontract.
  const isDowngrade = mobiTierOf(fields.mobiUpgradePlan) < mobiTierOf(fields.mobiCurrentPlan);
  const deposit = mobiDepositDifference(fields.mobiCurrentPlan, fields.mobiUpgradePlan);
  const depositLine = deposit
    ? ` Sub acknowledges there will be a $${deposit} additional deposit reflected on the next bill.`
    : "";
  const change = isDowngrade ? "downgrade" : "upgrade";
  // Billing and contract status are chosen independently of the plan change.
  const billAmount = String(fields.mobiBillAmount ?? "").trim();
  const billingLine =
    fields.mobiBillingStatus === "current"
      ? `- Current Bills: $${billAmount || "[Bill Amount]"}`
      : "- no outstanding bills.";
  const contractEnd = formatDotDate(fields.mobiContractEndDate);
  const contractLine =
    fields.mobiContractStatus === "ends"
      ? `- Contract Ends: ${contractEnd || "[Contract End Date]"}`
      : "- not under contract.";
  const remarks = isDowngrade
    ? `Remarks : Sub called from 16888 and request to downgrade the plan, thank you. Sub acknowledges there will be a $${MOBI_DOWNGRADE_FEE} downgrade fee reflected on the next bills.`
    : `Remarks : Sub called from 16888 and request to upgrade the plan, thank you.${depositLine}`;

  return [
    `BCAE REF: ${ref}`,
    "",
    `Sub requests to ${change} the mobi plan to ${upgradePlan} ${contractType} - ${dataQuota}GB, Recontract 24 months.`,
    billingLine,
    contractLine,
    "",
    `Current Plan : ${currentPlan} ${currentContract} - ${currentQuota}.`,
    `Upgrade Plan : ${upgradePlan} 24months - ${contractType} ${dataQuota}GB.`,
    `*Effective Date : ${effectiveDate}*`,
    "",
    `MSISDN : ${contact}`,
    `Acc ID : ${accId}`,
    `Name : ${name}`,
    `IC : ${ic}`,
    `Contact Number : ${contact}`,
    "",
    "Kindly help to upgrade the plan, thank you.",
    "",
    remarks,
  ].join("\n");
}