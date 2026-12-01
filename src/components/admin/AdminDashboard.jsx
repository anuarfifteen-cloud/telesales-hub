import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Upload, CheckCircle, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { EMPLOYEE_MAP } from "@/lib/employeeMap";
import { toast } from "sonner";
import AdminDailyQuizTab from "./AdminDailyQuizTab";
import AdminSpinLogs from "./AdminSpinLogs";
import AdminSuperTap from "./AdminSuperTap";
import AdminFlappyToken from "./AdminFlappyToken";
import AdminGameHistory from "./AdminGameHistory";
import AdminTokenAuditLog from "./AdminTokenAuditLog";
import TokenShopSettings from "./TokenShopSettings";
import ThemeShopSettings from "./ThemeShopSettings";
import QuizMaintenanceToggle from "./QuizMaintenanceToggle";
import AdminGiftVoucherGen from "./AdminGiftVoucherGen";
import AdminCoinFlipLogs from "./AdminCoinFlipLogs";
import AdminDiamondSmash from "./AdminDiamondSmash";
import AdminNinjaSlice from "./AdminNinjaSlice";
import AdminScratchCardSettings from "./AdminScratchCardSettings";
import AdminScratchCardHistory from "./AdminScratchCardHistory";
import AdminVoucherLog from "./AdminVoucherLog";
import AdminTaxEngine from "./AdminTaxEngine";
import AdminVaultHoldings from "./AdminVaultHoldings";
import AdminCasinoEconomy from "./AdminCasinoEconomy";
import AdminMilestoneSeasonControl from "./AdminMilestoneSeasonControl";
import AdminMysteryCardHistory from "./AdminMysteryCardHistory";
import AdminDailyMissions from "./AdminDailyMissions";
import AdminPlayerChipHistory from "./AdminPlayerChipHistory";
import AdminHorseBettingRecovery from "./AdminHorseBettingRecovery";
import AdminDerbyClaims from "./AdminDerbyClaims";

const LIVE_FEED_KEY = "liveFeedEnabled";

/**
 * Parses a CSV file into RosterDatabase records.
 * Expected CSV columns (case-insensitive): Date, ShiftType, EmployeeNumber, DailyTask
 */
function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) throw new Error("CSV has no data rows.");

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/\s+/g, ""));

  const idxDate     = headers.findIndex((h) => h.includes("date"));
  const idxShift    = headers.findIndex((h) => h.includes("shift"));
  const idxEmpNum   = headers.findIndex((h) => h.includes("employee") && h.includes("num") || h === "employeenumber" || h === "empno" || h === "emp#" || h === "no");
  const idxTask     = headers.findIndex((h) => h.includes("task") || h.includes("daily"));

  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    if (cols.every((c) => !c)) continue; // skip blank rows

    const rawDate   = idxDate  >= 0 ? cols[idxDate]   : "";
    const rawShift  = idxShift >= 0 ? cols[idxShift]  : "";
    const rawEmpNum = idxEmpNum >= 0 ? cols[idxEmpNum] : "";
    const rawTask   = idxTask  >= 0 ? cols[idxTask]   : "";

    const empNum = parseInt(rawEmpNum, 10);
    const empName = EMPLOYEE_MAP[empNum] || `Employee ${empNum}`;

    // Normalise shift value
    const shiftUpper = rawShift.trim().toUpperCase();
    const shiftType = ["AM", "PM", "OFF"].includes(shiftUpper)
      ? shiftUpper === "OFF" ? "Off" : shiftUpper
      : rawShift || "AM";

    records.push({
      date: rawDate,
      shift_type: shiftType,
      employee_number: isNaN(empNum) ? 0 : empNum,
      employee_name: empName,
      daily_task: rawTask || "",
    });
  }

  return records;
}

