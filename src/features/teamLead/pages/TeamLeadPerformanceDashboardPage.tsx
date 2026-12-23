import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { BarChartSquareIcon, CalendarIcon, TrendLineIcon } from "@/assets/icons";
import { PageBackButton } from "@/components/common/PageBackButton";
import { ROUTES } from "@/constants/routes";
import {
  BreakdownCard,
  FeedbackIcon,
  SectionHeading,
  TrendChart,
} from "@/features/performance/pages/PerformancePage";
import type { PerformanceMonth } from "@/features/performance/types/performanceDashboard.types";
import type { PerformanceReviewStage } from "@/features/performance/types/performanceFeedback.types";
import { EmployeeSelectionPopover } from "@/features/teamLead/components/EmployeeSelectionPopover";
import { CompareTooltip, PerformanceTabs } from "@/features/teamLead/components/TeamPerformanceShared";
import {
  LEADERSHIP_CRITERIA,
  monthKey,
  reviewTotal,
  scoreOf,
  teamPerformanceService,
  type TeamLeadOwnReview,
  type TeamReview,
} from "@/features/teamLead/services/teamPerformanceService";
import type { TeamMemberRecord } from "@/features/teamLead/types/teamLead.types";
import { useAppSelector } from "@/hooks/useAppSelector";
import "@/features/performance/pages/PerformancePage.css";
import "@/features/teamLead/styles/teamLead.css";
import "@/features/teamLead/styles/teamPerformance.css";

