import { useEffect, useState } from "react";
import { todayInBrunei } from "@/lib/slots";
import {
  CEP_LOCATIONS,
  CEP_PLAN_OPTIONS,
  CRM_AGENTS,
  FREEDOM_PLAN_TYPES,
  INFINITY_PLAN_TYPES,
  MOBI_BIZ_PLANS,
  MOBI_BIZ_REGISTRATION_TYPE,
  MOBI_DUO_MODES,
  MOBI_DUO_REGISTRATION_TYPE,
  MOBI_PLAN_TYPES,
  POP_UP_LOCATIONS,
  PORT_IN_TELCOS,
  REGISTRATION_TYPES,
  SALES_CHANNELS,
  SIMPACK_REASONS,
  SIMPACK_REMARKS,
  simpackRemarksFor,
  buildCrmNote,
  buildMobiBizNote,
  buildMobiDuoNote,
  buildSimpackNote,
} from "@/lib/workspaceTemplates";
import WorkspacePills from "./WorkspacePills";
import SalesChannelCard from "./SalesChannelCard";
import WorkspaceField from "./WorkspaceField";
import DateDotInput from "./DateDotInput";
import CopyButton from "./CopyButton";
import { CARD, INPUT, PREVIEW } from "./workspaceStyles";

const PLANS = [
  { key: "easi", label: "EASI" },
  { key: "mobi", label: "MOBI" },
  { key: "freedom", label: "FREEDOM" },
  { key: "infinity", label: "INFINITY" },
  { key: "simpack", label: "SIMPACK" },
];

