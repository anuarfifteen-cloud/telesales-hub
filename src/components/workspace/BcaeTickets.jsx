import { useEffect, useState } from "react";
import { Pin, RotateCcw } from "lucide-react";
import { todayInBrunei } from "@/lib/slots";
import {
  BCAE_CATEGORIES,
  BRANCHES,
  CONTRACT_TYPES,
  INFINITY_CONTRACTS,
  INFINITY_CURRENT_CONTRACTS,
  INFINITY_PLANS,
  INFINITY_SPEEDS,
  MOBI_CURRENT_CONTRACTS,
  MOBI_PLANS,
  PAYMENT_STATUSES,
  PICKUP_ITEMS,
  buildBcaeNote,
  infinityCurrentQuotaFor,
  infinityUpgradeQuotaFor,
  mobiCurrentQuotaFor,
  mobiQuotaFor,
} from "@/lib/workspaceTemplates";
import WorkspacePills from "./WorkspacePills";
import WorkspaceField from "./WorkspaceField";
import DateDotInput from "./DateDotInput";
import TimeSlotPicker from "./TimeSlotPicker";
import InfinityRecontractFields from "./InfinityRecontractFields";
import MobiRecontractFields from "./MobiRecontractFields";
import CopyButton from "./CopyButton";
import { CARD, INPUT, PILL_IDLE, PREVIEW } from "./workspaceStyles";

const EMPTY_FIELDS = {
  ref: "",
  date: "",
  subId: "",
  serviceLine: "",
  customerName: "",
  ic: "",
  contact: "",
  complaintsNo: "",
  doRef: "",
  pickupItem: "",
  pickupDate: "",
  pickupTime: "",
  pickupStatus: "",
  simReceivedMode: "today",
  simReceivedDate: "",
  instantDelivery: false,
  imsi: "",
  mobiCurrentPlan: MOBI_PLANS[0],
  mobiCurrentContract: MOBI_CURRENT_CONTRACTS[0],
  mobiCurrentDataQuota: String(mobiCurrentQuotaFor(MOBI_PLANS[0], MOBI_CURRENT_CONTRACTS[0])),
  mobiUpgradePlan: MOBI_PLANS[0],
  mobiContract: CONTRACT_TYPES[0],
  mobiEffectiveDate: "",
  mobiBillingStatus: "none",
  mobiBillAmount: "",
  mobiContractStatus: "active",
  mobiContractEndDate: "",
  infinityCurrentPlan: INFINITY_PLANS[0],
  infinityCurrentContract: INFINITY_CURRENT_CONTRACTS[0],
  infinityCurrentDataQuota: String(
    infinityCurrentQuotaFor(INFINITY_PLANS[0], INFINITY_CURRENT_CONTRACTS[0])
  ),
  infinityCurrentSpeed: INFINITY_SPEEDS[0],
  infinityUpgradePlan: INFINITY_PLANS[0],
  infinityContract: INFINITY_CONTRACTS[0],
  infinityDataQuota: String(infinityUpgradeQuotaFor(INFINITY_PLANS[0], INFINITY_CONTRACTS[0])),
  infinitySpeed: INFINITY_SPEEDS[0],
  infinityEffectiveDate: "",
};

/** The shared ID input is named per category. */
const SUB_ID_LABELS = {
  activation: "Order ID",
  infinity: "Acc ID",
  mobi: "Acc ID",
  urgent: "Order ID",
};

const SUB_ID_PLACEHOLDERS = {
  activation: "Order ID",
  infinity: "Acc ID",
  mobi: "Acc ID",
  urgent: "Order ID",
};

/** Today / Select Date choice for the SIM Activation remarks. */
const RECEIVED_OPTIONS = [
  { key: "today", label: "Today" },
  { key: "date", label: "Select Date" },
];

/** Card titles for the category-specific card. */
const DETAILS_TITLES = {
  pickup: "Pick-Up Details",
  // Branch, item, date, time and payment status all live in this card.
  activation: "Activation Details",
  urgent: "Delivery Details",
};

const DATE_LABELS = {
  urgent: "Delivery Date",
};

