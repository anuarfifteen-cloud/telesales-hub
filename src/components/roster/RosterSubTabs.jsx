import { CalendarDays, ClipboardCheck } from "lucide-react";
import { PILL_ACTIVE, PILL_IDLE } from "../workspace/workspaceStyles";

const TABS = [
  { key: "shifts", label: "Shifts", icon: CalendarDays },
  { key: "attendance", label: "Attendance", icon: ClipboardCheck },
];

/**
 * The Roster tab's own sub-tabs. Attendance always covers today, so while the
 * member browses another day's shifts its pill carries a quiet "Today only"
 * badge instead of pretending to follow the arrows.
 */
export default function RosterSubTabs({ section, onChange, todayOnly = false }) {
  return (
    <div className="flex gap-2">
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = section === key;
        const showBadge = key === "attendance" && todayOnly;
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
            {showBadge && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[8px] font-black uppercase tracking-[0.08em] ${
                  isActive
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                Today only
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}