import { CalendarIcon, ChevronDownIcon, ClockIcon } from "@/assets/icons";
import {
  CheckCircleOutlineIcon,
  CrossCircleOutlineIcon,
} from "@/features/teamLead/components/TeamLeadIcons";
import type { TeamAvailabilityDay } from "@/features/teamLead/types/teamLead.types";

interface TeamAvailabilityCardProps {
  days: TeamAvailabilityDay[];
  selectedDayId: string;
  liveTodayCounts?: {
    clockedIn: number;
    notClockedIn: number;
    onLeave: number;
  };
  onSelectDay: (dayId: string) => void;
}

export function TeamAvailabilityCard({
  days,
  selectedDayId,
  liveTodayCounts,
  onSelectDay,
}: TeamAvailabilityCardProps) {
  const activeDay = days.find((d) => d.id === selectedDayId) ?? days[0];
  const isToday = activeDay?.id === days[0]?.id;
  const counts =
    isToday && liveTodayCounts
      ? liveTodayCounts
      : {
          clockedIn: activeDay?.clockedIn ?? 0,
          notClockedIn: activeDay?.notClockedIn ?? 0,
          onLeave: activeDay?.onLeave ?? 0,
        };

  return (
    <article className="panel-card card tl-availability-card">
      <div className="panel-head tl-availability-card__head">
        <div>
          <h3>Team Availability</h3>
          <p>Status for the selected day</p>
        </div>
      </div>

      <label className="tl-availability-select-wrap">
        <span className="tl-availability-select__icon" aria-hidden="true">
          <ClockIcon />
        </span>
        <select
          aria-label="Select availability date"
          className="tl-availability-select"
          value={activeDay?.id ?? ""}
          onChange={(e) => onSelectDay(e.target.value)}
        >
          {days.map((day) => (
            <option key={day.id} value={day.id}>
              {day.label}
            </option>
          ))}
        </select>
        <span className="tl-availability-select__chevron" aria-hidden="true">
          <ChevronDownIcon />
        </span>
      </label>

      <div className="tl-availability-rows">
        <div className="tl-availability-row tl-availability-row--green">
          <span className="tl-availability-row__icon" aria-hidden="true">
            <CheckCircleOutlineIcon />
          </span>
          <div className="tl-availability-row__text">
            <strong>Clocked In</strong>
            <span>Present for the selected day</span>
          </div>
          <span className="tl-availability-row__count">{counts.clockedIn}</span>
        </div>

        <div className="tl-availability-row tl-availability-row--red">
          <span className="tl-availability-row__icon" aria-hidden="true">
            <CrossCircleOutlineIcon />
          </span>
          <div className="tl-availability-row__text">
            <strong>Not Clocked In</strong>
            <span>No clock-in recorded</span>
          </div>
          <span className="tl-availability-row__count">
            {counts.notClockedIn}
          </span>
        </div>

        <div className="tl-availability-row tl-availability-row--purple">
          <span className="tl-availability-row__icon" aria-hidden="true">
            <CalendarIcon />
          </span>
          <div className="tl-availability-row__text">
            <strong>On Leave</strong>
            <span>Approved for the selected day</span>
          </div>
          <span className="tl-availability-row__count">{counts.onLeave}</span>
        </div>
      </div>
    </article>
  );
}
