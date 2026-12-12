import { Info } from "lucide-react";
import CopyButton from "../CopyButton";
import { CARD, PREVIEW } from "../workspaceStyles";

const TITLE =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** The live WhatsApp report text and its one-tap copy button. */
export default function SalesWhatsAppPreview({ text, note }) {
  return (
    <div className={CARD}>
      <p className={TITLE}>WhatsApp Report Preview</p>
      {note && (
        <p className="sales-badge mb-2 flex items-start gap-1.5 rounded-xl border border-border bg-secondary px-2.5 py-1.5 text-[10px] font-semibold leading-snug text-secondary-foreground">
          <Info size={12} strokeWidth={2.8} className="mt-0.5 flex-shrink-0" />
          {note}
        </p>
      )}
      <pre className={`${PREVIEW} sales-input whitespace-pre-wrap break-words`}>
        {text}
      </pre>
      <div className="mt-3">
        <CopyButton text={text} label="Copy WhatsApp Report" />
      </div>
    </div>
  );
}