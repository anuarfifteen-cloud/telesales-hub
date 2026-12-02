import { useEffect, useRef, useState } from "react";
import { CalendarDays, ClipboardList, Briefcase, Coins, UserCircle } from "lucide-react";

const BAR_HEIGHT = 64;
const NOTCH_RADIUS = 34;
const PILL_RADIUS = BAR_HEIGHT / 2;
const BUTTON_SIZE = 60;
// The Workspace button is lifted so it rides above the notch, half clear of the bar.
const BUTTON_LIFT = -(BUTTON_SIZE / 2) - 2;

const LEFT_ITEMS = [
  { id: "booking", label: "Booking", icon: CalendarDays },
  { id: "roster", label: "Roster", icon: ClipboardList },
];

const RIGHT_ITEMS = [
  { id: "tokens", label: "Tokens", icon: Coins },
  { id: "profile", label: "Profile", icon: UserCircle },
];

/** The bar outline: a pill whose top edge dips into a smooth central notch. */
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

/** Just the notch arc, stroked on its own so the cutout can carry a soft glow. */
function notchPath(width) {
  const w = Math.max(width, 280);
  const cx = w / 2;
  return `M ${cx - NOTCH_RADIUS} 0 A ${NOTCH_RADIUS} ${NOTCH_RADIUS} 0 0 0 ${cx + NOTCH_RADIUS} 0`;
}

/** Fixed bottom navigation: floating pill with a notched centre Workspace button. */
export default function BottomNav({ activeTab, onChange, unreadMessageCount = 0 }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(480);

  // The notch must stay circular at every width, so the path is measured, not stretched.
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
          style={{ filter: "drop-shadow(0 10px 22px rgba(15, 23, 42, 0.16))" }}
        >
          <path
            d={barPath(width)}
            fill="hsl(var(--card))"
            fillOpacity="0.97"
            stroke="hsl(var(--border))"
            strokeWidth="1"
          />
          <path
            d={notchPath(width)}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary) / 0.55))" }}
          />
        </svg>

        <div className="relative grid h-full grid-cols-[1fr_1fr_76px_1fr_1fr] items-center px-1">
          {LEFT_ITEMS.map(renderItem)}
          <div aria-hidden="true" />
          {RIGHT_ITEMS.map(renderItem)}
        </div>

        <button
          type="button"
          onClick={() => onChange("workspace")}
          aria-label="Workspace"
          aria-current={activeTab === "workspace" ? "page" : undefined}
          style={{ top: BUTTON_LIFT, height: BUTTON_SIZE, width: BUTTON_SIZE }}
          className={`absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white ring-4 ring-card transition-transform active:scale-95 ${
            activeTab === "workspace"
              ? "shadow-[0_12px_28px_-6px_rgba(99,102,241,0.85),0_0_0_3px_rgba(129,140,248,0.35)]"
              : "shadow-[0_10px_22px_-8px_rgba(99,102,241,0.7)]"
          }`}
        >
          <Briefcase className="h-6 w-6" />
        </button>
      </div>
    </nav>
  );
}