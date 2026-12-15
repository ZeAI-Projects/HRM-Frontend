import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import type {
  DashboardAnnouncementPreview,
  DashboardHolidayPreview,
  TeamBirthdayItem,
} from "@/features/dashboard/types/dashboard.types";

interface DashboardWidgetsRowProps {
  announcements: DashboardAnnouncementPreview[];
  holidays: DashboardHolidayPreview[];
  birthdays: TeamBirthdayItem[];
  birthdayIndex: number;
  onChangeBirthday: (index: number) => void;
}

export function DashboardWidgetsRow({
  announcements,
  holidays,
  birthdays,
  birthdayIndex,
  onChangeBirthday,
}: DashboardWidgetsRowProps) {
  const navigate = useNavigate();
  const [isBirthdayHovered, setIsBirthdayHovered] = useState(false);
  const uniqueBirthdays = useMemo(() => {
    const unique = new Map<string, TeamBirthdayItem>();
    birthdays.forEach((birthday) => {
      if (!unique.has(birthday.id)) unique.set(birthday.id, birthday);
    });
    return Array.from(unique.values());
  }, [birthdays]);
  const activeIndex = uniqueBirthdays.length
    ? ((birthdayIndex % uniqueBirthdays.length) + uniqueBirthdays.length) %
      uniqueBirthdays.length
    : 0;
  const activeBirthday = uniqueBirthdays[activeIndex];
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  useEffect(() => {
    if (isBirthdayHovered || uniqueBirthdays.length < 2) return;

    const intervalId = window.setInterval(() => {
      const nextIndex = (activeIndexRef.current + 1) % uniqueBirthdays.length;
      activeIndexRef.current = nextIndex;
      onChangeBirthday(nextIndex);
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, [isBirthdayHovered, onChangeBirthday, uniqueBirthdays.length]);

  return (
    <>
      <article className="panel-card card">
        <div className="panel-head">
          <div>
            <h3>Announcements</h3>
            <p>The latest updates from your organization</p>
          </div>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => navigate(ROUTES.ANNOUNCEMENTS)}
          >
            All announcements
          </button>
        </div>

        <div>
          {announcements.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ann-mini-btn"
              onClick={() => navigate(ROUTES.ANNOUNCEMENTS)}
            >
              <span className="ann-mini-bar" aria-hidden="true" />
              <div style={{ textAlign: "left" }}>
                <div className="ann-mini-title">{item.title}</div>
                <div className="ann-mini-summary">{item.summary}</div>
                <div className="ann-mini-date">{item.date}</div>
              </div>
            </button>
          ))}
        </div>
      </article>

      <article className="panel-card card">
        <div className="panel-head">
          <div>
            <h3>Coming up</h3>
            <p>Upcoming holidays</p>
          </div>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => navigate(ROUTES.HOLIDAYS)}
          >
            View calendar
          </button>
        </div>

        <div>
          {holidays.map((hol) => (
            <button
              key={hol.id}
              type="button"
              className="holiday-mini-btn"
              onClick={() => navigate(ROUTES.HOLIDAYS)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div className="date-badge">
                  <span>{hol.month}</span>
                  <strong>{hol.day}</strong>
                </div>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 700, color: "var(--color-heading)" }}>{hol.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
                    {hol.weekday}
                  </div>
                </div>
              </div>
              <span className="status-pill status-pill--public">{hol.type}</span>
            </button>
          ))}
        </div>
      </article>

      <article
        className="panel-card card"
        aria-label="Team birthdays"
        aria-roledescription="carousel"
        onMouseEnter={() => setIsBirthdayHovered(true)}
        onMouseLeave={() => setIsBirthdayHovered(false)}
      >
        <div className="panel-head">
          <div>
            <h3>Team birthdays</h3>
            <p>Celebrate the people you work with</p>
          </div>
          {activeBirthday && (
            <span className="status-pill status-pill--public">{activeBirthday.dateLabel}</span>
          )}
        </div>

        {activeBirthday && (
          <>
            <div className="birthday-box" key={activeBirthday.id}>
              <div className="birthday-ring" aria-hidden="true">
                {activeBirthday.initials}
              </div>
              <div style={{ flex: 1 }}>
                <div className="birthday-tag">BIRTHDAY TODAY</div>
                <div className="birthday-name">{activeBirthday.name}</div>
                <div className="birthday-role">{activeBirthday.roleDept}</div>
                <div className="birthday-msg">{activeBirthday.message}</div>
                <div className="birthday-sub">{activeBirthday.subMessage}</div>
              </div>
            </div>
          </>
        )}

        {!activeBirthday && (
          <div className="birthday-empty" role="status">
            No birthdays today.
          </div>
        )}

        <div className="birthday-footer">
          <div
            className="carousel-dots"
            role="tablist"
            aria-label="Team birthday slides"
          >
            {uniqueBirthdays.map((birthday, index) => (
              <button
                key={birthday.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`View birthday for ${birthday.name}`}
                className={`carousel-dot ${index === activeIndex ? "is-active" : ""}`}
                onClick={() => onChangeBirthday(index)}
              />
            ))}
          </div>
          <span className="birthday-footer__label">Today&apos;s birthdays</span>
        </div>
      </article>
    </>
  );
}
