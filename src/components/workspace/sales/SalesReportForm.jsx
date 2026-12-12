import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  CHANNELS,
  MOBI_TYPES,
  OTHER_OPTION,
  PLAN_OPTIONS,
  PRODUCTS,
  SALES_AGENTS,
  defaultPlanDetail,
  findDuplicateMsisdn,
  isDuoPlan,
  matchAgent,
  planLabel,
} from "@/lib/dailySalesReport";
import WorkspacePills from "../WorkspacePills";
import WorkspaceField from "../WorkspaceField";
import { INPUT, PRIMARY_BTN } from "../workspaceStyles";

const SELECT = `${INPUT} sales-select sales-input`;
const TITLE =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

const isOther = (value) => value === OTHER_OPTION;

/** The sale form, shared by the report tab and the edit dialog. */
export default function SalesReportForm({
  initial,
  entries,
  user,
  onSubmit,
  submitLabel,
}) {
  const startProduct = initial?.product || "easi";
  const [channel, setChannel] = useState(initial?.channel || "outbound");
  const [agent, setAgent] = useState(initial?.agent || matchAgent(user));
  const [product, setProduct] = useState(startProduct);
  // A manually typed plan is stored without a plan_detail, so the dropdown is
  // restored to the Other option for it.
  const [planDetail, setPlanDetail] = useState(
    initial?.plan_detail ||
      (initial?.custom_plan ? OTHER_OPTION : defaultPlanDetail(startProduct))
  );
  const [customPlan, setCustomPlan] = useState(initial?.custom_plan || "");
  const [mobiType, setMobiType] = useState(initial?.mobi_type || "new");
  const [note, setNote] = useState(initial?.note || "");
  const [numbers, setNumbers] = useState(
    initial?.msisdns?.length ? [...initial.msisdns] : [""]
  );
  const [error, setError] = useState("");

  const options = PLAN_OPTIONS[product] || [];
  const label = planLabel({ product, planDetail, customPlan, mobiType });
  const duo = isDuoPlan(label);
  const needsCustomPlan =
    product === "other" || (options.length > 0 && isOther(planDetail));

  // A Duo plan always offers both slots, so an empty or single-number list is
  // padded to two entries the moment Duo becomes the chosen plan.
  useEffect(() => {
    if (!duo) return;
    setNumbers((current) => (current.length >= 2 ? current : [...current, ""]));
  }, [duo]);

  const chooseProduct = (key) => {
    setProduct(key);
    setPlanDetail(defaultPlanDetail(key));
    setError("");
  };

  // Writes any slot, extending the list when a Duo's second input is typed into
  // before that slot exists, so index 1 is never dropped or left undefined.
  const setNumber = (index, value) => {
    setNumbers((current) => {
      const next = [...current];
      while (next.length <= index) next.push("");
      next[index] = value;
      return next;
    });
  };

  const addNumber = () => setNumbers((current) => [...current, ""]);

  const removeNumber = (index) =>
    setNumbers((current) => current.filter((_, position) => position !== index));

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!agent) {
      setError("Select an agent.");
      return;
    }
    if (!label.trim()) {
      setError("Type the plan name.");
      return;
    }

    const raw = duo ? [numbers[0], numbers[1]] : numbers;
    const cleaned = raw
      .map((value) => String(value ?? "").trim())
      .filter(Boolean);

    if (duo && !String(numbers[0] ?? "").trim()) {
      setError("MSISDN 1 is required.");
      return;
    }
    if (!duo && product !== "infinity" && cleaned.length === 0) {
      setError("Enter the MSISDN.");
      return;
    }
    const invalid = cleaned.find((value) => !/^\d{7}$/.test(value));
    if (invalid) {
      setError(`MSISDN must be exactly 7 digits (${invalid}).`);
      return;
    }

    const duplicate = findDuplicateMsisdn(entries, cleaned, initial?.id);
    if (duplicate) {
      setError(
        duplicate.sameForm
          ? `MSISDN ${duplicate.msisdn} is entered twice in this form.`
          : `MSISDN ${duplicate.msisdn} was already reported today by ${duplicate.agent}.`
      );
      return;
    }

    setError("");
    onSubmit({
      channel,
      agent,
      product,
      plan_label: label.trim(),
      plan_detail: isOther(planDetail) ? "" : planDetail,
      custom_plan: needsCustomPlan ? customPlan.trim() : "",
      mobi_type: product === "mobi" ? mobiType : "new",
      note: product === "easi" ? note.trim() : "",
      msisdns: cleaned,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <p className={TITLE}>Channel</p>
        <WorkspacePills
          options={CHANNELS}
          value={channel}
          onChange={setChannel}
          className="grid grid-cols-3 gap-1.5"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <WorkspaceField label="Agent">
          <select
            value={agent}
            onChange={(e) => setAgent(e.target.value)}
            className={`${SELECT} text-xs`}
          >
            <option value="">Select Agent...</option>
            {SALES_AGENTS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </WorkspaceField>

        <WorkspaceField label="Product">
          <select
            value={product}
            onChange={(e) => chooseProduct(e.target.value)}
            className={`${SELECT} text-xs`}
          >
            {PRODUCTS.map(({ key, label: text }) => (
              <option key={key} value={key}>
                {text}
              </option>
            ))}
          </select>
        </WorkspaceField>
      </div>

      {options.length > 0 && (
        <WorkspaceField label="Plan Details">
          <select
            value={planDetail}
            onChange={(e) => {
              setPlanDetail(e.target.value);
              setError("");
            }}
            className={`${SELECT} text-xs`}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </WorkspaceField>
      )}

      {product === "mobi" && (
        <div>
          <p className={TITLE}>Type</p>
          <WorkspacePills
            options={MOBI_TYPES}
            value={mobiType}
            onChange={setMobiType}
            className="grid grid-cols-2 gap-1.5"
          />
        </div>
      )}

      {needsCustomPlan && (
        <WorkspaceField label="Plan Name">
          <input
            type="text"
            value={customPlan}
            onChange={(e) => setCustomPlan(e.target.value)}
            placeholder="Type the plan name"
            className={`${INPUT} sales-input text-xs`}
          />
        </WorkspaceField>
      )}

      {product === "easi" && (
        <WorkspaceField label="Custom Note (Optional)">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note"
            className={`${INPUT} sales-input text-xs`}
          />
        </WorkspaceField>
      )}

      {duo ? (
        <div className="grid grid-cols-2 gap-2">
          <WorkspaceField label="MSISDN 1">
            <input
              type="text"
              inputMode="numeric"
              maxLength={7}
              value={numbers[0] || ""}
              onChange={(e) => setNumber(0, e.target.value)}
              placeholder="7 digits"
              className={`${INPUT} sales-input text-xs`}
            />
          </WorkspaceField>
          <WorkspaceField label="MSISDN 2 (Optional)">
            <input
              type="text"
              inputMode="numeric"
              maxLength={7}
              value={numbers[1] || ""}
              onChange={(e) => setNumber(1, e.target.value)}
              placeholder="7 digits"
              className={`${INPUT} sales-input text-xs`}
            />
          </WorkspaceField>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {numbers.map((value, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="flex-1">
                <WorkspaceField
                  label={
                    product === "infinity"
                      ? `MSISDN ${index + 1} (Optional)`
                      : `MSISDN ${index + 1}`
                  }
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={7}
                    value={value}
                    onChange={(e) => setNumber(index, e.target.value)}
                    placeholder="7 digits"
                    className={`${INPUT} sales-input text-xs`}
                  />
                </WorkspaceField>
              </div>
              {numbers.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeNumber(index)}
                  aria-label={`Remove MSISDN ${index + 1}`}
                  className="mb-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-secondary-foreground transition hover:border-destructive hover:text-destructive"
                >
                  <X size={14} strokeWidth={2.6} />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addNumber}
            className="inline-flex items-center justify-center gap-1 self-start rounded-full border border-border bg-secondary px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-secondary-foreground transition hover:border-primary"
          >
            <Plus size={12} strokeWidth={3} /> Add MSISDN
          </button>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-semibold leading-snug text-destructive">
          {error}
        </p>
      )}

      <button type="submit" className={`${PRIMARY_BTN} w-full`}>
        {submitLabel}
      </button>
    </form>
  );
}