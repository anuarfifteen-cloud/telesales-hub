import WorkspacePills from "../WorkspacePills";

const VIEWS = [
  { key: "today", label: "Today's Report" },
  { key: "history", label: "History & Filters" },
];

/** Switches the Sales Report between today's entry view and the history lookup. */
export default function SalesViewToggle({ view, onChange }) {
  return (
    <WorkspacePills
      options={VIEWS}
      value={view}
      onChange={onChange}
      className="grid grid-cols-2 gap-1.5"
    />
  );
}