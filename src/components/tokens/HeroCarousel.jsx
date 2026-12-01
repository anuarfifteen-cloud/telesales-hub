import { useEffect, useState } from "react";

const SLIDE_MS = 5000;

/**
 * Auto-advancing hero carousel for the Arcade tab. Slides cycle every 5 seconds
 * and can also be picked with the dots at the bottom centre.
 */
export default function HeroCarousel({ slides }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (count < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, nonce, count]);

  const active = slides[index] || slides[0];
  if (!active) return null;

  const pick = (i) => {
    setIndex(i);
    setNonce((n) => n + 1);
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl"
      style={{ boxShadow: "0 16px 32px -14px rgba(12, 47, 42, 0.8)" }}
    >
      <div key={`${active.key}-${nonce}-${index}`} className="hero-slide-fade">
        {active.node}
      </div>

      {count > 1 && (
        <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/25 px-2 py-1">
          {slides.map((slide, i) => (
            <button
              key={slide.key}
              type="button"
              onClick={() => pick(i)}
              aria-label={`Show ${slide.label} slide`}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "w-4 bg-[#f7c25a]" : "w-1.5 bg-white/45 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}