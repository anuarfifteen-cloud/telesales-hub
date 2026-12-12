import { Info } from "lucide-react";
import { AGENT_CHANNEL_OPTIONS, SALES_AGENTS } from "@/lib/dailySalesReport";
import { INPUT } from "../workspaceStyles";
import WorkspaceField from "../WorkspaceField";

const SELECT = `${INPUT} sales-select sales-input text-xs`;

/** Agent scope. A named agent can only be read on Inbound and Outbound. */
export default function SalesFilterAgent({
  agent,
  onAgentChange,
  agentChannel,
  onAgentChannelChange,
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <WorkspaceField label="Agent">
        <select
          value={agent}
          onChange={(e) => onAgentChange(e.target.value)}
          className={SELECT}
        >
          <option value="all">All Agents</option>
          {SALES_AGENTS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </WorkspaceField>

      {agent !== "all" && (
        <>
          <WorkspaceField label="Agent Channel">
            <select
              value={agentChannel}
              onChange={(e) => onAgentChannelChange(e.target.value)}
              className={SELECT}
            >
              {AGENT_CHANNEL_OPTIONS.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </WorkspaceField>

          <p className="sales-badge flex items-start gap-1.5 rounded-xl border border-border bg-secondary px-2.5 py-1.5 text-[10px] font-semibold leading-snug text-secondary-foreground">
            <Info size={12} strokeWidth={2.8} className="mt-0.5 flex-shrink-0" />
            Online Order is excluded from agent sales.
          </p>
        </>
      )}
    </div>
  );
}