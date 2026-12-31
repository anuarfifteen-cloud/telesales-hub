import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { todayInBrunei } from "@/lib/slots";
import { shiftDateKey } from "@/lib/rosterStatus";
import {
  createRosterEntry,
  deleteRosterEntry,
  reorderRosterEntries,
  updateRosterEntry,
} from "@/lib/rosterEdit";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Trash2, Plus, Pencil, Check, X, GripVertical, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { TEAM_AGENTS } from "@/lib/teamAgents";
import DailyAttendance from "./DailyAttendance";
import RosterSubTabs from "./RosterSubTabs";
import RosterDateBar from "./RosterDateBar";
import RosterEditBar from "./RosterEditBar";

// The hub's 1–14 order, shared with CRM Notes and the Sales Report.
const EMPLOYEES = TEAM_AGENTS.map(({ number, name }) => ({
  value: number,
  label: name,
}));

function nameToHue(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash) % 360;
}

function Avatar({ name, abbreviation }) {
  const initials = abbreviation ? abbreviation.toUpperCase().slice(0, 2) : name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  const hue = nameToHue(name);
  return (
    <div
      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
      style={{ background: `hsl(${hue}, 60%, 52%)` }}
    >
      {initials}
    </div>
  );
}

const AM_DEFAULTS  = ["SIMPACK", "ONLINE ORDER", "INBOUND (MB)", "OUTBOUND", "MB / BUNDLE PLAN"];
const PM_DEFAULTS  = ["MB / BUNDLE PLAN", "REPORT / SIMPACK", "OUTBOUND / SIMPACK", "SIMPACK", "MB & CHPL"];
const OFF_DEFAULTS = ["", "", "", ""];

const TASK_COLORS = [
  { match: /Report/i,        bg: "bg-pink-500", text: "text-white", dark: true },
  { match: /outbound/i,      bg: "bg-blue-100",    text: "text-blue-800"    },
  { match: /simpack/i,       bg: "bg-red-600",     text: "text-white", dark: true },
  { match: /inbound/i,       bg: "bg-green-100",   text: "text-green-800"   },
  { match: /chat/i,          bg: "bg-cyan-100",    text: "text-cyan-800"    },
  { match: /report/i,        bg: "bg-purple-100",  text: "text-purple-800"  },
  { match: /yayasan/i,       bg: "bg-orange-100",  text: "text-orange-800"  },
  { match: /online.order/i,  bg: "bg-amber-100",   text: "text-amber-900"   },
  { match: /mb\b|mobile.bundle/i, bg: "bg-teal-100", text: "text-teal-800"  },
  { match: /bundle/i,        bg: "bg-indigo-100",  text: "text-indigo-800"  },
  { match: /pl\b/i,          bg: "bg-pink-100",    text: "text-pink-800"    },
  { match: /al\b/i,          bg: "bg-red-100",     text: "text-red-800"     },
];

function taskBadgeColor(task) {
  if (!task) return { bg: "bg-slate-100", text: "text-slate-500" };
  const match = TASK_COLORS.find(c => c.match.test(task));
  return match || { bg: "bg-slate-100", text: "text-slate-600" };
}

// Light pills always carry dark bold text. `roster-badge` is the hook the Royal
// Batik theme uses to pin that dark navy text, since its global dark-text
// override would otherwise paint these pills white-on-light and vanish.
function badgeClass(badge) {
  return `text-[10px] font-semibold px-1.5 py-0.5 rounded ${badge.bg} ${badge.text}${badge.dark ? "" : " roster-badge"}`;
}

const AM_SLOTS = 5;
const PM_SLOTS = 5;
const OFF_SLOTS = 4;

// Saves the pending picks in the exact slot order they were chosen, then pins the
// card's order so a refresh can never reshuffle it: the rows already on the card
// keep their places and the new ones follow in the order they were assigned.
async function saveAssignments({ date, shiftType, existing, toSave }) {
  const createdIds = [];
  for (const { empValue, task } of toSave) {
    const emp = EMPLOYEES.find((e) => String(e.value) === empValue);
    const res = await createRosterEntry({
      date,
      shift_type: shiftType,
      employee_number: emp.value,
      employee_name: emp.label,
      daily_task: task,
    });
    if (res?.record?.id) createdIds.push(res.record.id);
  }
  if (!createdIds.length) return;
  await reorderRosterEntries(date, [...existing.map((e) => e.id), ...createdIds]);
}

function formatMediumDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long", day: "numeric", month: "long",
  });
}

