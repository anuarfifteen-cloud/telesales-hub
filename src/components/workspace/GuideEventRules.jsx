import { CalendarDays, ExternalLink, MapPin } from "lucide-react";
import { EVENT_RULES } from "@/lib/registrationGuide";
import { CARD } from "./workspaceStyles";

/** Event-mode rules, kept apart from the scenario reference and checklist. */
export default function GuideEventRules({ mode }) {
  const rules = EVENT_RULES[mode];

  return (
    <div className={CARD}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          {rules.title} Rules
        </p>
        {rules.dates && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-primary">
            <CalendarDays className="h-3 w-3" />
            {rules.dates}
          </span>
        )}
      </div>

      {rules.venue && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-black text-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          {rules.venue}
        </p>
      )}

      {rules.items && (
        <ul className="mt-2.5 flex flex-col gap-1.5">
          {rules.items.map((item) => (
            <li key={item} className="flex gap-2 text-[11.5px] font-medium leading-snug text-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              {item}
            </li>
          ))}
        </ul>
      )}

      {rules.groups && (
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          {rules.groups.map((group) => (
            <div key={group.title} className="rounded-2xl border border-border bg-secondary p-3">
              <p className="mb-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-secondary-foreground">
                {group.title}
              </p>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="text-[11px] font-semibold leading-snug text-secondary-foreground"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {rules.flow && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {rules.flow.map((step, index) => (
            <span
              key={step}
              className="rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.06em] text-foreground"
            >
              {index + 1}. {step}
            </span>
          ))}
        </div>
      )}

      {rules.links?.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2.5 inline-flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-secondary px-3 py-2.5 text-[11px] font-black uppercase tracking-[0.06em] text-secondary-foreground transition hover:border-primary/50"
        >
          {link.label}
          <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
        </a>
      ))}
    </div>
  );
}