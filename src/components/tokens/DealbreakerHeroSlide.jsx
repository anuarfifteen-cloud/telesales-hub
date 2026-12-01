import { CLOSER_BG } from "@/lib/closerTheme";

/** Second hero slide: the original Dealbreaker banner, unchanged. */
export default function DealbreakerHeroSlide({ onPlay }) {
  return (
    <div className="dealbreaker-hero relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950">
      <img
        src={CLOSER_BG}
        alt=""
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: "12% 32%" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(10,38,34,0.45) 0%, rgba(11,42,37,0.9) 52%, #0b2a25 100%)",
        }}
      />
      <div className="relative flex min-h-[118px] flex-col items-end justify-center gap-1 px-4 text-right">
        <span
          className="text-[9px] font-black uppercase tracking-[0.18em]"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          New Release
        </span>
        <span
          className="text-[19px] font-black uppercase leading-none tracking-wide"
          style={{ color: "#f7c25a" }}
        >
          Dealbreaker
        </span>
        <span className="text-[10px] font-semibold" style={{ color: "rgba(255,255,255,0.78)" }}>
          Take the Deal. Or Risk It All!
        </span>
        <button
          type="button"
          onClick={onPlay}
          className="mt-1.5 inline-flex items-center rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-colors"
          style={{ background: "linear-gradient(90deg, #fecf6a 0%, #d4a34b 100%)", color: "#3a2405" }}
        >
          Play Now
        </button>
      </div>
    </div>
  );
}