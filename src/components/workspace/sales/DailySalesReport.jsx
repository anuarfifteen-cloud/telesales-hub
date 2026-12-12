import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { bruneiToday } from "@/lib/bruneiDay";
import { buildWhatsAppReport } from "@/lib/dailySalesReport";
import SalesReportForm from "./SalesReportForm";
import SalesTally from "./SalesTally";
import SalesEntryList from "./SalesEntryList";
import SalesWhatsAppPreview from "./SalesWhatsAppPreview";
import SalesEditDialog from "./SalesEditDialog";
import { CARD } from "../workspaceStyles";

const SECTION =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** Workspace → Daily Sales Report: today's shared sales board and WhatsApp text. */
export default function DailySalesReport() {
  const { user } = useAuth();
  const [today] = useState(() => bruneiToday());
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const load = useCallback(async () => {
    try {
      const page = await base44.entities.DailySalesReport.filter(
        { date_key: today },
        { sort: "-created_date", limit: 200 }
      );
      setEntries(page.items || []);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (payload) => {
    await base44.entities.DailySalesReport.create({
      ...payload,
      date_key: today,
      reported_by_name: user?.full_name || user?.email || "",
    });
    setFormKey((key) => key + 1);
    toast.success("Added to today's report");
    await load();
  };

  const handleSave = async (id, payload) => {
    await base44.entities.DailySalesReport.update(id, payload);
    setEditing(null);
    await load();
  };

  const handleDelete = async (id) => {
    await base44.entities.DailySalesReport.delete(id);
    await load();
  };

  // Scoped to today's Asia/Brunei date key, so no other day's report is ever
  // touched by a clear.
  const handleClearAll = async () => {
    await base44.entities.DailySalesReport.deleteMany({ date_key: today });
    toast.success("Today's reported sales cleared");
    await load();
  };

  const reportText = buildWhatsAppReport(entries, today);

  return (
    <div className="flex flex-col gap-3">
      <div className={CARD}>
        <h2 className="text-lg font-black leading-tight text-foreground">
          Daily Sales Report
        </h2>
        <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">
          Workspace • Submit sales &amp; copy daily WhatsApp report
        </p>
      </div>

      <div className={CARD}>
        <p className={SECTION}>Report New Sale</p>
        <SalesReportForm
          key={formKey}
          entries={entries}
          user={user}
          onSubmit={handleCreate}
          submitLabel="+ Add to Daily Report"
        />
      </div>

      <SalesTally entries={entries} />

      <SalesWhatsAppPreview text={reportText} />

      <SalesEntryList
        entries={entries}
        loading={loading}
        onClearAll={handleClearAll}
        onEdit={setEditing}
        onDelete={handleDelete}
      />

      <SalesEditDialog
        entry={editing}
        entries={entries}
        user={user}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />
    </div>
  );
}