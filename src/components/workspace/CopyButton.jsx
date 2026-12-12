import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { PRIMARY_BTN } from "./workspaceStyles";

const COMPACT_BTN =
  "inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-secondary-foreground transition hover:border-primary";

/** Copies the given text and confirms it with a toast. */
export default function CopyButton({
  text,
  label = "Copy Note",
  blocked = false,
  onBlocked,
  compact = false,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (blocked) {
      onBlocked?.();
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers and non-secure contexts have no clipboard API.
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    toast.success("Copied!");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={compact ? COMPACT_BTN : `${PRIMARY_BTN} w-full`}
    >
      {copied ? (
        <Check className={compact ? "h-3 w-3" : "h-4 w-4"} />
      ) : (
        <Copy className={compact ? "h-3 w-3" : "h-4 w-4"} />
      )}
      {copied ? "Copied!" : label}
    </button>
  );
}