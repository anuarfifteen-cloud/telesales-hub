import { useState } from "react";
import { ClipboardList, NotebookPen, TrendingUp, Ticket } from "lucide-react";
import CrmNoteBuilder from "./CrmNoteBuilder";
import BcaeTickets from "./BcaeTickets";
import RegistrationGuide from "./RegistrationGuide";
import DailySalesReport from "./sales/DailySalesReport";
import { PILL_ACTIVE, PILL_IDLE } from "./workspaceStyles";

const TABS = [
  { key: "crm", label: "CRM Notes", icon: NotebookPen },
  { key: "bcae", label: "BCAE Tickets", icon: Ticket },
  { key: "guide", label: "Registration Guide", icon: ClipboardList },
  { key: "sales", label: "Sales Report", icon: TrendingUp },
];

/** Workspace tab: its own sub-tab header in place of the Tokens pills. */
export default function WorkspaceView() {
  // Workspace opens straight into CRM Notes, which itself defaults to the
  // SIMPACK plan. This view unmounts when another bottom tab is opened, so every
  // visit starts here again; the other sub-tabs stay one tap away.
  const [tab, setTab] = useState("crm");

  return (
    <div className="flex flex-col gap-3 pb-28">
      <div className="sticky top-14 z-20 -mx-4 -mt-3 border-b border-border bg-card/95 px-4 pb-2.5 pt-3 backdrop-blur-md">
        <div className="flex gap-2">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                aria-pressed={isActive}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-center text-[10px] font-extrabold leading-tight transition active:scale-[0.98] sm:text-[11px] ${
                  isActive ? PILL_ACTIVE : PILL_IDLE
                }`}
              >
                <Icon size={13} strokeWidth={2.6} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "crm" && <CrmNoteBuilder />}
      {tab === "bcae" && <BcaeTickets />}
      {tab === "guide" && <RegistrationGuide />}
      {tab === "sales" && <DailySalesReport />}
    </div>
  );
}