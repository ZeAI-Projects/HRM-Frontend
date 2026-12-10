import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@/assets/icons";
import { ROUTES } from "@/constants/routes";

interface ComingSoonPageProps {
  title: string;
  moduleNumber: number;
}

export function ComingSoonPage({ title, moduleNumber }: ComingSoonPageProps) {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="coming-soon-title" style={{ padding: "12px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <button
          type="button"
          className="btn-soft"
          onClick={() => navigate(ROUTES.DASHBOARD)}
          aria-label="Back to Dashboard"
          style={{ width: 42, height: 42, padding: 0 }}
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 id="coming-soon-title" style={{ margin: 0, fontSize: "28px", fontWeight: 800 }}>
            {title}
          </h1>
          <p style={{ margin: "4px 0 0", color: "var(--color-text-muted)" }}>
            Scheduled for Module {moduleNumber} in the sequential build sequence.
          </p>
        </div>
      </div>

      <div className="card empty-state" role="status">
        <p style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-heading)", margin: "0 0 8px" }}>
          {title} is coming soon.
        </p>
        <p style={{ margin: "0 0 20px", color: "var(--color-text-muted)" }}>
          Module 1 (Dashboard) is active now. This module will be implemented next upon approval.
        </p>
        <button type="button" className="btn-primary" onClick={() => navigate(ROUTES.DASHBOARD)}>
          Return to Dashboard
        </button>
      </div>
    </section>
  );
}