type Period = 3 | 6 | 12;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const average = (values: number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
export const round = (value: number) => Math.round(value * 10) / 10;

export function toMonth(key: string, total: number, parts: Partial<PerformanceMonth>): PerformanceMonth {
  return {
    label: MONTHS[Number(key.slice(5)) - 1],
    year: Number(key.slice(0, 4)),
    pacePercentage: Math.round((total / 20) * 100),
    attendance: 0,
    punctuality: 0,
    delivery: 0,
    quality: 0,
    teamLead: 0,
    hr: 0,
    ...parts,
  };
}

export function TeamLeadPerformanceDashboardPage() {
  const [params] = useSearchParams();
  const location = useLocation();
  const leadName = useAppSelector((s) => s.auth.session.user.name);
  const requestedId = (location.state as { memberId?: string } | null)?.memberId;
  const isTeam = params.get("tab") === "team" || Boolean(requestedId);
  const [period, setPeriod] = useState<Period>(6);
  const [members, setMembers] = useState<TeamMemberRecord[]>([]);
  const [reviews, setReviews] = useState<TeamReview[]>([]);
  const [own, setOwn] = useState<TeamLeadOwnReview[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([teamPerformanceService.getTeam(leadName), teamPerformanceService.getOwnReviews()])
      .then(([team, ownReviews]) => {
        if (!active) return;
        setMembers(team.members);
        setReviews(team.reviews);
        setOwn(ownReviews);
        // A directory deep link may only pre-select an assigned member.
        const requested = team.members.find((member) => member.id === requestedId);
        setSelectedIds(requested ? [requested.id] : team.members.map((member) => member.id));
      })
      .catch(() => active && setError("Unable to load the performance dashboard."));
    return () => {
      active = false;
    };
  }, [leadName, requestedId]);

  return (
    <div className="performance-page performance-dashboard tl-perf">
      <header className="performance-dashboard__heading">
        <PageBackButton to={ROUTES.TEAM_LEAD_DASHBOARD} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Performance Dashboard</h1>
          <p>
            {isTeam
              ? "Monitor team performance trends, review PACE-20 scores, and provide feedback"
              : "Track your monthly PACE-20 score and feedback from your HR."}
          </p>
        </div>
      </header>

      <div className="tl-perf-toolbar">
        <PerformanceTabs mine="My Dashboard" team="Team Dashboard" />
        {isTeam && members.length > 0 && (
          <EmployeeSelectionPopover members={members} selectedIds={selectedIds} onApply={setSelectedIds} />
        )}
        <div className="performance-dashboard__periods" role="group" aria-label="Reporting period">
          {([3, 6, 12] as const).map((range) => (
            <button
              type="button"
              key={range}
              className={period === range ? "is-active" : ""}
              aria-pressed={period === range}
              onClick={() => setPeriod(range)}
            >
              Last {range} months
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="performance-dashboard__status" role="alert">{error}</p>
      ) : !own.length ? (
        <p className="performance-dashboard__status" role="status">Loading performance dashboard…</p>
      ) : isTeam ? (
        <TeamDashboard
          period={period}
          members={members.filter((member) => selectedIds.includes(member.id))}
          reviews={reviews}
        />
      ) : (
        <OwnDashboard period={period} own={own} />
      )}
    </div>
  );
}

export function Kpi({ icon, title, value, note }: { icon: JSX.Element; title: string; value: string; note: string }) {
  return (
    <article className="performance-dashboard__kpi card">
      <span className="performance-dashboard__kpi-icon" aria-hidden="true">{icon}</span>
      <div><h2>{title}</h2><strong>{value}</strong><p>{note}</p></div>
    </article>
  );
}

export function Trend({ months, subtitle, getDetails, renderTooltip }: {
  renderTooltip?: Parameters<typeof TrendChart>[0]["renderTooltip"];
  months: PerformanceMonth[];
  subtitle: string;
  getDetails?: Parameters<typeof TrendChart>[0]["getDetails"];
}) {
  const first = months[0];
  const last = months[months.length - 1];
  return (
    <section className="performance-dashboard__trend card">
      <SectionHeading
        icon={<BarChartSquareIcon />}
        title="Performance Trend"
        subtitle={`${subtitle}, ${first.label} ${first.year} to ${last.label} ${last.year}.`}
      />
      <TrendChart months={months} breakdown={[]} getDetails={getDetails} renderTooltip={renderTooltip} />
      <p className="performance-dashboard__note">
        Completed reviews only. The chart updates when a new feedback is completed.
      </p>
    </section>
  );
}

export function LatestFeedback({ subtitle, items }: {
  subtitle: string;
  items: Array<{ role: string; stage: PerformanceReviewStage }>;
}) {
  return (
    <section className="performance-dashboard__feedback card">
      <SectionHeading icon={<FeedbackIcon />} title="Latest Feedback" subtitle={subtitle} />
      <span className="performance-dashboard__completed">Completed</span>
      <div className="performance-dashboard__feedback-grid">
        {items.map(({ role, stage }) =>
          stage.status === "Completed" ? (
            <article key={role}>
              <h3>{role}</h3>
              <div className="performance-dashboard__feedback-name">
                <strong>{stage.feedback.reviewer}</strong>
                <b>{stage.feedback.score}</b>
              </div>
              <p>{stage.feedback.description}</p>
            </article>
          ) : null,
        )}
      </div>
    </section>
  );
}

export interface OwnDashboardPerson {
  id: string;
  name: string;
  /** Deterministic demo spread around the base leadership scores. */
  offset: number;
}

type OwnScores = TeamLeadOwnReview["scores"];

const shiftScores = (scores: OwnScores, offset: number): OwnScores =>
  scores.map((score, i) => {
    const max = LEADERSHIP_CRITERIA[i].max;
    // 0 means not uploaded yet, so the demo spread must not lift it.
    return score === 0 ? 0 : round(Math.min(max, Math.max(0, score + offset * (max / 5))));
  }) as OwnScores;

/**
 * The Team Lead "My Dashboard". HR roles pass `people` (the selected team
 * leads): charts then show their average and the hover lists every one.
 */
export function OwnDashboard({ period, own, people }: {
  period: Period;
  own: TeamLeadOwnReview[];
  people?: OwnDashboardPerson[];
}) {
  const perPerson = people?.length
    ? people.map((person) => ({
        person,
        scores: new Map(own.map((review) => [review.month, shiftScores(review.scores, person.offset)])),
      }))
    : null;
  const effective: TeamLeadOwnReview[] = perPerson
    ? own.map((review) => ({
        ...review,
        scores: review.scores.map((_, i) =>
          round(average(perPerson.map((entry) => entry.scores.get(review.month)?.[i] ?? 0))),
        ) as OwnScores,
      }))
    : own;
  const done = effective.filter((review) => review.hr.status === "Completed").slice(0, period).reverse();
  // KPIs use the newest uploaded review; charts still show pending months as 0.
  const uploaded = done.filter((review) => review.scores.some((score) => score > 0));
  const latest = uploaded[uploaded.length - 1];
  if (!done.length || !latest) {
    return <p className="performance-dashboard__status" role="status">No completed leadership reviews available.</p>;
  }
  const total = (review: TeamLeadOwnReview) => review.scores.reduce((a, b) => a + b, 0);
  const months = done.map((review) => toMonth(review.month, total(review), {}));
  const latestMonth = months[done.indexOf(latest)];
  if (!latestMonth) {
    return <p className="performance-dashboard__status" role="status">No completed leadership reviews available.</p>;
  }
  const teamPct = Math.round((average(uploaded.map((review) => review.scores[0])) / 8) * 100);

  return (
    <>
      <section className="performance-dashboard__kpis" aria-label="Performance score summary">
        <Kpi icon={<BarChartSquareIcon />} title="OVERALL PERFORMANCE PERCENTAGE" value={`${latestMonth.pacePercentage}%`} note={`PACE-20 · ${round(total(latest))} / 20`} />
        <Kpi icon={<TrendLineIcon />} title="TEAM MANAGEMENT & DEVELOPMENT" value={`${Math.round((latest.scores[4] / 3) * 100)}%`} note={`Latest review · ${latest.scores[4]} / 3`} />
        <Kpi icon={<TrendLineIcon />} title="TEAM EMPLOYEE PERFORMANCE" value={`${teamPct}%`} note={`For last ${period} months`} />
      </section>
      <Trend
        months={months}
        subtitle="Monthly leadership PACE-20 percentage"
        renderTooltip={
          perPerson
            ? (month, index) => {
                const rowsFor = (target: PerformanceMonth) =>
                  perPerson.map(({ person, scores }) => ({
                    key: person.id,
                    label: person.name.split(" ")[0],
                    score: round((scores.get(monthKey(target)) ?? []).reduce((a, b) => a + b, 0)),
                  }));
                const prev = index > 0 ? months[index - 1] : null;
                return (
                  <CompareTooltip
                    title="Performance Trend"
                    subtitle="Average PACE-20 score"
                    max={20}
                    rows={rowsFor(month)}
                    previousAverage={prev && month.pacePercentage > 0 ? average(rowsFor(prev).map((row) => row.score)) : null}
                    previousLabel={prev?.label}
                    currentLabel={`${month.label} ${month.year}`}
                  />
                );
              }
            : undefined
        }
        getDetails={(month) => {
          const review = done.find((item) => item.month === monthKey(month)) ?? latest;
          return {
            total: `${round(total(review))} / 20`,
            rows: LEADERSHIP_CRITERIA.map((criterion, i) => ({
              label: criterion.label,
              score: `${review.scores[i]} / ${criterion.max}`,
              percentage: `${round((review.scores[i] / 20) * 100)}%`,
            })),
          };
        }}
      />
      <section className="performance-dashboard__breakdowns">
        {LEADERSHIP_CRITERIA.map((criterion, i) => {
          const chart = (
            <BreakdownCard
              key={criterion.label}
              icon={<TrendLineIcon />}
              title={criterion.label}
              subtitle={`Last ${period} months · out of ${criterion.max}`}
              months={months}
              values={done.map((review) => review.scores[i])}
              max={criterion.max}
              seriesLabel={criterion.label}
              averageLabel={`leadership-${i}`}
              mode={i === 1 ? "bars-and-line" : i === 2 ? "points" : "line"}
              renderTooltip={
                perPerson
                  ? (hoveredMonth, hoveredIndex) => {
                      const rowsFor = (month: PerformanceMonth) =>
                        perPerson.map(({ person, scores }) => ({
                          key: person.id,
                          label: person.name.split(" ")[0],
                          score: scores.get(monthKey(month))?.[i] ?? 0,
                        }));
                      const prev = hoveredIndex > 0 ? months[hoveredIndex - 1] : null;
                      return (
                        <CompareTooltip
                          title={criterion.label}
                          subtitle="Average score"
                          max={criterion.max}
                          rows={rowsFor(hoveredMonth)}
                          previousAverage={prev ? average(rowsFor(prev).map((row) => row.score)) : null}
                          previousLabel={prev?.label}
                          currentLabel={`${hoveredMonth.label} ${hoveredMonth.year}`}
                        />
                      );
                    }
                  : undefined
              }
            />
          );
          return perPerson ? <div className="tl-perf-card" key={criterion.label}>{chart}</div> : chart;
        })}
        {/* HR views (people set) show no feedback card. */}
        {!perPerson && (
          <LatestFeedback
            subtitle={`Review month: ${latestMonth.label} ${latestMonth.year}.`}
            items={[{ role: "HR", stage: latest.hr }]}
          />
        )}
      </section>
    </>
  );
}

function TeamDashboard({ period, members, reviews }: {
  period: Period;
  members: TeamMemberRecord[];
  reviews: TeamReview[];
}) {
  const ids = new Set(members.map((member) => member.id));
  const done = reviews.filter(
    (review) => ids.has(review.memberId) && review.teamLead.status === "Completed" && review.hr.status === "Completed",
  );
  const keys = [...new Set(done.map((review) => review.month))].sort().slice(-period);
  if (!keys.length) {
    return <p className="performance-dashboard__status" role="status">Select at least one team member to view performance.</p>;
  }
  const inMonth = (key: string) => done.filter((review) => review.month === key);
  const months = keys.map((key) => {
    const rows = inMonth(key);
    const mean = (pick: (review: TeamReview) => number) => round(average(rows.map(pick)));
    return toMonth(key, average(rows.map(reviewTotal)), {
      attendance: mean((r) => r.attendance),
      punctuality: mean((r) => r.punctuality),
      delivery: mean((r) => r.delivery),
      quality: mean((r) => r.quality),
      teamLead: mean((r) => scoreOf(r.teamLead)),
      hr: mean((r) => scoreOf(r.hr)),
    });
  });
  const latestKey = keys[keys.length - 1];
  const latest = months[months.length - 1];
  const latestRows = inMonth(latestKey);
  const attendancePct = Math.round(
    average(done.filter((r) => keys.includes(r.month)).map((r) => r.attendancePct)),
  );
  const cards = [
    {
      title: "Attendance & Punctuality",
      key: "attendance",
      mode: "bars-and-line",
      icon: <CalendarIcon />,
      avgLabel: "Average attendance score",
    },
    {
      title: "Production / Delivery",
      key: "delivery",
      mode: "line",
      icon: <TrendLineIcon />,
      avgLabel: "Average delivery score",
    },
    {
      title: "Quality",
      key: "quality",
      mode: "points",
      icon: <BarChartSquareIcon />,
      avgLabel: "Average quality score",
    },
  ] as const;

  return (
    <>
      <section className="performance-dashboard__kpis" aria-label="Team performance summary">
        <Kpi icon={<BarChartSquareIcon />} title="PERFORMANCE PERCENTAGE" value={`${latest.pacePercentage}%`} note={`PACE-20 · ${round(average(latestRows.map(reviewTotal)))} / 20`} />
        <Kpi icon={<TrendLineIcon />} title="PRODUCTIVITY PERCENTAGE" value={`${Math.round((latest.delivery / 5) * 100)}%`} note={`From Production / Delivery · ${latest.delivery} / 5`} />
        <Kpi icon={<CalendarIcon />} title="ATTENDANCE PERCENTAGE" value={`${attendancePct}%`} note={`For last ${period} months`} />
      </section>
      <Trend
        months={months}
        subtitle="Monthly PACE-20 percentage"
        renderTooltip={(month, index) => {
          const prev = index > 0 ? months[index - 1] : null;
          const prevRows = prev ? inMonth(monthKey(prev)) : [];
          return (
            <CompareTooltip
              title="Performance Trend"
              subtitle="Average PACE-20 score"
              max={20}
              rows={inMonth(monthKey(month)).map((review) => ({
                key: review.id,
                label: review.memberName.split(" ")[0],
                score: round(reviewTotal(review)),
              }))}
              previousAverage={prevRows.length ? average(prevRows.map(reviewTotal)) : null}
              previousLabel={prev?.label}
              currentLabel={`${month.label} ${month.year}`}
            />
          );
        }}
      />
      <section className="performance-dashboard__breakdowns">
        {cards.map((card) => (
          <div className="tl-perf-card" key={card.key}>
            <BreakdownCard
              icon={card.icon}
              title={card.title}
              subtitle={`Last ${period} months · score out of 5`}
              months={months}
              values={months.map((month) => month[card.key])}
              lineValues={card.key === "attendance" ? months.map((month) => month.punctuality) : undefined}
              averageLabel={card.key}
              mode={card.mode}
              renderTooltip={(hoveredMonth, hoveredIndex) => {
                const hoveredRows = inMonth(monthKey(hoveredMonth));
                const prevMonth = hoveredIndex > 0 ? months[hoveredIndex - 1] : null;
                const prevRows = prevMonth ? inMonth(monthKey(prevMonth)) : [];
                return (
                  <CompareTooltip
                    title={card.title}
                    subtitle={card.avgLabel}
                    max={5}
                    rows={hoveredRows.map((review) => ({
                      key: review.id,
                      label: review.memberName.split(" ")[0],
                      score: review[card.key],
                    }))}
                    previousAverage={
                      prevRows.length ? average(prevRows.map((r) => r[card.key])) : null
                    }
                    previousLabel={prevMonth?.label}
                    currentLabel={`${hoveredMonth.label} ${hoveredMonth.year}`}
                  />
                );
              }}
            />
          </div>
        ))}
      </section>
    </>
  );
}
