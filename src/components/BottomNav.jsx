import { useEffect, useRef, useState } from "react";
import { CalendarDays, ClipboardList, Briefcase, Coins, UserCircle } from "lucide-react";

const BAR_HEIGHT = 64;
// The Workspace circle is only slightly raised: it rides 6px above the bar edge
// and its notch matches the circle's radius, so the two read as nearly level.
const BUTTON_SIZE = 40;
const BUTTON_RAISE = 6;
const NOTCH_RADIUS = BUTTON_SIZE / 2;
const PILL_RADIUS = BAR_HEIGHT / 2;

const LEFT_ITEMS = [
  { id: "booking", label: "Booking", icon: CalendarDays },
  { id: "roster", label: "Roster", icon: ClipboardList },
];

const RIGHT_ITEMS = [
  { id: "tokens", label: "Tokens", icon: Coins },
  { id: "profile", label: "Profile", icon: UserCircle },
];

/** The bar outline: a pill with a gentle central dip where the button sits. */
function barPath(width) {
  const w = Math.max(width, 280);
  const r = PILL_RADIUS;
  const n = NOTCH_RADIUS;
  const cx = w / 2;
  return [
    `M ${r} 0`,
    `H ${cx - n}`,
    `A ${n} ${n} 0 0 0 ${cx + n} 0`,
    `H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w} ${r}`,
    `V ${BAR_HEIGHT - r}`,
    `A ${r} ${r} 0 0 1 ${w - r} ${BAR_HEIGHT}`,
    `H ${r}`,
    `A ${r} ${r} 0 0 1 0 ${BAR_HEIGHT - r}`,
    `V ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    "Z",
  ].join(" ");
}

/** Fixed bottom navigation: pill bar with a nearly level centre Workspace button. */
export default function BottomNav({ activeTab, onChange, unreadMessageCount = 0 }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(480);

  // The dip must stay circular at every width, so the path is measured, not stretched.
  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const measure = () => setWidth(node.getBoundingClientRect().width || 480);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const renderItem = ({ id, label, icon: Icon }) => {
    const isActive = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onChange(id)}
        aria-current={isActive ? "page" : undefined}
        className={`relative flex flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 transition-all ${
          isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground"
        }`}
      >
        <Icon className="h-[18px] w-[18px]" />
        <span className="text-[9px] font-semibold tracking-wide">{label}</span>
        {id === "profile" && unreadMessageCount > 0 && (
          <span className="absolute right-1.5 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadMessageCount}
          </span>
        )}
      </button>
    );
  };

  const workspaceActive = activeTab === "workspace";

  return (
    <nav className="pointer-events-none fixed bottom-6 left-0 right-0 z-20 flex justify-center px-3">
      <div
        ref={wrapRef}
        className="pointer-events-auto relative w-full max-w-[480px]"
        style={{ height: BAR_HEIGHT }}
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${width} ${BAR_HEIGHT}`}
          aria-hidden="true"
          style={{ filter: "drop-shadow(0 6px 18px rgba(15, 23, 42, 0.10))" }}
        >
          <path
            d={barPath(width)}
            fill="hsl(var(--card))"
            fillOpacity="0.97"
            stroke="hsl(var(--border))"
            strokeWidth="1"
          />
        </svg>

        <div className="relative grid h-full grid-cols-[1fr_1fr_64px_1fr_1fr] items-center px-1">
          {LEFT_ITEMS.map(renderItem)}

          <button
            type="button"
            onClick={() => onChange("workspace")}
            aria-current={workspaceActive ? "page" : undefined}
            className="relative h-full w-full rounded-full focus-visible:outline-none"
          >
            <span
              style={{
                top: -BUTTON_RAISE,
                height: BUTTON_SIZE,
                width: BUTTON_SIZE,
              }}
              className={`absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white ring-2 ring-card transition-transform active:scale-95 ${
                workspaceActive
                  ? "shadow-[0_4px_14px_-2px_rgba(99,102,241,0.65)]"
                  : "shadow-[0_3px_10px_-3px_rgba(99,102,241,0.5)]"
              }`}
            >
              <Briefcase className="h-5 w-5" />
            </span>
            <span
              className={`absolute bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-semibold tracking-wide transition-colors ${
                workspaceActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Workspace
            </span>
          </button>

          {RIGHT_ITEMS.map(renderItem)}
        </div>
      </div>
    </nav>
  );
}