/** BCAE Tickets: quick inputs feeding one live, editable ticket template. */
export default function BcaeTickets() {
  const [category, setCategory] = useState("pickup");
  const [fields, setFields] = useState(() => {
    const today = todayInBrunei();
    return { ...EMPTY_FIELDS, date: today, mobiEffectiveDate: today, infinityEffectiveDate: today };
  });
  const [branch, setBranch] = useState(BRANCHES[0]);

  const set = (key) => (e) => setFields((prev) => ({ ...prev, [key]: e.target.value }));

  const active = BCAE_CATEGORIES.find((c) => c.key === category);
  // The Mobi quota follows the chosen plan and contract type, never typed.
  const mobiDataQuota = mobiQuotaFor(fields.mobiUpgradePlan, fields.mobiContract);
  const note = buildBcaeNote(category, { ...fields, branch, mobiDataQuota });

  // Every pick-up detail must be chosen before the ticket may be copied.
  const missingPickup = [
    !fields.pickupItem && "Item for Pick Up",
    !fields.pickupDate && "Pick-Up Date",
    !fields.pickupTime && "Pick-Up Time",
    !fields.pickupStatus && "Payment Status",
  ].filter(Boolean);
  // A chosen bill or contract-end status needs its own value before copying.
  const missingMobi = [
    fields.mobiBillingStatus === "current" &&
      !String(fields.mobiBillAmount || "").trim() &&
      "Bill Amount",
    fields.mobiContractStatus === "ends" && !fields.mobiContractEndDate && "Contract End Date",
  ].filter(Boolean);
  const missing = category === "pickup" ? missingPickup : category === "mobi" ? missingMobi : [];
  const [showMissing, setShowMissing] = useState(false);
  useEffect(() => {
    if (missing.length === 0) setShowMissing(false);
  }, [missing.length]);

  // The generated ticket seeds an editable draft. Changing the category or any
  // field re-seeds it, so a manual tweak always belongs to the ticket on screen.
  const [draft, setDraft] = useState(note);
  useEffect(() => {
    setDraft(note);
  }, [note]);

  // One click puts every ticket input, and the ticket itself, back to the start.
  const clearDetails = () => {
    const today = todayInBrunei();
    const reset = { ...EMPTY_FIELDS, date: today, mobiEffectiveDate: today, infinityEffectiveDate: today };
    setFields(reset);
    setBranch(BRANCHES[0]);
    setShowMissing(false);
    setDraft(
      buildBcaeNote(category, {
        ...reset,
        branch: BRANCHES[0],
        mobiDataQuota: mobiQuotaFor(reset.mobiUpgradePlan, reset.mobiContract),
      })
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          Category
        </p>
        <WorkspacePills
          options={BCAE_CATEGORIES.map(({ key, label }) => ({ key, label }))}
          value={category}
          onChange={setCategory}
          // Five pills: two even rows on mobile (last one spans both), one row on desktop.
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 [&>button:last-child]:col-span-2 sm:[&>button:last-child]:col-span-1"
        />
      </div>

      <div className={CARD}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            Customer Details
          </p>
          <button
            type="button"
            onClick={clearDetails}
            className={`${PILL_IDLE} inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] transition`}
          >
            <RotateCcw className="h-3 w-3" />
            Clear Details
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <WorkspaceField label="BCAE Ref">
            <input value={fields.ref} onChange={set("ref")} placeholder="BCAE reference" className={INPUT} />
          </WorkspaceField>
          <WorkspaceField label={DATE_LABELS[category] || "Call Date"}>
            <DateDotInput
              value={fields.date}
              onChange={(iso) => setFields((prev) => ({ ...prev, date: iso }))}
              label={DATE_LABELS[category] || "Call Date"}
            />
          </WorkspaceField>
          <WorkspaceField label={SUB_ID_LABELS[category] || "Sub ID / Order ID"}>
            <input
              value={fields.subId}
              onChange={set("subId")}
              placeholder={SUB_ID_PLACEHOLDERS[category] || "Sub or order ID"}
              className={INPUT}
            />
          </WorkspaceField>
          {category === "infinity" && (
            <WorkspaceField label="Service Line">
              <input
                value={fields.serviceLine}
                onChange={set("serviceLine")}
                placeholder="Service line"
                className={INPUT}
              />
            </WorkspaceField>
          )}
          <WorkspaceField label="Customer Name">
            <input
              value={fields.customerName}
              onChange={set("customerName")}
              placeholder="Full name"
              className={INPUT}
            />
          </WorkspaceField>
          <WorkspaceField label="IC No">
            <input value={fields.ic} onChange={set("ic")} placeholder="IC number" className={INPUT} />
          </WorkspaceField>
          <WorkspaceField label="Contact No">
            <input value={fields.contact} onChange={set("contact")} placeholder="Contact number" className={INPUT} />
          </WorkspaceField>
        </div>
      </div>

      {/* Mobi and Infinity recontracts split their inputs into two plan cards. */}
      {category === "mobi" && <MobiRecontractFields fields={fields} set={set} />}
      {category === "infinity" && <InfinityRecontractFields fields={fields} set={set} />}

      {category !== "mobi" && category !== "infinity" && (
      <div className={CARD}>
        <p className="mb-3 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          {DETAILS_TITLES[category]}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {category === "activation" && (
            <>
              <div className="sm:col-span-2">
                <WorkspaceField label="SIM Received Date">
                  <WorkspacePills
                    options={RECEIVED_OPTIONS}
                    value={fields.simReceivedMode}
                    onChange={(mode) => setFields((prev) => ({ ...prev, simReceivedMode: mode }))}
                  />
                </WorkspaceField>
              </div>
              {fields.simReceivedMode === "date" && (
                <WorkspaceField label="Received On">
                  <DateDotInput
                    value={fields.simReceivedDate}
                    onChange={(iso) => setFields((prev) => ({ ...prev, simReceivedDate: iso }))}
                    label="SIM Received Date"
                  />
                </WorkspaceField>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-secondary px-3 py-2.5 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={fields.instantDelivery}
                  onChange={(e) =>
                    setFields((prev) => ({ ...prev, instantDelivery: e.target.checked }))
                  }
                  className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary"
                />
                <span className="text-[11px] font-semibold leading-snug text-secondary-foreground">
                  Instant Delivery
                </span>
              </label>

              {fields.instantDelivery && (
                <WorkspaceField label="IMSI No">
                  <input
                    value={fields.imsi}
                    onChange={set("imsi")}
                    placeholder="IMSI number"
                    className={INPUT}
                  />
                </WorkspaceField>
              )}
            </>
          )}

          {category === "urgent" && (
            <>
              <WorkspaceField label="Complaints No">
                <input
                  value={fields.complaintsNo}
                  onChange={set("complaintsNo")}
                  placeholder="Complaints number"
                  className={INPUT}
                />
              </WorkspaceField>
              <WorkspaceField label="DO">
                <input
                  value={fields.doRef}
                  onChange={set("doRef")}
                  placeholder="DO number"
                  className={INPUT}
                />
              </WorkspaceField>
            </>
          )}

          {category === "pickup" && (
            <>
              <WorkspaceField label="Branch">
                <select value={branch} onChange={(e) => setBranch(e.target.value)} className={INPUT}>
                  {BRANCHES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </WorkspaceField>

              <WorkspaceField label="Item for Pick Up">
                <select value={fields.pickupItem} onChange={set("pickupItem")} className={INPUT}>
                  <option value="">Select item</option>
                  {PICKUP_ITEMS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </WorkspaceField>

              <WorkspaceField label="Pick-Up Date">
                <DateDotInput
                  value={fields.pickupDate}
                  onChange={(iso) => setFields((prev) => ({ ...prev, pickupDate: iso }))}
                  label="Pick-Up Date"
                />
              </WorkspaceField>

              <WorkspaceField label="Pick-Up Time">
                <TimeSlotPicker
                  value={fields.pickupTime}
                  onChange={(time) => setFields((prev) => ({ ...prev, pickupTime: time }))}
                  label="Pick-Up Time"
                />
              </WorkspaceField>

              <div className="sm:col-span-2">
                <WorkspaceField label="Payment Status">
                  <select value={fields.pickupStatus} onChange={set("pickupStatus")} className={INPUT}>
                    <option value="">Select payment status</option>
                    {PAYMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </WorkspaceField>
              </div>
            </>
          )}
        </div>
      </div>
      )}

      <div className={CARD}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            {active.title}
          </p>
          <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Editable
          </span>
        </div>

        {/* Routing guidance is for the agent only — never part of the copied ticket. */}
        <div className="mb-2.5 flex items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 px-3 py-2">
          <Pin className="h-3.5 w-3.5 flex-shrink-0 text-primary" />
          <span className="text-[11px] font-black uppercase tracking-[0.06em] text-primary">
            Guideline: {active.guideline}
          </span>
        </div>

        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck={false}
          aria-label="Editable BCAE ticket preview"
          className={PREVIEW}
        />
        <div className="mt-3">
          <CopyButton text={draft} blocked={missing.length > 0} onBlocked={() => setShowMissing(true)} />
          {showMissing && missing.length > 0 && (
            <p className="mt-2 text-[11px] font-bold leading-snug text-destructive">
              Complete these first: {missing.join(", ")}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}