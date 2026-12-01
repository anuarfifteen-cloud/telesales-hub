import { CLOSER_BG } from "@/lib/closerTheme";
import { DERBY_HERO_BG } from "@/components/tokens/DerbyHeroSlide";

/**
 * Arcade artwork that must be in the browser cache before the Tokens tab opens.
 * The hero carousel's two banners are the only photographic assets on that tab —
 * every other tile is a gradient — so they are warmed up on app mount.
 */
const ARCADE_ART = [DERBY_HERO_BG, CLOSER_BG];

let started = false;

export function preloadArcadeArt() {
  if (started || typeof window === "undefined") return;
  started = true;
  ARCADE_ART.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}