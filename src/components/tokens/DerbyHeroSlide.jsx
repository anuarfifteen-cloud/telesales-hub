/** Daily Derby hero artwork (public storage). */
export const DERBY_HERO_BG =
  "https://base44.app/api/apps/6a02849f1b6bb0b71bf23993/files/mp/public/6a02849f1b6bb0b71bf23993/43383bafc0dc082927f19a9fce9d20ae_derby_hero.jpg";

/** First hero slide: the daily horse race, with the CTA on the right. */
export default function DerbyHeroSlide({ onPlay }) {
  return (
    <div className="relative overflow-hidden" style={{ background: "#07201a" }}>
      <img
        src={DERBY_HERO_BG}
        alt=""
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: "38% 48%" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(6,26,20,0.12) 0%, rgba(7,32,25,0.76) 48%, #07201a 100%)",
        }}
      />
      <div className="relative flex min-h-[118px] flex-col items-end justify-center gap-1 px-4 text-right">
        <span
          className="text-[9px] font-black uppercase tracking-[0.18em]"
          style={{ color: "#f0d79a" }}
        >
          Daily Derby • 12:00 PM
        </span>
        <span
          className="text-[19px] font-black uppercase leading-none tracking-wide"
          style={{ color: "#f7c25a" }}
        >
          Horse Betting
        </span>
        <span className="text-[10px] font-semibold" style={{ color: "rgba(255,255,255,0.8)" }}>
          Place your bet. One race, one daily winner!
        </span>
        <button
          type="button"
          onClick={onPlay}
          className="group mt-1.5 inline-flex items-center rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-colors"
          style={{ background: "linear-gradient(90deg, #ffe066 0%, #f7c25a 100%)", color: "#3a2405" }}
        >
          <span className="group-hover:hidden">Bet Now</span>
          <span className="hidden group-hover:inline">Enter Derby</span>
        </button>
      </div>
    </div>
  );
}