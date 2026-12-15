import { CalendarIcon, ClockIcon } from "@/assets/icons";
import {
  CheckCircleOutlineIcon,
  TeamUsersIcon,
} from "@/features/teamLead/components/TeamLeadIcons";

interface TeamKpiRowProps {
  totalResources: number;
  presentToday: number;
  onLeave: number;
  notClockedIn: number;
  attendancePct: number;
}

export function TeamKpiRow({
  totalResources,
  presentToday,
  onLeave,
  notClockedIn,
  attendancePct,
}: TeamKpiRowProps) {
  return (
    <section className="tl-kpi-grid-5" aria-label="Team attendance summary metrics">
      <article className="tl-kpi-card card">
        <div className="tl-kpi-card__body">
          <span className="tl-kpi-icon tl-kpi-icon--purple" aria-hidden="true">
            <TeamUsersIcon />
          </span>
          <div>
            <div className="tl-kpi-label">TOTAL RESOURCES</div>
            <div className="tl-kpi-value">{totalResources}</div>
            <div className="tl-kpi-foot">Assigned team members</div>
          </div>
        </div>
      </article>

      <article className="tl-kpi-card card">
        <div className="tl-kpi-card__body">
          <span className="tl-kpi-icon tl-kpi-icon--green" aria-hidden="true">
            <CheckCircleOutlineIcon />
          </span>
          <div>
            <div className="tl-kpi-label">PRESENT TODAY</div>
            <div className="tl-kpi-value tl-kpi-value--green">{presentToday}</div>
            <div className="tl-kpi-foot">Clocked in for the day</div>
          </div>
        </div>
      </article>

      <article className="tl-kpi-card card">
        <div className="tl-kpi-card__body">
          <span className="tl-kpi-icon tl-kpi-icon--purple" aria-hidden="true">
            <CalendarIcon />
          </span>
          <div>
            <div className="tl-kpi-label">ON LEAVE</div>
            <div className="tl-kpi-value">{onLeave}</div>
            <div className="tl-kpi-foot">Approved leave today</div>
          </div>
        </div>
      </article>

      <article className="tl-kpi-card card">
        <div className="tl-kpi-card__body">
          <span className="tl-kpi-icon tl-kpi-icon--amber" aria-hidden="true">
            <ClockIcon />
          </span>
          <div>
            <div className="tl-kpi-label">NOT CLOCKED IN</div>
            <div className="tl-kpi-value tl-kpi-value--amber">{notClockedIn}</div>
            <div className="tl-kpi-foot">Employees yet to clock in today</div>
          </div>
        </div>
      </article>

      <article className="tl-kpi-card card">
        <div className="tl-kpi-card__body">
          <span className="tl-kpi-icon tl-kpi-icon--purple" aria-hidden="true">
            <ClockIcon />
          </span>
          <div>
            <div className="tl-kpi-label">ATTENDANCE</div>
            <div className="tl-kpi-value">{attendancePct}%</div>
            <div className="tl-kpi-foot">Present of assigned members</div>
          </div>
        </div>
      </article>
    </section>
  );
}