/** CRM Notes: plan picker, agent, date and a live, editable registration note. */
export default function CrmNoteBuilder() {
  const [plan, setPlan] = useState("easi");
  const [freedomPlanType, setFreedomPlanType] = useState(FREEDOM_PLAN_TYPES[0]);
  const [mobiPlanType, setMobiPlanType] = useState(MOBI_PLAN_TYPES[0]);
  const [infinityPlanType, setInfinityPlanType] = useState(INFINITY_PLAN_TYPES[0]);
  const [agent, setAgent] = useState("");
  const [date, setDate] = useState(() => todayInBrunei());
  const [includeMigration, setIncludeMigration] = useState(true);
  const [salesChannel, setSalesChannel] = useState(SALES_CHANNELS[0]);
  const [popUpLocation, setPopUpLocation] = useState(POP_UP_LOCATIONS[0]);
  const [popUpCustom, setPopUpCustom] = useState("");
  const [registrationType, setRegistrationType] = useState("new");
  const [portInTelco, setPortInTelco] = useState(PORT_IN_TELCOS[0]);
  const [cepLocation, setCepLocation] = useState(CEP_LOCATIONS[0]);
  const [cepPlace, setCepPlace] = useState("");
  const [mobiBizPlan, setMobiBizPlan] = useState(MOBI_BIZ_PLANS[0]);
  const [duoMode, setDuoMode] = useState(MOBI_DUO_MODES[0].key);
  const [duoApplyWith, setDuoApplyWith] = useState("");
  const [duoMsisdn, setDuoMsisdn] = useState("");
  const [duoSubId, setDuoSubId] = useState("");
  const [duoPlanTier, setDuoPlanTier] = useState("");
  // SIMPACK carries its own three-line note, so it keeps its own fields.
  const [simpackSoldBy, setSimpackSoldBy] = useState("");
  // The reason dropdown writes the full Remarks line; the field below it stays
  // editable so an agent can tweak the wording before copying.
  const [simpackReason, setSimpackReason] = useState(SIMPACK_REASONS[0]);
  const [simpackRemarks, setSimpackRemarks] = useState(SIMPACK_REMARKS[0]);
  const [simpackDate, setSimpackDate] = useState(() => todayInBrunei());

  // The SIMPACK date follows the Brunei calendar: if the tab is left open past
  // midnight, it rolls over to the new day on its own.
  const [todayKey, setTodayKey] = useState(() => todayInBrunei());
  useEffect(() => {
    const id = setInterval(() => setTodayKey(todayInBrunei()), 30000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    setSimpackDate(todayKey);
  }, [todayKey]);

  // A port in order is never an Easi migration, so its credit terms never apply.
  const isPortIn = registrationType === "port_in";
  // Mobi Biz and Mobi Duo are registration types of the Mobi plan only.
  const isMobiBiz = plan === "mobi" && registrationType === "mobi_biz";
  const isMobiDuo = plan === "mobi" && registrationType === "mobi_duo";
  const registrationOptions =
    plan === "mobi"
      ? [...REGISTRATION_TYPES, MOBI_BIZ_REGISTRATION_TYPE, MOBI_DUO_REGISTRATION_TYPE]
      : REGISTRATION_TYPES;

  // Mobi Biz and Mobi Duo carry their own notes instead of a full registration note.
  const note = isMobiDuo
    ? buildMobiDuoNote({
        mode: duoMode,
        applyWith: duoApplyWith,
        newMsisdn: duoMsisdn,
        mobiSubId: duoSubId,
        mobiPlanTier: duoPlanTier,
        agent,
        date,
      })
    : isMobiBiz
    ? buildMobiBizNote({ cepLocation, cepPlace, mobiBizPlan, agent, date })
    : plan === "simpack"
    ? buildSimpackNote({ soldBy: simpackSoldBy, date: simpackDate, remarks: simpackRemarks })
    : buildCrmNote({
        plan,
        freedomPlanType,
        mobiPlanType,
        infinityPlanType,
        agent,
        date,
        includeMigration: includeMigration && !isPortIn,
        salesChannel,
        popUpLocation,
        popUpCustom,
        registrationType,
        portInTelco,
      });

  // The generated note seeds an editable draft. Changing any input re-seeds it,
  // so a manual tweak always belongs to the note currently on screen.
  const [draft, setDraft] = useState(note);
  useEffect(() => {
    setDraft(note);
  }, [note]);

  // Leaving Mobi drops the Mobi-only types, which no other plan offers.
  const choosePlan = (key) => {
    setPlan(key);
    if (key !== "mobi" && (registrationType === "mobi_biz" || registrationType === "mobi_duo")) {
      setRegistrationType("new");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          Plan
        </p>
        <WorkspacePills options={PLANS} value={plan} onChange={choosePlan} />
      </div>

      {/* SIMPACK notes only carry a sold-by, a date and a remark. */}
      {plan !== "simpack" && (
        <SalesChannelCard
          salesChannel={salesChannel}
          onSalesChannelChange={setSalesChannel}
          popUpLocation={popUpLocation}
          onPopUpLocationChange={setPopUpLocation}
          popUpCustom={popUpCustom}
          onPopUpCustomChange={setPopUpCustom}
          registrationOptions={registrationOptions}
          registrationType={registrationType}
          onRegistrationTypeChange={setRegistrationType}
          isPortIn={isPortIn}
          portInTelco={portInTelco}
          onPortInTelcoChange={setPortInTelco}
        />
      )}

      <div className={`${CARD} flex flex-col gap-3`}>
        <div className="grid gap-3 sm:grid-cols-2">
          {plan === "simpack" && (
            <WorkspaceField label="Sold by">
              <input
                type="text"
                value={simpackSoldBy}
                onChange={(e) => setSimpackSoldBy(e.target.value)}
                placeholder="e.g. agent name"
                className={`${INPUT} text-xs`}
              />
            </WorkspaceField>
          )}

          {plan === "mobi" && !isMobiBiz && !isMobiDuo && (
            <WorkspaceField label="Mobi Plan Type">
              <select
                value={mobiPlanType}
                onChange={(e) => setMobiPlanType(e.target.value)}
                className={`${INPUT} text-xs`}
              >
                {MOBI_PLAN_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>
          )}

          {isMobiBiz && (
            <>
              <WorkspaceField label="CEP Location">
                <select
                  value={cepLocation}
                  onChange={(e) => setCepLocation(e.target.value)}
                  className={`${INPUT} text-xs`}
                >
                  {CEP_LOCATIONS.map((place) => (
                    <option key={place} value={place}>
                      {place}
                    </option>
                  ))}
                </select>
              </WorkspaceField>

              {cepLocation === CEP_LOCATIONS[1] && (
                <WorkspaceField label="CEP Place">
                  <input
                    type="text"
                    value={cepPlace}
                    onChange={(e) => setCepPlace(e.target.value)}
                    placeholder="Type the location"
                    className={`${INPUT} text-xs`}
                  />
                </WorkspaceField>
              )}

              <WorkspaceField label="CEP PLAN">
                <select
                  value={mobiBizPlan}
                  onChange={(e) => setMobiBizPlan(e.target.value)}
                  className={`${INPUT} text-xs`}
                >
                  {CEP_PLAN_OPTIONS.map((cepPlan) => (
                    <option key={cepPlan} value={cepPlan}>
                      {cepPlan}
                    </option>
                  ))}
                </select>
              </WorkspaceField>
            </>
          )}

          {plan === "infinity" && (
            <WorkspaceField label="Infinity Plan Type">
              <select
                value={infinityPlanType}
                onChange={(e) => setInfinityPlanType(e.target.value)}
                className={`${INPUT} text-xs`}
              >
                {INFINITY_PLAN_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>
          )}

          {plan === "freedom" && (
            <WorkspaceField label="Freedom Plan Type">
              <select
                value={freedomPlanType}
                onChange={(e) => setFreedomPlanType(e.target.value)}
                className={`${INPUT} text-xs`}
              >
                {FREEDOM_PLAN_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </WorkspaceField>
          )}

          <WorkspaceField label="Date">
            {plan === "simpack" ? (
              <DateDotInput value={simpackDate} onChange={setSimpackDate} label="SIMPACK Date" />
            ) : (
              <DateDotInput value={date} onChange={setDate} label="CRM Note Date" />
            )}
          </WorkspaceField>
        </div>

        {plan === "simpack" && (
          <div>
            <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
              Remarks · Register simcard from Google form due to
            </p>
            <select
              value={simpackReason}
              onChange={(e) => {
                setSimpackReason(e.target.value);
                setSimpackRemarks(simpackRemarksFor(e.target.value));
              }}
              className={`${INPUT} text-xs`}
            >
              {SIMPACK_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
            <textarea
              value={simpackRemarks}
              onChange={(e) => setSimpackRemarks(e.target.value)}
              rows={3}
              aria-label="SIMPACK remarks"
              className={`${INPUT} mt-2 resize-y text-xs leading-relaxed`}
            />
          </div>
        )}

        {isMobiDuo && (
          <div className="mobi-duo-panel flex flex-col gap-3 rounded-xl border border-border bg-secondary px-3 py-2.5">
            <div>
              <p className="mb-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                Note Mode
              </p>
              <WorkspacePills
                options={MOBI_DUO_MODES}
                value={duoMode}
                onChange={setDuoMode}
                className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <WorkspaceField label="Apply Mobi Duo Plan With">
                <input
                  type="text"
                  value={duoApplyWith}
                  onChange={(e) => setDuoApplyWith(e.target.value)}
                  placeholder="Existing line or plan"
                  className={`${INPUT} text-xs`}
                />
              </WorkspaceField>
              <WorkspaceField label="New Mobi MSISDN">
                <input
                  type="text"
                  value={duoMsisdn}
                  onChange={(e) => setDuoMsisdn(e.target.value)}
                  placeholder="New number"
                  className={`${INPUT} text-xs`}
                />
              </WorkspaceField>
              <WorkspaceField label="Mobi Sub ID">
                <input
                  type="text"
                  value={duoSubId}
                  onChange={(e) => setDuoSubId(e.target.value)}
                  placeholder="Sub ID"
                  className={`${INPUT} text-xs`}
                />
              </WorkspaceField>
              <WorkspaceField label="Plan Tier">
                <input
                  type="text"
                  value={duoPlanTier}
                  onChange={(e) => setDuoPlanTier(e.target.value)}
                  placeholder="e.g. 30"
                  className={`${INPUT} text-xs`}
                />
              </WorkspaceField>
            </div>
          </div>
        )}

        {plan !== "simpack" && (
          <WorkspaceField label="Telesales Agent">
            <select
              value={agent}
              onChange={(e) => setAgent(e.target.value)}
              className={`${INPUT} text-xs`}
            >
              <option value="">SELECT AGENT</option>
              {CRM_AGENTS.map((name) => (
                <option key={name} value={name}>
                  {name.toUpperCase()}
                </option>
              ))}
            </select>
          </WorkspaceField>
        )}

        {plan === "mobi" && !isPortIn && !isMobiBiz && !isMobiDuo && (
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-secondary px-3 py-2.5">
            <input
              type="checkbox"
              checked={includeMigration}
              onChange={(e) => setIncludeMigration(e.target.checked)}
              className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary"
            />
            <span className="text-[11px] font-semibold leading-snug text-secondary-foreground">
              Include Easi Migration Credit Terms
            </span>
          </label>
        )}
      </div>

      <div className={CARD}>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            Note Preview
          </p>
          <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Editable
          </span>
        </div>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck={false}
          aria-label="Editable CRM note preview"
          className={PREVIEW}
        />
        <div className="mt-3">
          <CopyButton text={draft} />
        </div>
      </div>
    </div>
  );
}