// Draft-mode TemplateRow: reports selection changes upward, no per-row save button
function TemplateRow({ slotIndex, defaultTask, canEdit, pendingEmp, onPendingChange }) {
  const [editingTask, setEditingTask] = useState(false);
  const [taskVal, setTaskVal] = useState(defaultTask);
  const badge = taskBadgeColor(taskVal);

  return (
    <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-white/40 dark:bg-slate-700/30 border border-dashed border-slate-200 dark:border-slate-600 gap-2">
      <div className="flex items-center gap-2 min-w-0">
        {pendingEmp ? (
          <Avatar name={EMPLOYEES.find(e => String(e.value) === pendingEmp)?.label || "?"} />
        ) : (
          <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
            <span className="text-[9px] text-slate-400 font-bold">?</span>
          </div>
        )}
        {pendingEmp ? (
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {EMPLOYEES.find(e => String(e.value) === pendingEmp)?.label}
          </span>
        ) : (
          <span className="text-[11px] italic text-slate-400 dark:text-slate-500">Empty</span>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {editingTask ? (
          <>
            <input value={taskVal} onChange={e => setTaskVal(e.target.value)}
              className="text-[10px] border border-slate-300 rounded px-1 py-0.5 w-24 focus:outline-none focus:ring-1 focus:ring-blue-300" />
            <button onClick={() => setEditingTask(false)} className="text-blue-500"><Check className="w-3 h-3" /></button>
          </>
        ) : (
          <span onClick={() => canEdit && setEditingTask(true)}
            className={`${badgeClass(badge)} ${canEdit ? "cursor-pointer hover:opacity-80" : ""}`}>
            {taskVal}
          </span>
        )}
        {canEdit && (
          <select
            value={pendingEmp || ""}
            onChange={e => onPendingChange(slotIndex, e.target.value, taskVal)}
            className="text-[10px] border border-slate-200 rounded px-1 py-0.5 bg-white dark:bg-slate-800 dark:border-slate-600 focus:outline-none"
          >
            <option value="">Assign…</option>
            {EMPLOYEES.map(emp => <option key={emp.value} value={String(emp.value)}>{emp.value}. {emp.label}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}

function EntryRow({ entry, canEdit, onDelete, onUpdate, dragHandleProps }) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editTask, setEditTask] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editAbbreviation, setEditAbbreviation] = useState("");
  const [saving, setSaving] = useState(false);

  const name = entry?.employee_name || `Employee ${entry?.employee_number}`;
  const task = entry?.daily_task || "";
  const caption = entry?.caption || "";
  const abbreviation = entry?.abbreviation || "";

  const startEdit = () => {
    setEditName(name);
    setEditTask(task);
    setEditCaption(caption);
    setEditAbbreviation(abbreviation);
    setEditing(true);
  };
  const cancelEdit = () => setEditing(false);

  const saveEdit = async () => {
    setSaving(true);
    try {
      await updateRosterEntry(entry.id, {
        employee_name: editName,
        daily_task: editTask,
        caption: editCaption,
        abbreviation: editAbbreviation.trim(),
      });
      onUpdate();
      setEditing(false);
      toast.success("Entry updated.");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div className="flex flex-col gap-2 px-3 py-2.5 rounded-xl bg-white border border-blue-200 shadow-sm">
        <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Employee name"
          className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300" />
        <input value={editTask} onChange={e => setEditTask(e.target.value)} placeholder="Task (optional)"
          className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300" />
        <input value={editCaption} onChange={e => setEditCaption(e.target.value)} placeholder="Caption (optional)"
          className="w-full text-[11px] border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300 text-slate-500" />
        <input value={editAbbreviation} onChange={e => setEditAbbreviation(e.target.value)} placeholder="Avatar letters (optional, e.g. AJ)"
          maxLength={2}
          className="w-full text-[11px] border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300 text-slate-500 uppercase" />
        <div className="flex gap-2 justify-end">
          <button onClick={cancelEdit} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          <button onClick={saveEdit} disabled={saving} className="text-blue-500 hover:text-blue-700"><Check className="w-4 h-4" /></button>
        </div>
      </div>
    );
  }

  const badge = taskBadgeColor(task);

  return (
    <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-white/80 dark:bg-slate-700/60 border border-white dark:border-slate-600 shadow-sm gap-2">
      <div className="flex items-center gap-2 min-w-0">
        {canEdit && (
          <span {...dragHandleProps} className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing flex-shrink-0 touch-none">
            <GripVertical className="w-3.5 h-3.5" />
          </span>
        )}
        <Avatar name={name} abbreviation={abbreviation} />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight truncate">{name}</p>
          {caption && <p className="roster-agent-time text-[9px] text-slate-400 dark:text-slate-500 leading-none truncate mt-0.5">{caption}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {task ? (
          <span className={badgeClass(badge)}>{task}</span>
        ) : (
          <span className="text-[10px] italic text-slate-300">—</span>
        )}
        {canEdit && (
          <>
            <button onClick={startEdit} className="text-slate-300 hover:text-blue-500 transition-colors"><Pencil className="w-3 h-3" /></button>
            <button onClick={() => onDelete(entry.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-3 h-3" /></button>
          </>
        )}
      </div>
    </div>
  );
}

function DraggableShiftList({ entries, shiftKey, canEdit, onDelete, onUpdate }) {
  return (
    <Droppable droppableId={shiftKey}>
      {(provided) => (
        <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-1">
          {entries.map((entry, i) => (
            <Draggable key={entry.id} draggableId={entry.id} index={i} isDragDisabled={!canEdit}>
              {(prov, snapshot) => (
                <div
                  ref={prov.innerRef}
                  {...prov.draggableProps}
                  className={snapshot.isDragging ? "opacity-80 shadow-lg" : ""}
                >
                  <EntryRow
                    entry={entry}
                    canEdit={canEdit}
                    onDelete={onDelete}
                    onUpdate={onUpdate}
                    dragHandleProps={prov.dragHandleProps}
                  />
                </div>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
}

function ShiftCard({ emoji, title, subtitle, entries, slotCount, defaultTasks, shiftType, color, canEdit, onDelete, onUpdate, selectedDate }) {
  // pendingAssignments: { [slotIndex]: { empValue: string, task: string } }
  const [pendingAssignments, setPendingAssignments] = useState({});
  const [saving, setSaving] = useState(false);

  const emptyCount = Math.max(0, slotCount - entries.length);
  const hasPending = Object.keys(pendingAssignments).some(k => pendingAssignments[k]?.empValue);

  const handlePendingChange = (slotIndex, empValue, task) => {
    setPendingAssignments(prev => ({
      ...prev,
      [slotIndex]: empValue ? { empValue, task } : undefined,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    // Sort pending by slot index to preserve visual order
    const toSave = Object.entries(pendingAssignments)
      .filter(([, v]) => v?.empValue)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, v]) => v);

    try {
      await saveAssignments({
        date: selectedDate,
        shiftType,
        existing: entries,
        toSave,
      });
      setPendingAssignments({});
      onUpdate();
      toast.success("Shift schedule updated!");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`rounded-xl border px-3 pt-2 pb-2.5 ${color.bg} ${color.border}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-sm">{emoji}</span>
        <span className={`roster-shift-title text-xs font-bold ${color.title}`}>{title}</span>
        <span className={`roster-shift-time text-[10px] ${color.sub}`}>· {subtitle}</span>
      </div>
      <div className="space-y-1">
        <DraggableShiftList entries={entries} shiftKey={shiftType} canEdit={canEdit} onDelete={onDelete} onUpdate={onUpdate} />
        {Array.from({ length: emptyCount }, (_, i) => (
          <TemplateRow
            key={`tmpl-${shiftType}-${i}`}
            slotIndex={i}
            defaultTask={defaultTasks[entries.length + i] || ""}
            canEdit={canEdit}
            pendingEmp={pendingAssignments[i]?.empValue || ""}
            onPendingChange={handlePendingChange}
          />
        ))}
      </div>
      {canEdit && hasPending && (
        <div className="mt-2">
          <Button
            size="sm"
            className="w-full h-8 text-xs font-semibold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={handleSave}
            disabled={saving}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      )}
    </div>
  );
}

function OffDayCard({ entries, canEdit, onDelete, onUpdate, selectedDate }) {
  const [pendingAssignments, setPendingAssignments] = useState({});
  const [saving, setSaving] = useState(false);

  const emptyCount = Math.max(0, OFF_SLOTS - entries.length);
  const hasPending = Object.keys(pendingAssignments).some(k => pendingAssignments[k]?.empValue);

  const handlePendingChange = (slotIndex, empValue, task) => {
    setPendingAssignments(prev => ({
      ...prev,
      [slotIndex]: empValue ? { empValue, task } : undefined,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const toSave = Object.entries(pendingAssignments)
      .filter(([, v]) => v?.empValue)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, v]) => v);

    try {
      await saveAssignments({
        date: selectedDate,
        shiftType: "Off",
        existing: entries,
        toSave,
      });
      setPendingAssignments({});
      onUpdate();
      toast.success("Shift schedule updated!");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 px-3 pt-2 pb-2.5">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-sm">🌴</span>
        <span className="roster-shift-title text-xs font-bold text-slate-600 dark:text-slate-300">Off Day</span>
        <span className="roster-shift-time text-[10px] text-slate-400 dark:text-slate-500">· Resting today</span>
      </div>
      <div className="space-y-1">
        <DraggableShiftList entries={entries} shiftKey="Off" canEdit={canEdit} onDelete={onDelete} onUpdate={onUpdate} />
        {Array.from({ length: emptyCount }, (_, i) => (
          <TemplateRow
            key={`off-tmpl-${i}`}
            slotIndex={i}
            defaultTask={OFF_DEFAULTS[entries.length + i] || ""}
            canEdit={canEdit}
            pendingEmp={pendingAssignments[i]?.empValue || ""}
            onPendingChange={handlePendingChange}
          />
        ))}
      </div>
      {canEdit && hasPending && (
        <div className="mt-2">
          <Button
            size="sm"
            className="w-full h-8 text-xs font-semibold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={handleSave}
            disabled={saving}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      )}
    </div>
  );
}

function offsetDate(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export default function RosterView({ isAdmin = false }) {
  // Brunei midnight can pass while the tab stays open, so the day the "Today"
  // tag belongs to is re-read on a timer instead of only on a reload.
  const [today, setToday] = useState(() => todayInBrunei());
  useEffect(() => {
    const id = setInterval(() => setToday(todayInBrunei()), 30000);
    return () => clearInterval(id);
  }, []);
  const queryClient = useQueryClient();
  // Roster opens on the shift board; attendance is one tap away and always
  // covers today, whatever day the arrows are showing.
  const [section, setSection] = useState("shifts");
  const [dayOffset, setDayOffset] = useState(0);
  const selectedDate = offsetDate(today, dayOffset);
  // Every member can edit the board across yesterday, today and tomorrow — the
  // same window the server enforces on each write. An admin dashboard unlock
  // lifts that window, so any day can be scheduled.
  const canManage = isAdmin || (dayOffset >= -1 && dayOffset <= 1);
  // Nothing editable appears until the member confirms the edit popup.
  const [editMode, setEditMode] = useState(false);
  const canEdit = canManage && editMode;
  const [showQuickAssign, setShowQuickAssign] = useState(false);
  const [qaForm, setQaForm] = useState({ date: today, employee: "", shift: "", task: "", caption: "" });
  const [qaSaving, setQaSaving] = useState(false);

  // Changing the day or leaving Shifts locks the board again, so an open edit
  // session can never spill onto another date.
  useEffect(() => {
    setEditMode(false);
    setShowQuickAssign(false);
  }, [selectedDate, section]);

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["roster", selectedDate],
    queryFn: () => base44.entities.RosterDatabase.filter({ date: selectedDate }),
  });

  const sorted = [...entries].sort((a, b) => {
    const aO = a.sort_order ?? 9999;
    const bO = b.sort_order ?? 9999;
    if (aO !== bO) return aO - bO;
    return (a.employee_number ?? 999) - (b.employee_number ?? 999);
  });
  const amEntries  = sorted.filter(e => e.shift_type === "AM");
  const pmEntries  = sorted.filter(e => e.shift_type === "PM");
  const offEntries = sorted.filter(e => e.shift_type === "Off");

  const getShiftEntries = (shiftKey) => {
    if (shiftKey === "AM") return amEntries;
    if (shiftKey === "PM") return pmEntries;
    return offEntries;
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.droppableId !== destination.droppableId) return;
    if (source.index === destination.index) return;

    const shiftEntries = getShiftEntries(source.droppableId);
    const reordered = Array.from(shiftEntries);
    const [moved] = reordered.splice(source.index, 1);
    reordered.splice(destination.index, 0, moved);

    try {
      await reorderRosterEntries(selectedDate, reordered.map(entry => entry.id));
      queryClient.invalidateQueries({ queryKey: ["roster"] });
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteRosterEntry(id);
      queryClient.invalidateQueries({ queryKey: ["roster"] });
      toast.success("Entry removed.");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleUpdate = () => queryClient.invalidateQueries({ queryKey: ["roster"] });

  const handleQuickAssign = async () => {
    if (!qaForm.date || !qaForm.employee || !qaForm.shift) {
      toast.error("Please fill in date, employee and shift.");
      return;
    }
    setQaSaving(true);
    const emp = EMPLOYEES.find(e => String(e.value) === qaForm.employee);
    try {
      await createRosterEntry({
        date: qaForm.date,
        shift_type: qaForm.shift,
        employee_number: emp.value,
        employee_name: emp.label,
        daily_task: qaForm.task,
        caption: qaForm.caption,
      });
      queryClient.invalidateQueries({ queryKey: ["roster"] });
      toast.success("Assignment saved!");
      setQaForm({ date: today, employee: "", shift: "", task: "", caption: "" });
      setShowQuickAssign(false);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setQaSaving(false);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="space-y-2 pb-28">
        <RosterSubTabs section={section} onChange={setSection} />

        <RosterDateBar
          label={formatMediumDate(section === "attendance" ? today : selectedDate)}
          isToday={section === "attendance" || selectedDate === today}
          canPrev={section !== "attendance" && (isAdmin || dayOffset > -1)}
          canNext={section !== "attendance" && (isAdmin || dayOffset < 1)}
          onPrev={() => setDayOffset(d => d - 1)}
          onNext={() => setDayOffset(d => d + 1)}
          onToday={() => setDayOffset(0)}
        />

        {section === "shifts" && (
          <RosterEditBar
            canManage={canManage}
            editMode={editMode}
            onStart={() => setEditMode(true)}
            onDone={() => setEditMode(false)}
          />
        )}

        {section === "attendance" ? (
          <DailyAttendance />
        ) : (
          <>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />)}
              </div>
            ) : (
              <>
                <ShiftCard
                  emoji="🌅" title="AM Shift" subtitle="9:00 AM – 6:00 PM"
                  entries={amEntries} slotCount={AM_SLOTS} defaultTasks={AM_DEFAULTS} shiftType="AM"
                  canEdit={canEdit} onDelete={handleDelete} onUpdate={handleUpdate} selectedDate={selectedDate}
                  color={{ bg: "bg-amber-50 dark:bg-amber-950/40", border: "border-amber-200 dark:border-amber-800", title: "text-amber-800 dark:text-amber-300", sub: "text-amber-500 dark:text-amber-600" }}
                />
                <ShiftCard
                  emoji="🌆" title="PM Shift" subtitle="1:00 PM – 9:00 PM"
                  entries={pmEntries} slotCount={PM_SLOTS} defaultTasks={PM_DEFAULTS} shiftType="PM"
                  canEdit={canEdit} onDelete={handleDelete} onUpdate={handleUpdate} selectedDate={selectedDate}
                  color={{ bg: "bg-violet-50 dark:bg-violet-950/40", border: "border-violet-200 dark:border-violet-800", title: "text-violet-800 dark:text-violet-300", sub: "text-violet-500 dark:text-violet-600" }}
                />
                <OffDayCard entries={offEntries} canEdit={canEdit} onDelete={handleDelete} onUpdate={handleUpdate} selectedDate={selectedDate} />
              </>
            )}
          </>
        )}

        {section === "shifts" && canEdit && (
          <div className="fixed bottom-20 right-4 z-30">
            {showQuickAssign ? (
              <div className="bg-white rounded-2xl border border-border shadow-xl p-4 w-72 space-y-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-bold text-slate-800">Quick Assign</span>
                  <button onClick={() => setShowQuickAssign(false)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">✕</button>
                </div>
                <input type="date" value={qaForm.date || selectedDate}
                  min={isAdmin ? undefined : shiftDateKey(today, -1)}
                  max={isAdmin ? undefined : shiftDateKey(today, 1)}
                  onChange={e => setQaForm(f => ({ ...f, date: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                <select value={qaForm.employee} onChange={e => setQaForm(f => ({ ...f, employee: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400">
                  <option value="">Select employee</option>
                  {EMPLOYEES.map(emp => <option key={emp.value} value={String(emp.value)}>{emp.value}. {emp.label}</option>)}
                </select>
                <select value={qaForm.shift} onChange={e => setQaForm(f => ({ ...f, shift: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400">
                  <option value="">Select shift</option>
                  <option value="AM">AM Shift</option>
                  <option value="PM">PM Shift</option>
                  <option value="Off">OFF Day</option>
                </select>
                <input type="text" value={qaForm.task} onChange={e => setQaForm(f => ({ ...f, task: e.target.value }))}
                  placeholder="Task (optional)" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                <input type="text" value={qaForm.caption} onChange={e => setQaForm(f => ({ ...f, caption: e.target.value }))}
                  placeholder="Caption (optional, e.g. Seat 3)" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                <Button className="w-full h-9 text-sm font-semibold" onClick={handleQuickAssign} disabled={qaSaving}>
                  {qaSaving ? "Saving…" : "Save"}
                </Button>
              </div>
            ) : (
              <button onClick={() => setShowQuickAssign(true)}
                className="w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </DragDropContext>
  );
}