export default function AdminDashboard({ onBack }) {
  const [activeTab, setActiveTab] = useState("general");
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);
  const fileInputRef = useRef(null);
  const [liveFeedEnabled, setLiveFeedEnabled] = useState(
    () => localStorage.getItem(LIVE_FEED_KEY) !== "false"
  );
  const [syncingDirectory, setSyncingDirectory] = useState(false);
  const [settingsId, setSettingsId] = useState(null);
  const [voucherFeedEnabled, setVoucherFeedEnabled] = useState(true);
  const [ninjaEnabled, setNinjaEnabled] = useState(true);
  const [horseBettingEnabled, setHorseBettingEnabled] = useState(false);
  const [onlineBlackjackEnabled, setOnlineBlackjackEnabled] = useState(true);
  const [mysteryCardsEnabled, setMysteryCardsEnabled] = useState(true);
  const [showForceResetConfirm, setShowForceResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    base44.entities.AppSettings.list().then(rows => {
      const s = rows[0];
      if (s) {
        setSettingsId(s.id);
        setVoucherFeedEnabled(s.voucher_feed_enabled !== false);
        setNinjaEnabled(s.ninja_enabled !== false);
        setHorseBettingEnabled(s.horse_betting_enabled === true);
        setOnlineBlackjackEnabled(s.online_blackjack_enabled !== false);
        setMysteryCardsEnabled(s.mystery_cards_enabled !== false);
      }
    });
  }, []);

  const handleToggleMysteryCards = async (val) => {
    setMysteryCardsEnabled(val);
    const payload = { mystery_cards_enabled: val };
    if (settingsId) {
      await base44.entities.AppSettings.update(settingsId, payload);
    } else {
      const created = await base44.entities.AppSettings.create(payload);
      setSettingsId(created.id);
    }
    toast.success(val ? "Mystery Cards enabled." : "Mystery Cards disabled app-wide.");
  };

  const handleToggleVoucherFeed = async (val) => {
    setVoucherFeedEnabled(val);
    const payload = { voucher_feed_enabled: val };
    if (settingsId) {
      await base44.entities.AppSettings.update(settingsId, payload);
    } else {
      const created = await base44.entities.AppSettings.create(payload);
      setSettingsId(created.id);
    }
    toast.success(val ? "Voucher Live Feed enabled." : "Voucher Live Feed disabled.");
  };

  const handleToggleNinja = async (val) => {
    setNinjaEnabled(val);
    const payload = { ninja_enabled: val };
    if (settingsId) {
      await base44.entities.AppSettings.update(settingsId, payload);
    } else {
      const created = await base44.entities.AppSettings.create(payload);
      setSettingsId(created.id);
    }
    toast.success(val ? "Ninja Token enabled." : "Ninja Token hidden from players.");
  };

  const handleToggleHorseBetting = async (val) => {
    setHorseBettingEnabled(val);
    const payload = { horse_betting_enabled: val };
    if (settingsId) {
      await base44.entities.AppSettings.update(settingsId, payload);
    } else {
      const created = await base44.entities.AppSettings.create(payload);
      setSettingsId(created.id);
    }
    toast.success(val ? "Horse Betting visible to all players." : "Horse Betting hidden from players (admins only).");
  };

  const handleToggleOnlineBlackjack = async (val) => {
    setOnlineBlackjackEnabled(val);
    const payload = { online_blackjack_enabled: val };
    if (settingsId) {
      await base44.entities.AppSettings.update(settingsId, payload);
    } else {
      const created = await base44.entities.AppSettings.create(payload);
      setSettingsId(created.id);
    }
    if (!val) {
      // Clear the shared table so nobody stays seated while the mode is off.
      try {
        const page = await base44.entities.ActiveTable.filter({}, { limit: 10 });
        const tables = page.items || [];
        for (const t of tables) {
          await base44.entities.ActiveTable.update(t.id, {
            seats: Array.from({ length: 5 }, (_, i) => ({
              seat_id: i + 1, user_id: "", user_name: "", bet_chips: 0,
              cards: [], hand_value: 0, status: "empty", ready: false,
              auto_replay: false, last_activity: 0, last_seen: 0,
              payout_flag: "PENDING", payout_amount: 0, payout_claimed: false,
              replay_accept: null,
            })),
            deck: [], status: "waiting_for_bets", current_turn_seat: 1,
            betting_ends_at: 0, deal_at: 0, reveal_deadline: 0,
            common_wager: 0, total_pot: 0, next_action: null,
            round_id: `RND-${Math.floor(10000 + Math.random() * 89999)}`,
            host_user_id: "", host_lease_expires_at: 0,
            last_action_timestamp: Date.now(),
          });
        }
      } catch (e) { /* best-effort cleanup */ }
    }
    toast.success(val ? "Online Blackjack enabled." : "Online Blackjack under maintenance.");
  };

  const handleForceResetTable = async () => {
    setResetting(true);
    try {
      const page = await base44.entities.ActiveTable.filter({}, { limit: 10 });
      const tables = page.items || [];
      let refundCount = 0;
      for (const t of tables) {
        // 1. Refund active wagers: credit each seated player's casinoChips.
        const seats = Array.isArray(t.seats) ? t.seats : [];
        for (const seat of seats) {
          if (seat.user_id && Number(seat.bet_chips) > 0 && seat.payout_flag === "PENDING") {
            try {
              const u = await base44.entities.User.get(seat.user_id);
              const bal = Number(u?.casinoChips) || 0;
              await base44.entities.User.update(seat.user_id, {
                casinoChips: bal + Number(seat.bet_chips),
              });
              refundCount += 1;
            } catch (e) { /* best-effort refund */ }
          }
        }
        // 2. Invalidate the action queue: increment round_id and delete pending rows.
        const oldRound = t.round_id || "RND-0";
        const num = parseInt(String(oldRound).replace(/[^0-9]/g, ""), 10) || 0;
        const newRound = `RND-${num + 1}`;
        try {
          const actionsPage = await base44.entities.TableAction.filter(
            { table_id: t.id },
            { limit: 100 }
          );
          const actionList = actionsPage.items || actionsPage || [];
          for (const a of actionList) {
            try { await base44.entities.TableAction.delete(a.id); } catch (_) {}
          }
        } catch (e) { /* best-effort queue clear */ }
        // 3. Clear seats & state.
        await base44.entities.ActiveTable.update(t.id, {
          seats: Array.from({ length: 5 }, (_, i) => ({
            seat_id: i + 1, user_id: "", user_name: "", bet_chips: 0,
            cards: [], hand_value: 0, status: "empty", ready: false,
            auto_replay: false, last_activity: 0, last_seen: 0,
            payout_flag: "PENDING", payout_amount: 0, payout_claimed: false,
            replay_accept: null,
          })),
          deck: [],
          status: "waiting_for_bets",
          current_turn_seat: 1,
          betting_ends_at: 0,
          deal_at: 0,
          reveal_deadline: 0,
          replay_deadline: 0,
          common_wager: 0,
          total_pot: 0,
          next_action: null,
          round_id: newRound,
          host_user_id: "",
          host_lease_expires_at: 0,
          last_action_timestamp: Date.now(),
          admin_reset_at: Date.now(),
        });
      }
      toast.success(
        refundCount > 0
          ? `Table reset. ${refundCount} wager(s) refunded and all players ejected.`
          : "Table reset. All players ejected."
      );
    } catch (e) {
      toast.error("Reset failed: " + (e?.message || "Unknown error"));
    } finally {
      setResetting(false);
      setShowForceResetConfirm(false);
    }
  };

  const handleSyncDirectory = async () => {
    setSyncingDirectory(true);
    try {
      const [users, existing] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.ContactDirectory.list(),
      ]);
      const existingUserIds = new Set(existing.map((e) => e.user_id));
      const toAdd = users.filter((u) => !existingUserIds.has(u.id));
      if (toAdd.length === 0) {
        toast.success("Directory is already up to date.");
        return;
      }
      await base44.entities.ContactDirectory.bulkCreate(
        toAdd.map((u) => ({
          user_id: u.id,
          full_name: u.full_name || "",
          email: u.email || "",
          active: true,
        }))
      );
      toast.success(`✅ ${toAdd.length} user(s) added to Contact Directory!`);
    } catch (e) {
      toast.error("Sync failed: " + (e?.message || "Unknown error"));
    } finally {
      setSyncingDirectory(false);
    }
  };

  const handleToggleLiveFeed = (val) => {
    setLiveFeedEnabled(val);
    localStorage.setItem(LIVE_FEED_KEY, String(val));
    toast.success(val ? "Live Activity Feed enabled." : "Live Activity Feed disabled.");
  };

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith(".csv")) {
      toast.error("Please upload a valid .csv file.");
      return;
    }

    setUploading(true);
    setSuccess(false);

    const text = await file.text();
    const records = parseCsv(text);

    if (records.length === 0) {
      toast.error("No valid rows found in the CSV.");
      setUploading(false);
      return;
    }

    // Clear existing data for dates in this upload (sequentially to avoid rate limits)
    const uniqueDates = [...new Set(records.map((r) => r.date))];
    for (const d of uniqueDates) {
      const existing = await base44.entities.RosterDatabase.filter({ date: d });
      for (const e of existing) {
        try { await base44.entities.RosterDatabase.delete(e.id); } catch (_) {}
      }
    }

    // Bulk create in batches of 50
    const BATCH_SIZE = 50;
    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      await base44.entities.RosterDatabase.bulkCreate(records.slice(i, i + BATCH_SIZE));
    }

    setUploadedCount(records.length);
    setSuccess(true);
    setUploading(false);
    toast.success(`✅ ${records.length} roster entries uploaded successfully!`);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="min-h-screen bg-background font-inter">
      {/* Header */}
      <header className="bg-white sticky top-0 z-10" style={{ boxShadow: "0 1px 12px 0 rgba(0,0,0,0.08)" }}>
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="font-bold text-base text-slate-900">Admin Dashboard</h1>
        </div>
      </header>

      {/* Tab switcher */}
      <div className="max-w-2xl mx-auto px-4 pt-4 grid grid-cols-3 gap-2">
        {[{ id: "general", label: "⚙️ General" }, { id: "quiz", label: "🧠 Daily Quiz" }, { id: "spin", label: "🎡 Spin Logs" }, { id: "supertap", label: "⚡ Super Tap" }, { id: "flappy", label: "🐦 Flappy" }, { id: "gamehistory", label: "🏅 Game History" }, { id: "mysterycards", label: "🃏 Mystery Cards" }, { id: "missions", label: "🎯 Daily Missions" }, { id: "tokens", label: "🪙 Token Log" }, { id: "coinflip", label: "🪙 Coin Flip" }, { id: "diamond", label: "💎 Diamond" }, { id: "ninja", label: "🥷 Ninja Slice" }, { id: "scratch", label: "🎫 Scratch Card" }, { id: "vouchers", label: "🎟️ Vouchers" }, { id: "vault", label: "🏛️ TAP Vault" }, { id: "casino", label: "🎰 Casino" }, { id: "playerhistory", label: "🔎 Player History" }, { id: "horseracing", label: "🐎 Horse Betting" }].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full py-2 rounded-xl text-[11px] font-bold transition-all border text-center ${activeTab === tab.id ? "bg-primary text-primary-foreground border-primary shadow" : "bg-card text-muted-foreground border-border hover:bg-muted"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "quiz" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminDailyQuizTab />
        </main>
      )}

      {activeTab === "spin" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminSpinLogs />
        </main>
      )}

      {activeTab === "supertap" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminSuperTap />
        </main>
      )}

      {activeTab === "flappy" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminFlappyToken />
        </main>
      )}

      {activeTab === "gamehistory" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminGameHistory />
        </main>
      )}

      {activeTab === "tokens" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminTokenAuditLog />
        </main>
      )}

      {activeTab === "coinflip" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminCoinFlipLogs />
        </main>
      )}

      {activeTab === "diamond" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminDiamondSmash />
        </main>
      )}

      {activeTab === "ninja" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminNinjaSlice />
        </main>
      )}

      {activeTab === "scratch" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10 space-y-4">
          <AdminScratchCardSettings />
          <AdminScratchCardHistory />
        </main>
      )}

      {activeTab === "vouchers" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminVoucherLog />
        </main>
      )}

      {activeTab === "vault" && (
        <main className="max-w-4xl mx-auto px-4 pt-4 pb-10">
          <AdminVaultHoldings />
        </main>
      )}

      {activeTab === "casino" && (
        <main className="max-w-4xl mx-auto px-4 pt-4 pb-10">
          <AdminCasinoEconomy />
        </main>
      )}

      {activeTab === "mysterycards" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminMysteryCardHistory />
        </main>
      )}

      {activeTab === "playerhistory" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10">
          <AdminPlayerChipHistory />
        </main>
      )}

      {activeTab === "horseracing" && (
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-10 space-y-4">
          <AdminHorseBettingRecovery />
          <AdminDerbyClaims />
        </main>
      )}

      {activeTab === "missions" && (
        <main className="max-w-4xl mx-auto px-4 pt-4 pb-10">
          <AdminDailyMissions />
        </main>
      )}

      {activeTab === "general" && <main className="max-w-2xl mx-auto px-4 pt-8 pb-10 space-y-8">
        {/* Welcome banner */}
        <div className="rounded-2xl bg-blue-600 text-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-75 mb-1">Admin Panel</p>
          <h2 className="text-xl font-bold">Telesales Hub</h2>
          <p className="text-sm opacity-80 mt-0.5">Manage team data and settings below.</p>
        </div>

        {/* Daily Quiz Maintenance Toggle */}
        <QuizMaintenanceToggle />

        {/* Live Feed Toggle */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🔴 Live Activity Feed</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Show real-time coin flip activity to all agents in the Coin Flip arena.
            </p>
            <p className={`text-xs font-semibold mt-1 ${liveFeedEnabled ? "text-emerald-600" : "text-slate-400"}`}>
              {liveFeedEnabled ? "Currently ON" : "Currently OFF"}
            </p>
          </div>
          <button
            onClick={() => handleToggleLiveFeed(!liveFeedEnabled)}
            className={`relative inline-flex h-7 w-13 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${liveFeedEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            style={{ width: "52px" }}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${liveFeedEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        {/* Voucher Live Feed Toggle */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🎟️ Voucher Live Activity Feed</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Show the last 5 redeemed voucher claims in the Blind Voucher shop to create FOMO.
            </p>
            <p className={`text-xs font-semibold mt-1 ${voucherFeedEnabled ? "text-emerald-600" : "text-slate-400"}`}>
              {voucherFeedEnabled ? "Currently ON" : "Currently OFF"}
            </p>
          </div>
          <button
            onClick={() => handleToggleVoucherFeed(!voucherFeedEnabled)}
            className={`relative inline-flex h-7 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${voucherFeedEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            style={{ width: "52px" }}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${voucherFeedEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        {/* Ninja Token Visibility Toggle */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🥷 Ninja Slice Game</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Show the Ninja Slice arcade game to players. When off, the tab and game are completely hidden.
            </p>
            <p className={`text-xs font-semibold mt-1 ${ninjaEnabled ? "text-emerald-600" : "text-slate-400"}`}>
              {ninjaEnabled ? "Currently VISIBLE" : "Currently HIDDEN"}
            </p>
          </div>
          <button
            onClick={() => handleToggleNinja(!ninjaEnabled)}
            className={`relative inline-flex h-7 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${ninjaEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            style={{ width: "52px" }}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${ninjaEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        {/* 🐎 Horse Betting Visibility Toggle */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🐎 Horse Betting Game</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Show the Horse Betting sub-tab to all players. When off, only admins can see it.
            </p>
            <p className={`text-xs font-semibold mt-1 ${horseBettingEnabled ? "text-emerald-600" : "text-slate-400"}`}>
              {horseBettingEnabled ? "Currently VISIBLE to all" : "Currently HIDDEN (admins only)"}
            </p>
          </div>
          <button
            onClick={() => handleToggleHorseBetting(!horseBettingEnabled)}
            className={`relative inline-flex h-7 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${horseBettingEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            style={{ width: "52px" }}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${horseBettingEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        {/* 🃏 Daily Mystery Card System Toggle */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🃏 Daily Mystery Card System</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Enable or disable first-launch mystery cards and mission bonus cards across the entire app.
            </p>
            <p className={`text-xs font-semibold mt-1 ${mysteryCardsEnabled ? "text-emerald-600" : "text-slate-400"}`}>
              {mysteryCardsEnabled ? "Currently ON" : "Currently OFF"}
            </p>
          </div>
          <button
            onClick={() => handleToggleMysteryCards(!mysteryCardsEnabled)}
            className={`relative inline-flex h-7 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${mysteryCardsEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            style={{ width: "52px" }}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${mysteryCardsEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        {/* Online Blackjack Maintenance Toggle */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🌐 Online Blackjack</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Show the shared multiplayer Blackjack table. When off, players see an "Under maintenance" message; single-player Blackjack stays playable.
            </p>
            <p className={`text-xs font-semibold mt-1 ${onlineBlackjackEnabled ? "text-emerald-600" : "text-amber-600"}`}>
              {onlineBlackjackEnabled ? "Currently ON" : "Currently UNDER MAINTENANCE"}
            </p>
          </div>
          <button
            onClick={() => handleToggleOnlineBlackjack(!onlineBlackjackEnabled)}
            className={`relative inline-flex h-7 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${onlineBlackjackEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
            style={{ width: "52px" }}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${onlineBlackjackEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        {/* Multiplayer Blackjack Table Management */}
        <div className="bg-white rounded-2xl border border-border p-5 space-y-3" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">🃏 Multiplayer Blackjack Table</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Emergency control. Force-reset the shared online table — refunds active wagers, ejects all seated players, and clears the round.
            </p>
          </div>
          <button
            onClick={() => setShowForceResetConfirm(true)}
            disabled={resetting}
            className="w-full py-3 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition disabled:opacity-50"
          >
            {resetting ? "Resetting…" : "Force Reset Table & Kick All Players"}
          </button>
        </div>

        {/* 🏆RANK Milestone Season Control */}
        <AdminMilestoneSeasonControl />

        {/* Force Reset Confirmation Modal */}
        {showForceResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4" style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
              <h3 className="font-bold text-red-600 text-lg">Force Reset Table?</h3>
              <p className="text-sm text-slate-600">
                Are you sure? This will refund active wagers, eject all players, and reset the table.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowForceResetConfirm(false)}
                  disabled={resetting}
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleForceResetTable}
                  disabled={resetting}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition disabled:opacity-50"
                >
                  {resetting ? "Resetting…" : "Yes, Reset"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Manual Monthly Progressive Tax Engine */}
        <AdminTaxEngine />

        {/* Contact Directory Sync */}
        <div className="bg-white rounded-2xl border border-border p-5 flex items-center justify-between gap-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">👥 Contact Directory</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Sync all registered users so they appear in the New Message screen for everyone.
            </p>
          </div>
          <Button
            onClick={handleSyncDirectory}
            disabled={syncingDirectory}
            className="flex-shrink-0 gap-2 text-xs font-semibold rounded-xl"
          >
            {syncingDirectory ? <Loader2 className="w-4 h-4 animate-spin" /> : <Users className="w-4 h-4" />}
            {syncingDirectory ? "Syncing…" : "Sync Now"}
          </Button>
        </div>

        {/* Diamond Gift Voucher Generator */}
        <AdminGiftVoucherGen />

        {/* Token Shop Settings */}
        <TokenShopSettings />

        {/* Theme Shop Settings */}
        <ThemeShopSettings />

        {/* Roster upload card */}
        <div className="bg-white rounded-2xl border border-border p-6 space-y-4" style={{ boxShadow: "0 2px 16px 0 rgba(0,0,0,0.06)" }}>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Monthly Roster</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Upload the monthly Excel schedule exported as a CSV file to update the team roster.
            </p>
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-blue-200 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
          >
            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-sm font-medium text-slate-600">Uploading roster…</p>
              </>
            ) : success ? (
              <>
                <CheckCircle className="w-8 h-8 text-emerald-500" />
                <p className="text-sm font-semibold text-emerald-700">Upload Successful!</p>
                <p className="text-xs text-slate-500">{uploadedCount} entries saved to database.</p>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 text-blue-400" />
                <p className="text-sm font-medium text-slate-600">Drop CSV here or click to browse</p>
                <p className="text-xs text-slate-400">.csv files only</p>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />

          <Button
            className="w-full h-12 text-sm font-semibold gap-2 rounded-xl"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Upload Monthly Roster (CSV)
          </Button>
        </div>
      </main>}
      </div>
      );
      }