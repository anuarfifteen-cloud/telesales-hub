import {
  CONTRACT_TYPES,
  MOBI_BILLING_STATUSES,
  MOBI_CONTRACT_STATUSES,
  MOBI_CURRENT_CONTRACTS,
  MOBI_PLANS,
  mobiCurrentQuotaFor,
  mobiCurrentQuotasFor,
  mobiQuotaFor,
} from "@/lib/workspaceTemplates";
import WorkspaceField from "./WorkspaceField";
import DateDotInput from "./DateDotInput";
import { CARD, INPUT } from "./workspaceStyles";

const CARD_TITLE = "mb-3 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Mobi-only recontract inputs: two plan cards, then the effective date card. */
export default function MobiRecontractFields({ fields, set }) {
  // The upgrade quota is never typed: it follows the chosen plan and contract.
  const quota = mobiQuotaFor(fields.mobiUpgradePlan, fields.mobiContract);
  // The current plan keeps its own contract and quota, apart from the upgrade.
  const currentQuotas = mobiCurrentQuotasFor(fields.mobiCurrentContract);

  const pick = (key, value) => set(key)({ target: { value: String(value) } });

  // A plan or contract change re-seeds that plan's own quota to a valid choice.
  const onCurrentPlanChange = (e) => {
    set("mobiCurrentPlan")(e);
    pick("mobiCurrentDataQuota", mobiCurrentQuotaFor(e.target.value, fields.mobiCurrentContract));
  };

  const onCurrentContractChange = (e) => {
    set("mobiCurrentContract")(e);
    pick("mobiCurrentDataQuota", mobiCurrentQuotaFor(fields.mobiCurrentPlan, e.target.value));
  };

  return (
    <>
      <div className="grid items-start gap-3 lg:grid-cols-2">
        <div className={CARD}>
          <p className={CARD_TITLE}>Current Plan</p>
          <div className="grid gap-3">
            <WorkspaceField label="Current Plan">
              <select value={fields.mobiCurrentPlan} onChange={onCurrentPlanChange} className={INPUT}>
                {MOBI_PLANS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Current Contract">
              <select
                value={fields.mobiCurrentContract}
                onChange={onCurrentContractChange}
                className={INPUT}
              >
                {MOBI_CURRENT_CONTRACTS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Current Data Quota (GB)">
              <select
                value={fields.mobiCurrentDataQuota}
                onChange={set("mobiCurrentDataQuota")}
                className={INPUT}
              >
                {currentQuotas.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </WorkspaceField>
          </div>
        </div>

        <div className={CARD}>
          <p className={CARD_TITLE}>Upgrade Plan</p>
          <div className="grid gap-3">
            <WorkspaceField label="Upgrade Plan">
              <select value={fields.mobiUpgradePlan} onChange={set("mobiUpgradePlan")} className={INPUT}>
                {MOBI_PLANS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Contract Type">
              <select value={fields.mobiContract} onChange={set("mobiContract")} className={INPUT}>
                {CONTRACT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Data Quota (GB)">
              <div className={`${INPUT} flex items-center justify-between gap-2`}>
                <span className="font-semibold">{quota ? `${quota} GB` : "—"}</span>
                <span className="text-[9px] font-black uppercase tracking-[0.1em] text-muted-foreground">
                  Auto
                </span>
              </div>
            </WorkspaceField>
          </div>
        </div>
      </div>

      <div className={CARD}>
        <p className={CARD_TITLE}>Effective Date</p>
        <WorkspaceField label="Effective Date">
          <DateDotInput
            value={fields.mobiEffectiveDate}
            onChange={(iso) => pick("mobiEffectiveDate", iso)}
            label="Mobi Effective Date"
          />
        </WorkspaceField>
      </div>

      {/* Billing and contract state are chosen independently of the plan change. */}
      <div className={CARD}>
        <p className={CARD_TITLE}>Billing &amp; Contract Status</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <WorkspaceField label="Billing Status">
            <select
              value={fields.mobiBillingStatus}
              onChange={set("mobiBillingStatus")}
              className={INPUT}
            >
              {MOBI_BILLING_STATUSES.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </WorkspaceField>

          <WorkspaceField label="Contract Status">
            <select
              value={fields.mobiContractStatus}
              onChange={set("mobiContractStatus")}
              className={INPUT}
            >
              {MOBI_CONTRACT_STATUSES.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </WorkspaceField>

          {fields.mobiBillingStatus === "current" && (
            <WorkspaceField label="Bill Amount ($)">
              <input
                value={fields.mobiBillAmount}
                onChange={set("mobiBillAmount")}
                placeholder="90"
                inputMode="decimal"
                className={INPUT}
              />
            </WorkspaceField>
          )}

          {fields.mobiContractStatus === "ends" && (
            <WorkspaceField label="Contract End Date">
              <DateDotInput
                value={fields.mobiContractEndDate}
                onChange={(iso) => pick("mobiContractEndDate", iso)}
                label="Contract End Date"
              />
            </WorkspaceField>
          )}
        </div>
      </div>
    </>
  );
}