import { useState } from "react";
import { EVENT_MODES, GUIDE, GUIDE_PRODUCTS } from "@/lib/registrationGuide";
import WorkspacePills from "./WorkspacePills";
import GuideEventRules from "./GuideEventRules";
import ScenarioReference from "./ScenarioReference";
import RegistrationChecklist from "./RegistrationChecklist";
import { CARD } from "./workspaceStyles";

const CARD_TITLE = "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Registration Guide: product, scenario and event mode pickers over a local checklist. */
export default function RegistrationGuide() {
  const [product, setProduct] = useState("infinity");
  const [scenario, setScenario] = useState("new");
  const [mode, setMode] = useState("standard");
  // Completion is kept per product + scenario, so switching never loses progress.
  const [done, setDone] = useState({});

  const allScenarios = GUIDE[product].scenarios;
  // RTO is an in-store device flow, so it never appears for remote standard telesales.
  const scenarios =
    mode === "standard" ? allScenarios.filter((item) => item.key !== "rto") : allScenarios;
  const active = scenarios.find((item) => item.key === scenario) || scenarios[0];
  // A scenario may differ per event mode (wording, and Easi's free event card).
  const variant = { ...active, ...(active.byMode?.[mode] || {}) };
  const key = active.byMode ? `${product}:${active.key}:${mode}` : `${product}:${active.key}`;
  const checked = done[key] || [];

  const chooseProduct = (next) => {
    setProduct(next);
    setScenario(GUIDE[next].scenarios[0].key);
  };

  // Leaving a mode can never strand a hidden scenario as the selection.
  const chooseMode = (next) => {
    setMode(next);
    const allowed =
      next === "standard"
        ? allScenarios.filter((item) => item.key !== "rto")
        : allScenarios;
    if (!allowed.some((item) => item.key === scenario)) setScenario(allowed[0].key);
  };

  const toggleStep = (index) =>
    setDone((prev) => {
      const current = prev[key] || [];
      return {
        ...prev,
        [key]: current.includes(index)
          ? current.filter((item) => item !== index)
          : [...current, index],
      };
    });

  // Clear and Complete Registration both reset only the checklist on screen.
  const resetSteps = () => setDone((prev) => ({ ...prev, [key]: [] }));

  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <p className={CARD_TITLE}>Event Mode</p>
        <WorkspacePills
          options={EVENT_MODES}
          value={mode}
          onChange={chooseMode}
          className="grid grid-cols-1 gap-1.5 sm:grid-cols-3"
        />

        <div className="mt-3 border-t border-border pt-3">
          <p className={CARD_TITLE}>Product</p>
          <WorkspacePills
            options={GUIDE_PRODUCTS}
            value={product}
            onChange={chooseProduct}
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          />
        </div>

        {scenarios.length > 1 && (
          <div className="mt-3 border-t border-border pt-3">
            <p className={CARD_TITLE}>Scenario</p>
            <WorkspacePills
              options={scenarios.map(({ key: optionKey, label }) => ({ key: optionKey, label }))}
              value={active.key}
              onChange={setScenario}
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
            />
          </div>
        )}
      </div>

      <GuideEventRules mode={mode} />

      <ScenarioReference blocks={variant.reference} links={variant.links} />

      <RegistrationChecklist
        steps={variant.steps}
        checked={checked}
        onToggle={toggleStep}
        onClear={resetSteps}
        onComplete={resetSteps}
      />
    </div>
  );
}