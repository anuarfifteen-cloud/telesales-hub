import MiniChipIcon from "@/components/casino21/MiniChipIcon";
import { DIAMOND_IMG } from "@/lib/currencyIcons";

/**
 * Prize-only Top 3 podium for the monthly Derby.
 * It shows what each finishing place pays — never who is currently sitting
 * there — so nothing on it can read as a provisional winner.
 *
 * The frame uses the active theme's own tokens (card, border, muted text) so it
 * follows every theme, while each medal keeps its own metallic finish and a
 * fixed dark label colour. The medal radii are arbitrary values on purpose:
 * theme overrides target the named rounded-* utilities, so this way the gold,
 * silver and bronze finishes stay crisp in Royal Batik, Gamer and every other
 * theme instead of being repainted.
 */
const PRIZES = [
  {
    place: 2,
    amount: "500",
    unit: "CHIPS",
    currency: "chips",
    height: "h-[46px]",
    medal:
      "border-[#b6c0cd] bg-gradient-to-b from-[#ffffff] to-[#dbe2ea] text-[#33404f] shadow-[0_6px_14px_-8px_rgba(51,64,79,0.8)]",
    pedestal: "border-[#9aa6b5] bg-gradient-to-b from-[#e3e9f0] to-[#b3bfcd] text-[#2f3a48]",
  },
  {
    place: 1,
    amount: "3",
    unit: "DIAMONDS",
    currency: "diamond",
    height: "h-[70px]",
    medal:
      "border-[#d9a520] bg-gradient-to-b from-[#fff8dc] via-[#ffe9a3] to-[#e9b949] text-[#4a3300] shadow-[0_8px_18px_-8px_rgba(217,165,32,0.95)]",
    pedestal: "border-[#c08f16] bg-gradient-to-b from-[#f4cf6a] to-[#c99a2a] text-[#3d2a00]",
  },
  {
    place: 3,
    amount: "100",
    unit: "CHIPS",
    currency: "chips",
    height: "h-[38px]",
    medal:
      "border-[#c28455] bg-gradient-to-b from-[#ffe8d2] to-[#e2a675] text-[#4a2a12] shadow-[0_6px_14px_-8px_rgba(150,90,45,0.8)]",
    pedestal: "border-[#a96f3f] bg-gradient-to-b from-[#e8b183] to-[#c1875a] text-[#3d2210]",
  },
];

/** The exact Diamond image and Chip icon the app's currency balances use. */
function CurrencyIcon({ currency }) {
  if (currency === "diamond") {
    return <img src={DIAMOND_IMG} alt="" className="h-[17px] w-[17px] flex-shrink-0 object-contain" />;
  }
  return <MiniChipIcon size={16} />;
}

export default function DerbyPrizePodium() {
  return (
    <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
          Top 3 prizes
        </p>
        <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-muted-foreground">
          Monthly
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-3 items-end gap-2">
        {PRIZES.map(({ place, amount, unit, currency, height, medal, pedestal }) => (
          <div key={place} className="flex flex-col items-center">
            <div className={`relative w-full overflow-hidden rounded-[14px] border px-1.5 py-2 text-center ${medal}`}>
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/55 via-white/10 to-transparent" />
              <span className="relative flex items-center justify-center gap-1">
                <CurrencyIcon currency={currency} />
                <span className="text-[15px] font-black leading-none tabular-nums">{amount}</span>
              </span>
              <span className="relative mt-1 block text-[7.5px] font-black uppercase tracking-[0.1em]">
                {unit}
              </span>
            </div>

            <div
              className={`mt-1.5 flex w-full items-start justify-center rounded-t-[10px] border-x border-t pt-1.5 ${height} ${pedestal}`}
            >
              <span className="text-[16px] font-black leading-none tabular-nums">{place}</span>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-2.5 text-[10px] font-semibold leading-snug text-muted-foreground">
        Prizes are paid to the Top 3 once the month&apos;s last race finishes.
      </p>
    </div>
  );
}