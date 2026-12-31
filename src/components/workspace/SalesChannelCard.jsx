import {
  POP_UP_CHANNEL,
  POP_UP_LOCATIONS,
  PORT_IN_TELCOS,
  SALES_CHANNELS,
} from "@/lib/workspaceTemplates";
import WorkspacePills from "./WorkspacePills";
import { CARD, INPUT } from "./workspaceStyles";

const LABEL = "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** CRM Notes: where the order came from, how it was registered, and its port in. */
export default function SalesChannelCard({
  salesChannel,
  onSalesChannelChange,
  popUpLocation,
  onPopUpLocationChange,
  popUpCustom,
  onPopUpCustomChange,
  registrationOptions,
  registrationType,
  onRegistrationTypeChange,
  isPortIn,
  portInTelco,
  onPortInTelcoChange,
}) {
  return (
    <div className={CARD}>
      <p className={LABEL}>Sales Channel</p>
      <WorkspacePills
        options={SALES_CHANNELS.map((channel) => ({ key: channel, label: channel }))}
        value={salesChannel}
        onChange={onSalesChannelChange}
        // Stacked full-width on mobile, two even columns on desktop.
        className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
      />

      {salesChannel === POP_UP_CHANNEL && (
        <div className="mt-3">
          <p className={LABEL}>Pop-Up Location</p>
          <select
            value={popUpLocation}
            onChange={(e) => onPopUpLocationChange(e.target.value)}
            className={`${INPUT} text-xs`}
          >
            {POP_UP_LOCATIONS.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>

          {popUpLocation === POP_UP_LOCATIONS[4] && (
            <input
              type="text"
              value={popUpCustom}
              onChange={(e) => onPopUpCustomChange(e.target.value)}
              placeholder="Type the pop-up location"
              className={`${INPUT} mt-2 text-xs`}
            />
          )}
        </div>
      )}

      <div className="mt-3 border-t border-border pt-3">
        <p className={LABEL}>Registration Type</p>
        <WorkspacePills
          options={registrationOptions}
          value={registrationType}
          onChange={onRegistrationTypeChange}
        />
      </div>

      {isPortIn && (
        <div className="mt-3">
          <p className={LABEL}>Port In From</p>
          <WorkspacePills
            options={PORT_IN_TELCOS.map((telco) => ({ key: telco, label: telco }))}
            value={portInTelco}
            onChange={onPortInTelcoChange}
          />
        </div>
      )}
    </div>
  );
}