import CopyButton from "../CopyButton";
import { CARD, PREVIEW } from "../workspaceStyles";

const TITLE =
  "mb-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground";

/** The live WhatsApp report text and its one-tap copy button. */
export default function SalesWhatsAppPreview({ text }) {
  return (
    <div className={CARD}>
      <p className={TITLE}>WhatsApp Report Preview</p>
      <pre className={`${PREVIEW} sales-input whitespace-pre-wrap break-words`}>
        {text}
      </pre>
      <div className="mt-3">
        <CopyButton text={text} label="Copy WhatsApp Report" />
      </div>
    </div>
  );
}