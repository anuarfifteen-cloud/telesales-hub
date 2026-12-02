import { CheckCircle2, RotateCcw } from "lucide-react";
import { CARD, PILL_IDLE, PRIMARY_BTN } from "./workspaceStyles";

/** Interactive registration checklist with a live progress bar. */
export default function RegistrationChecklist({ steps, checked, onToggle, onClear, onComplete }) {
  const completed = steps.filter((_, index) => checked.includes(index)).length;
  const percent = steps.length ? Math.round((completed / steps.length) * 100) : 0;

  return (
    <div className={CARD}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          Checklist
        </p>
        <button
          type="button"
          onClick={onClear}
          className={`${PILL_IDLE} inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] transition`}
        >
          <RotateCcw className="h-3 w-3" />
          Clear
        </button>
      </div>

      <p className="mb-1.5 text-[11px] font-black text-foreground">
        {completed}/{steps.length} completed ({percent}%)
      </p>
      <div
        className="h-2 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="mt-3 flex flex-col gap-1.5">
        {steps.map((step, index) => (
          <li key={step}>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-secondary px-3 py-2.5 transition hover:border-primary/50">
              <input
                type="checkbox"
                checked={checked.includes(index)}
                onChange={() => onToggle(index)}
                className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary"
              />
              <span className="text-[11.5px] font-semibold leading-snug text-secondary-foreground">
                {step}
              </span>
            </label>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onComplete} className={`${PRIMARY_BTN} mt-3 w-full`}>
        <CheckCircle2 className="h-4 w-4" />
        Complete Registration
      </button>
    </div>
  );
}