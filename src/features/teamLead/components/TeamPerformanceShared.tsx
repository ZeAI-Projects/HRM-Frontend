import { useSearchParams } from "react-router-dom";

export function PerformanceTabs({
  mine,
  team,
  extra,
}: {
  mine?: string;
  team: string;
  extra?: { key: string; label: string } | { key: string; label: string }[];
}) {
  const [params, setParams] = useSearchParams();
  const current = params.get("tab");
  const extras = extra ? (Array.isArray(extra) ? extra : [extra]) : [];
  const active =
    current === "team"
      ? "team"
      : extras.find((tab) => tab.key === current)?.key ??
        (mine ? "mine" : extras[0]?.key ?? "team");
  const tabs = [
    ...(mine ? [{ key: "mine", label: mine }] : []),
    ...extras,
    { key: "team", label: team },
  ];
  return (
    <div className="tl-perf-tabs" role="tablist" aria-label="Performance view">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          onClick={() => setParams({ tab: tab.key })}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export interface CompareRow {
  key: string;
  label: string;
  score: number;
}

const roundOne = (value: number) => Math.round(value * 10) / 10;

/**
 * Hover card used by the Team Lead "Team Dashboard" charts: one bar per
 * selected person for the hovered month. HR dashboards reuse it so the
 * hover looks identical everywhere.
 */
export function CompareTooltip({
  title,
  subtitle,
  max,
  rows,
  previousAverage,
  previousLabel,
  currentLabel,
}: {
  title: string;
  subtitle: string;
  max: number;
  rows: CompareRow[];
  previousAverage: number | null;
  previousLabel?: string;
  currentLabel: string;
}) {
  const average = rows.length
    ? roundOne(rows.reduce((sum, row) => sum + row.score, 0) / rows.length)
    : 0;
  const delta = previousAverage === null ? null : roundOne(average - previousAverage);
  const deltaLabel =
    delta === null || !previousLabel
      ? currentLabel
      : `${delta >= 0 ? "+" : ""}${delta} vs ${previousLabel}`;
  const topScore = rows.length ? Math.max(...rows.map((row) => row.score)) : 0;
  return (
    <div className="tl-perf-compare card">
      <header>
        <div>
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </div>
        <div className="tl-perf-compare__summary">
          <b>{average} / {max}</b>
          <span className={delta !== null && delta < 0 ? "is-negative" : "is-positive"}>
            {deltaLabel}
          </span>
        </div>
      </header>
      <div className="tl-perf-compare__list">
        {rows.map((row) => {
          const width = Math.max(0, Math.min(100, (row.score / max) * 100));
          const highlight = row.score === topScore && row.score / max >= 0.8;
          return (
            <div className="tl-perf-compare__row" key={row.key}>
              <span>{row.label}</span>
              <span className="tl-perf-compare__track" aria-hidden="true">
                <i className={highlight ? "is-highlight" : ""} style={{ width: `${width}%` }} />
              </span>
              <b>{row.score}</b>
            </div>
          );
        })}
      </div>
    </div>
  );
}
