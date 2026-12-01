import {
  INFINITY_CONTRACTS,
  INFINITY_CURRENT_CONTRACTS,
  INFINITY_DATA_QUOTAS,
  INFINITY_PLANS,
  INFINITY_SPEEDS,
  infinityDefaultQuotaFor,
} from "@/lib/workspaceTemplates";
import WorkspaceField from "./WorkspaceField";
import DateDotInput from "./DateDotInput";
import { INPUT } from "./workspaceStyles";

/** Infinity-only recontract inputs. Kept separate from the Mobi field set. */
export default function InfinityRecontractFields({ fields, set }) {
  // The current plan and the upgrade option each keep their own contract, quota
  // and speed, so changing one side never rewrites the other.
  const onCurrentPlanChange = (e) => {
    set("infinityCurrentPlan")(e);
    set("infinityCurrentDataQuota")({
      target: { value: String(infinityDefaultQuotaFor(e.target.value)) },
    });
  };

  return (
    <>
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
          onChange={set("infinityCurrentContract")}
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
          value={fields.infinityCurrentDataQuota}
          onChange={set("infinityCurrentDataQuota")}
          className={INPUT}
        >
          {INFINITY_DATA_QUOTAS.map((quota) => (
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

      <WorkspaceField label="Infinity Upgrade Plan">
        <select
          value={fields.infinityUpgradePlan}
          onChange={set("infinityUpgradePlan")}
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
          onChange={set("infinityContract")}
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
          value={fields.infinityDataQuota}
          onChange={set("infinityDataQuota")}
          className={INPUT}
        >
          {INFINITY_DATA_QUOTAS.map((quota) => (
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

      <div className="sm:col-span-2">
        <WorkspaceField label="Effective Date">
          <DateDotInput
            value={fields.infinityEffectiveDate}
            onChange={(iso) => set("infinityEffectiveDate")({ target: { value: iso } })}
            label="Infinity Effective Date"
          />
        </WorkspaceField>
      </div>
    </>
  );
}