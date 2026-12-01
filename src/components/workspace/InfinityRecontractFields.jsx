import {
  INFINITY_CONTRACTS,
  INFINITY_CURRENT_CONTRACTS,
  INFINITY_PLANS,
  INFINITY_SPEEDS,
  infinityCurrentQuotaFor,
  infinityCurrentQuotasFor,
  infinityQuotaWithin,
  infinityUpgradeQuotaFor,
  infinityUpgradeQuotasFor,
} from "@/lib/workspaceTemplates";
import WorkspaceField from "./WorkspaceField";
import DateDotInput from "./DateDotInput";
import { CARD, INPUT } from "./workspaceStyles";

const CARD_TITLE = "mb-3 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Infinity-only recontract inputs: two plan cards, then the effective date card. */
export default function InfinityRecontractFields({ fields, set }) {
  // The current plan and the upgrade option each keep their own contract, quota
  // and speed, so changing one side never rewrites the other.
  const currentQuotaOptions = infinityCurrentQuotasFor(fields.infinityCurrentContract);
  const upgradeQuotaOptions = infinityUpgradeQuotasFor(fields.infinityContract);

  const pick = (key, value) => set(key)({ target: { value: String(value) } });

  // A plan or contract change re-seeds that side's own quota to a valid choice.
  const onCurrentPlanChange = (e) => {
    set("infinityCurrentPlan")(e);
    pick(
      "infinityCurrentDataQuota",
      infinityCurrentQuotaFor(e.target.value, fields.infinityCurrentContract)
    );
  };

  const onCurrentContractChange = (e) => {
    set("infinityCurrentContract")(e);
    pick(
      "infinityCurrentDataQuota",
      infinityCurrentQuotaFor(fields.infinityCurrentPlan, e.target.value)
    );
  };

  const onUpgradePlanChange = (e) => {
    set("infinityUpgradePlan")(e);
    pick("infinityDataQuota", infinityUpgradeQuotaFor(e.target.value, fields.infinityContract));
  };

  const onUpgradeContractChange = (e) => {
    set("infinityContract")(e);
    pick("infinityDataQuota", infinityUpgradeQuotaFor(fields.infinityUpgradePlan, e.target.value));
  };

  return (
    <>
      <div className="grid items-start gap-3 lg:grid-cols-2">
        <div className={CARD}>
          <p className={CARD_TITLE}>Current Plan</p>
          <div className="grid gap-3">
            <WorkspaceField label="Infinity Current Plan">
              <select
                value={fields.infinityCurrentPlan}
                onChange={onCurrentPlanChange}
                className={INPUT}
              >
                {INFINITY_PLANS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Current Contract">
              <select
                value={fields.infinityCurrentContract}
                onChange={onCurrentContractChange}
                className={INPUT}
              >
                {INFINITY_CURRENT_CONTRACTS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Current Data Quota (GB)">
              <select
                value={infinityQuotaWithin(fields.infinityCurrentDataQuota, currentQuotaOptions)}
                onChange={set("infinityCurrentDataQuota")}
                className={INPUT}
              >
                {currentQuotaOptions.map((quota) => (
                  <option key={quota} value={quota}>
                    {quota}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Current Speed">
              <select
                value={fields.infinityCurrentSpeed}
                onChange={set("infinityCurrentSpeed")}
                className={INPUT}
              >
                {INFINITY_SPEEDS.map((speed) => (
                  <option key={speed} value={speed}>
                    {speed}
                  </option>
                ))}
              </select>
            </WorkspaceField>
          </div>
        </div>

        <div className={CARD}>
          <p className={CARD_TITLE}>Upgrade Plan</p>
          <div className="grid gap-3">
            <WorkspaceField label="Infinity Upgrade Plan">
              <select
                value={fields.infinityUpgradePlan}
                onChange={onUpgradePlanChange}
                className={INPUT}
              >
                {INFINITY_PLANS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Upgrade Contract">
              <select
                value={fields.infinityContract}
                onChange={onUpgradeContractChange}
                className={INPUT}
              >
                {INFINITY_CONTRACTS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Upgrade Data Quota (GB)">
              <select
                value={infinityQuotaWithin(fields.infinityDataQuota, upgradeQuotaOptions)}
                onChange={set("infinityDataQuota")}
                className={INPUT}
              >
                {upgradeQuotaOptions.map((quota) => (
                  <option key={quota} value={quota}>
                    {quota}
                  </option>
                ))}
              </select>
            </WorkspaceField>

            <WorkspaceField label="Upgrade Speed">
              <select value={fields.infinitySpeed} onChange={set("infinitySpeed")} className={INPUT}>
                {INFINITY_SPEEDS.map((speed) => (
                  <option key={speed} value={speed}>
                    {speed}
                  </option>
                ))}
              </select>
            </WorkspaceField>
          </div>
        </div>
      </div>

      <div className={CARD}>
        <p className={CARD_TITLE}>Effective Date</p>
        <WorkspaceField label="Effective Date">
          <DateDotInput
            value={fields.infinityEffectiveDate}
            onChange={(iso) => pick("infinityEffectiveDate", iso)}
            label="Infinity Effective Date"
          />
        </WorkspaceField>
      </div>
    </>
  );
}