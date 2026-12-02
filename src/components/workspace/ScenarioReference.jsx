import { ExternalLink } from "lucide-react";
import { CARD } from "./workspaceStyles";

/** Static SOP reference cards plus the scenario's external forms. */
export default function ScenarioReference({ blocks, links = [] }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block) => (
        <div key={block.title} className={CARD}>
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            {block.title}
          </p>
          <ul className="flex flex-col gap-1.5">
            {block.items.map((item) => (
              <li
                key={item}
                className="flex gap-2 text-[11.5px] font-medium leading-snug text-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {links.length > 0 && (
        <div className={CARD}>
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            Forms &amp; Links
          </p>
          <div className="flex flex-col gap-1.5">
            {links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary px-3 py-2.5 text-[11px] font-black uppercase tracking-[0.06em] text-secondary-foreground transition hover:border-primary/50"
              >
                {link.label}
                <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}