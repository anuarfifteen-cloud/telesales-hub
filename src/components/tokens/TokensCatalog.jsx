import {
  Trophy,
  Ticket,
  Zap,
  Bird,
  Gem,
  Timer,
  Spade,
  Briefcase,
  Sword,
  Coins,
  Gift,
} from "lucide-react";
import CatalogTile from "./CatalogTile";
import CatalogSection from "./CatalogSection";
import HeroCarousel from "./HeroCarousel";
import DerbyHeroSlide from "./DerbyHeroSlide";
import DealbreakerHeroSlide from "./DealbreakerHeroSlide";
import MiniChipIcon from "@/components/casino21/MiniChipIcon";

// Gold token icon — the same artwork the wallet pill shows beside TOKENS.
const TOKEN_IMG =
  "https://media.base44.com/images/public/6a02849f1b6bb0b71bf23993/b280e3d1b_44c1b0077_tokens.png";

/** Heading shown above an opened destination. */
export const GAME_TITLES = {
  milestones: "Milestones",
  vip: "VIP Pass",
  blindvoucher: "Blind Voucher",
  coinflip: "Coin Flip",
  perfect10: "Perfect 10",
  supertap: "Super Tap",
  flappy: "Flappy Token",
  diamondsmash: "Diamond Smash",
  ninja: "Ninja Slice",
  scratchcard: "Scratch Card",
  blackjack21: "Blackjack 21",
  horseracing: "Horse Betting",
  closer: "Dealbreaker",
};

export default function TokensCatalog({ onOpen, ninjaEnabled, scratchAccess, horseAccess }) {
  const tournaments = [
    {
      key: "diamondsmash",
      name: "Diamond Smash",
      sub: "Season leaderboard",
      cost: "Free Play",
      icon: Gem,
      from: "#5b1765",
      to: "#2c0a33",
    },
    ninjaEnabled && {
      key: "ninja",
      name: "Ninja Slice",
      sub: "Season leaderboard",
      cost: "Free Play",
      icon: Sword,
      from: "#3b1d63",
      to: "#1b0f31",
    },
    {
      key: "supertap",
      name: "Super Tap",
      sub: "Season leaderboard",
      cost: "Free Play",
      icon: Zap,
      from: "#15346b",
      to: "#0a1a38",
    },
    {
      key: "flappy",
      name: "Flappy Token",
      sub: "Season leaderboard",
      cost: "Free Play",
      icon: Bird,
      from: "#0d5a54",
      to: "#06302d",
    },
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-5 pb-2">
      {/* Auto-sliding hero: Daily Derby first, then Dealbreaker */}
      <HeroCarousel
        slides={[
          horseAccess && {
            key: "derby",
            label: "Horse Betting",
            node: <DerbyHeroSlide onPlay={() => onOpen("horseracing")} />,
          },
          {
            key: "closer",
            label: "Dealbreaker",
            node: <DealbreakerHeroSlide onPlay={() => onOpen("closer")} />,
          },
        ].filter(Boolean)}
      />

      {/* Monthly tournaments */}
      <CatalogSection
        title="Monthly Tournaments"
        right="📅 Monthly deadline"
      >
        {tournaments.map((t) => (
          <CatalogTile key={t.key} {...t} onClick={() => onOpen(t.key)} />
        ))}
      </CatalogSection>

      {/* Chip arcade */}
      <CatalogSection
        title="Chip Arcade"
        right="Chips required"
        rightIcon={<MiniChipIcon size={10} />}
      >
        <CatalogTile
          name="Dealbreaker"
          sub="3 seats a day"
          cost="100 Chips"
          icon={Briefcase}
          from="#14453c"
          to="#071e1a"
          onClick={() => onOpen("closer")}
        />
        <CatalogTile
          name="Blackjack 21"
          sub="Beat the dealer"
          cost="5+ Chips"
          icon={Spade}
          from="#0f4a36"
          to="#04231a"
          onClick={() => onOpen("blackjack21")}
        />
        {horseAccess ? (
          <CatalogTile
            name="Horse Betting"
            sub="Today's race"
            cost="10+ Chips"
            icon={Trophy}
            from="#5a3a1c"
            to="#2a1a0b"
            onClick={() => onOpen("horseracing")}
          />
        ) : null}
      </CatalogSection>

      {/* Instant play */}
      <CatalogSection
        title="Instant Play"
        right="Tokens only"
        rightIcon={<img src={TOKEN_IMG} alt="" className="h-3 w-3 object-contain" />}
      >
        {scratchAccess ? (
          <CatalogTile
            name="Scratch Card"
            sub="Three symbols win"
            cost="5 Tokens"
            icon={Ticket}
            from="#7a4a10"
            to="#38200a"
            onClick={() => onOpen("scratchcard")}
          />
        ) : null}
        <CatalogTile
          name="Blind Voucher"
          sub="Mystery reward"
          cost="2 Tokens"
          icon={Gift}
          from="#4a2a6b"
          to="#1d0f2e"
          onClick={() => onOpen("blindvoucher")}
        />
        <CatalogTile
          name="Coin Flip"
          sub="Double or nothing"
          cost="1+ Tokens"
          icon={Coins}
          from="#8a5a12"
          to="#3d2606"
          onClick={() => onOpen("coinflip")}
        />
        <CatalogTile
          name="Perfect 10"
          sub="Timing challenge"
          cost="1 Token"
          icon={Timer}
          from="#2b2f7a"
          to="#12142f"
          onClick={() => onOpen("perfect10")}
        />
      </CatalogSection>
    </div>
  );
}