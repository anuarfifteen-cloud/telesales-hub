import { CalendarDays, ClipboardCheck } from "lucide-react";
import { PILL_ACTIVE, PILL_IDLE } from "../workspace/workspaceStyles";

const TABS = [
  { key: "shifts", label: "Shifts", icon: CalendarDays },
  { key: "attendance", label: "Attendance", icon: ClipboardCheck },
];

/**
 * The Roster tab's own sub-tabs. The labels never change: Attendance always
 * covers today, whatever day the arrows are showing.
 */
export default function RosterSubTabs({ section, onChange }) {
  return (
    <div className="flex gap-2">
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = section === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={isActive}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-[10px] font-extrabold leading-tight transition active:scale-[0.98] sm:text-[11px] ${
              isActive ? PILL_ACTIVE : PILL_IDLE
            }`}
          >
            <Icon size={13} strokeWidth={2.6} />
            {label}
          </button>
        );
      })}
    </div>
  );
}