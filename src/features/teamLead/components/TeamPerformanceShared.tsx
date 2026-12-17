import { useSearchParams } from "react-router-dom";

export function PerformanceTabs({ mine, team }: { mine: string; team: string }) {
  const [params, setParams] = useSearchParams();
  const active = params.get("tab") === "team" ? "team" : "mine";
  return (
    <div className="tl-perf-tabs" role="tablist" aria-label="Performance view">
      {(["mine", "team"] as const).map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={active === tab}
          onClick={() => setParams(tab === "team" ? { tab } : {})}
        >
          {tab === "mine" ? mine : team}
        </button>
      ))}
    </div>
  );
}
