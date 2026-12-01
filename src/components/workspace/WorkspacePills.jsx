import { PILL_ACTIVE, PILL_IDLE } from "./workspaceStyles";

/**
 * Option pills: the active one fills with the theme's primary colour.
 * `className` replaces the container layout so a caller can ask for an even grid
 * instead of the default wrapping row; every pill keeps the same height and
 * centred, balanced text either way.
 */
export default function WorkspacePills({
  options,
  value,
  onChange,
  className = "flex flex-wrap gap-1.5",
}) {
  return (
    <div className={className}>
      {options.map(({ key, label }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={active}
            className={`flex h-full min-h-[2.25rem] items-center justify-center rounded-full px-3 py-1.5 text-center text-[11px] font-black uppercase leading-snug tracking-[0.08em] transition ${
              active ? PILL_ACTIVE : PILL_IDLE
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}