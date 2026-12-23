import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { ROUTES } from "@/constants/routes";
import {
  FeedbackFlow,
  FeedbackStatusBadge,
  GridFilterPopover,
  ReviewFeedbackSection,
} from "@/features/performance/pages/PerformancePage";
import type { PerformanceReviewStage } from "@/features/performance/types/performanceFeedback.types";
import { PerformanceTabs } from "@/features/teamLead/components/TeamPerformanceShared";
import { ClockIcon } from "@/assets/icons";
import {
  LEADERSHIP_CRITERIA,
  reviewTotal,
  teamPerformanceService,
  type TeamLeadOwnReview,
  type TeamReview,
  type TeamReviewInput,
} from "@/features/teamLead/services/teamPerformanceService";
import { useAppSelector } from "@/hooks/useAppSelector";
import { rowActivationProps } from "@/utils/rowActivation";
import {
  compareNumberValues,
  compareTextValues,
  sortRows,
  type SortDirection,
} from "@/utils/sorting";
import "@/features/performance/pages/PerformancePage.css";
import "@/features/teamLead/styles/teamPerformance.css";

const formatMonth = (key: string) =>
  new Date(`${key}-01T00:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
const percent = (total: number) => `${Math.round((total / 20) * 1000) / 10} %`;
const statusLabel = (stage: PerformanceReviewStage) =>
  stage.status === "Completed" ? "Approved" : stage.status;
const badge = (stage: PerformanceReviewStage) => (
  <FeedbackStatusBadge status={stage.status} label={statusLabel(stage)} />
);
const ownTotal = (review: TeamLeadOwnReview) =>
  Math.round(review.scores.reduce((a, b) => a + b, 0) * 10) / 10;
const isFinal = (review: TeamReview) =>
  review.teamLead.status === "Completed" && review.hr.status === "Completed";

export function TeamLeadPerformancePage() {
  const [params] = useSearchParams();
  const location = useLocation();
  const user = useAppSelector((s) => s.auth.session.user);
  const linked = location.state as {
    action?: string;
    memberId?: string;
    memberName?: string;
  } | null;
  const linkedMemberId = linked?.memberId;
  const linkedMemberName = linked?.memberName;
  const shouldRaiseFeedback = linked?.action === "raise-feedback";
  const isTeam = params.get("tab") === "team" || Boolean(linked?.memberId);
  const [reviews, setReviews] = useState<TeamReview[]>([]);
  const [own, setOwn] = useState<TeamLeadOwnReview[]>([]);
  const [openReview, setOpenReview] = useState<TeamReview | null>(null);
  const [openOwn, setOpenOwn] = useState<TeamLeadOwnReview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([teamPerformanceService.getTeam(user.name), teamPerformanceService.getOwnReviews()])
      .then(([team, ownReviews]) => {
        if (!active) return;
        setReviews(team.reviews);
        setOwn(ownReviews);
        if (shouldRaiseFeedback && linkedMemberId) {
          const pendingReview = team.reviews.find(
            (review) =>
              review.memberId === linkedMemberId &&
              review.teamLead.status === "Pending",
          );
          if (pendingReview) {
            setOpenReview(pendingReview);
          } else {
            setError(
              `No pending feedback form is available for ${linkedMemberName ?? "this team member"}.`,
            );
          }
        }
      })
      .catch(() => active && setError("Unable to load performance reviews."));
    return () => {
      active = false;
    };
  }, [
    linkedMemberId,
    linkedMemberName,
    shouldRaiseFeedback,
    user.name,
  ]);

  const completedCount = reviews.filter((r) => r.teamLead.status === "Completed").length;
  const pendingCount = reviews.filter((r) => r.teamLead.status === "Pending").length;

  return (
    <div className="performance-page tl-perf">
      <header className="performance-heading">
        <PageBackButton to={ROUTES.TEAM_LEAD_DASHBOARD} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Performance Management</h1>
          <p>Employee Performance Reviews &amp; Monthly Feedback</p>
        </div>
      </header>
      <PerformanceTabs mine="My Performance" team="Team Performance" />
      {error && <p role="alert">{error}</p>}

      {isTeam ? (
        <>
          <section className="tl-perf-kpis" aria-label="Team feedback summary">
            {[
              ["Total Performance Reviews", reviews.length, "No of Feedback Reviews", "purple"],
              ["Completed Feedback", completedCount, "No of Feedback Completed", "green"],
              ["Pending Feedback", pendingCount, "No of Pending", "amber"],
            ].map(([title, value, note, tone]) => (
              <article className="card" key={title}>
                <span className={`tl-perf-kpis__icon is-${tone}`} aria-hidden="true"><ClockIcon /></span>
                <h2>{title}</h2>
                <div><strong>{value}</strong><p>{note}</p></div>
              </article>
            ))}
          </section>
          <ReviewGrid
            key="team"
            title="Team Feedback"
            subtitle="10 requests per page · Historical monthly feedback reviews"
            placeholder="Search by employee name, id, month"
            initialSearch={linked?.memberName ?? ""}
            showTeamLead
            rows={reviews}
            columns={[
              { label: "Employee", value: (r) => r.memberName, render: (r) => (<><strong>{r.memberName}</strong><small>{r.memberId}</small></>) },
              { label: "Month", value: (r) => r.month, render: (r) => formatMonth(r.month) },
              { label: "Attendance", value: (r) => r.attendancePct, render: (r) => `${r.attendancePct} %` },
              { label: "PACE-20 Score", value: (r) => (isFinal(r) ? reviewTotal(r) : -1), render: (r) => (isFinal(r) ? reviewTotal(r) : "—") },
              { label: "PACE-20 %", value: (r) => (isFinal(r) ? reviewTotal(r) : -1), render: (r) => (isFinal(r) ? percent(reviewTotal(r)) : "—") },
              { label: "TL Feedback", value: (r) => r.teamLead.status, render: (r) => badge(r.teamLead) },
              { label: "HR Feedback", value: (r) => r.hr.status, render: (r) => badge(r.hr) },
            ]}
            searchText={(r) => `${r.memberName} ${r.memberId} ${formatMonth(r.month)}`}
            onOpen={setOpenReview}
          />
        </>
      ) : (
        <ReviewGrid
          key="own"
          title="My Feedback"
          subtitle="10 reviews per page · My historical monthly feedback reviews"
          placeholder="Search by Month"
          rows={own}
          columns={[
            { label: "Month", value: (r) => r.month, render: (r) => <strong>{formatMonth(r.month)}</strong> },
            { label: "Attendance", value: (r) => r.attendancePct, render: (r) => `${r.attendancePct} %` },
            { label: "PACE-20 Score", value: ownTotal, render: (r) => (r.hr.status === "Completed" ? ownTotal(r) : "—") },
            { label: "PACE-20 %", value: ownTotal, render: (r) => (r.hr.status === "Completed" ? percent(ownTotal(r)) : "—") },
            { label: "HR Feedback", value: (r) => r.hr.status, render: (r) => badge(r.hr) },
          ]}
          searchText={(r) => formatMonth(r.month)}
          onOpen={setOpenOwn}
        />
      )}

      {openReview && (
        <TeamReviewModal
          review={openReview}
          lead={`${user.name} - ${user.id}`}
          onClose={() => setOpenReview(null)}
          onSubmit={async (input) => {
            const next = await teamPerformanceService.submitReview(openReview.id, input, user.name);
            setReviews((current) => current.map((r) => (r.id === next.id ? next : r)));
            setOpenReview(next);
          }}
        />
      )}
      {openOwn && <OwnReviewModal review={openOwn} name={user.name} id={user.id} onClose={() => setOpenOwn(null)} />}
    </div>
  );
}

interface Column<T> {
  label: string;
  value: (row: T) => string | number;
  render: (row: T) => ReactNode;
}

function ReviewGrid<T extends { month: string; hr: PerformanceReviewStage; teamLead?: PerformanceReviewStage }>({
  title, subtitle, placeholder, rows, columns, searchText, onOpen, showTeamLead, initialSearch = "",
}: {
  title: string;
  subtitle: string;
  placeholder: string;
  rows: T[];
  columns: Column<T>[];
  searchText: (row: T) => string;
  onOpen: (row: T) => void;
  showTeamLead?: boolean;
  initialSearch?: string;
}) {
  const empty = { start: "", end: "", teamLead: "all", hr: "all" };
  const [search, setSearch] = useState(initialSearch);
  const [filters, setFilters] = useState(empty);
  const [draft, setDraft] = useState(empty);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState<{ index: number; direction: SortDirection } | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setFilterOpen(false);
  }, [title]);

  const filtered = rows
    .filter(
      (row) =>
        searchText(row).toLowerCase().includes(search.trim().toLowerCase()) &&
        (!filters.start || row.month >= filters.start.slice(0, 7)) &&
        (!filters.end || row.month <= filters.end.slice(0, 7)) &&
        (filters.teamLead === "all" || row.teamLead?.status === filters.teamLead) &&
        (filters.hr === "all" || row.hr.status === filters.hr),
    )
    .sort((a, b) => b.month.localeCompare(a.month));
  const column = sort ? columns[sort.index] : null;
  const sample = filtered[0] ?? rows[0];
  const sorted =
    column && sample
      ? sortRows(
          filtered,
          sort!.direction,
          column.value,
          typeof column.value(sample) === "number" ? compareNumberValues : compareTextValues,
        )
      : filtered;
  const pageCount = Math.max(1, Math.ceil(sorted.length / 10));
  const safePage = Math.min(page, pageCount);
  const visible = sorted.slice((safePage - 1) * 10, safePage * 10);

  function toggleSort(index: number) {
    setPage(1);
    setSort((current) =>
      current?.index !== index
        ? { index, direction: "ascending" }
        : current.direction === "ascending"
          ? { index, direction: "descending" }
          : null,
    );
  }

  const statusSelect = (label: string, key: "teamLead" | "hr") => (
    <label>
      <span>{label}</span>
      <select value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}>
        <option value="all">Select</option>
        <option value="Completed">Approved</option>
        <option value="Pending">Pending</option>
        <option value="Not sent">Not sent</option>
      </select>
    </label>
  );

  return (
    <section className="performance-grid-card card">
      <div className="performance-grid-card__head">
        <div><h2>{title}</h2><p>{subtitle}</p></div>
        <div className="performance-grid-actions">
          <label className="performance-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <input
              value={search}
              placeholder={placeholder}
              aria-label={placeholder}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </label>
          <GridFilterPopover
            label="Feedback"
            open={filterOpen}
            onOpenChange={setFilterOpen}
            onBeforeOpen={() => setDraft(filters)}
            onClear={() => setDraft(empty)}
            onApply={() => { setFilters(draft); setPage(1); }}
          >
            <label>
              <span>Start Date</span>
              <DateFilterInput ariaLabel="Feedback start date" value={draft.start} max={draft.end || undefined} onChange={(start) => setDraft({ ...draft, start })} />
            </label>
            <label>
              <span>End Date</span>
              <DateFilterInput ariaLabel="Feedback end date" value={draft.end} min={draft.start || undefined} onChange={(end) => setDraft({ ...draft, end })} />
            </label>
            {showTeamLead && statusSelect("TL Feedback", "teamLead")}
            {statusSelect("HR Feedback", "hr")}
          </GridFilterPopover>
        </div>
      </div>
      <div className="performance-table-wrap">
        <table className="performance-table tl-perf-table">
          <thead>
            <tr>
              {columns.map((item, index) => (
                <SortableTableHeader
                  key={item.label}
                  label={item.label}
                  direction={sort?.index === index ? sort.direction : null}
                  onSort={() => toggleSort(index)}
                />
              ))}
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => (
              <tr key={i} {...rowActivationProps(() => onOpen(row), `View ${searchText(row)} feedback details`)}>
                {columns.map((item) => <td key={item.label}>{item.render(row)}</td>)}
                <td>
                  <button type="button" className="btn-secondary performance-view-details" onClick={(e) => { e.stopPropagation(); onOpen(row); }}>
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="performance-pagination">
        <span>Showing {sorted.length ? (safePage - 1) * 10 + 1 : 0}-{Math.min(safePage * 10, sorted.length)} of {sorted.length} reviews</span>
        <PaginationControls page={safePage} pageCount={pageCount} onPageChange={setPage} />
      </div>
    </section>
  );
}

function Modal({ status, summary, onClose, children }: {
  status: string;
  summary: Array<[string, ReactNode]>;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="performance-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="tl-feedback-title" onMouseDown={(e) => e.stopPropagation()}>
        <header>
          <div>
            <h2 id="tl-feedback-title">Employee Feedback Details</h2>
            <p>View employee performance and feedback.</p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <span className={`feedback-status feedback-status--${status.toLowerCase()}`}>{status}</span>
            <button type="button" onClick={onClose} aria-label="Close">×</button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            {summary.map(([label, value]) => (
              <label key={label}><span>{label}</span><strong>{value}</strong></label>
            ))}
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}

function OwnReviewModal({ review, name, id, onClose }: {
  review: TeamLeadOwnReview;
  name: string;
  id: string;
  onClose: () => void;
}) {
  const done = review.hr.status === "Completed";
  const pending = "Pending HR Review";
  return (
    <Modal
      status={done ? "Completed" : "Pending"}
      onClose={onClose}
      summary={[
        ["Employee Name", name],
        ["Employee ID", id],
        ["Month", formatMonth(review.month)],
        ["Working Days", review.workingDays],
        ...LEADERSHIP_CRITERIA.map((c, i): [string, string] => [c.label, done ? `${review.scores[i]}/${c.max}` : pending]),
        ["PACE-20 Total (out of 20)", done ? `${ownTotal(review)}/20` : pending],
        ["PACE-20 Percentage", done ? percent(ownTotal(review)) : pending],
        ["Attendance Percentage", `${review.attendancePct}%`],
      ]}
    >
      <ReviewFeedbackSection title="HR Feedback" stage={review.hr} role="HR" />
    </Modal>
  );
}

const SCORE_FIELDS = [
  { key: "attendance", label: "Attendance & Punctuality", max: 5 },
  { key: "delivery", label: "Production / Delivery", max: 5 },
  { key: "quality", label: "Quality", max: 5 },
  { key: "teamLead", label: "Team Lead Review", max: 2 },
] as const;

export function TeamReviewModal({ review, lead, onClose, onSubmit }: {
  review: TeamReview;
  lead: string;
  onClose: () => void;
  onSubmit: (input: TeamReviewInput) => Promise<void>;
}) {
  const [values, setValues] = useState({ attendance: "", delivery: "", quality: "", teamLead: "", description: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editable = review.teamLead.status === "Pending";
  const final = isFinal(review);
  const waiting = editable ? "Pending Team Lead Review" : "Pending HR Review";

  async function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = SCORE_FIELDS.find(({ key, max }) => {
      const score = Number(values[key]);
      return values[key].trim() === "" || !(score >= 0 && score <= max) || !Number.isInteger(score * 2);
    });
    if (invalid) {
      setError(`${invalid.label} must be between 0 and ${invalid.max}, in steps of 0.5.`);
      return;
    }
    if (!values.description.trim()) {
      setError("Team Lead feedback description is required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        attendance: Number(values.attendance),
        delivery: Number(values.delivery),
        quality: Number(values.quality),
        teamLead: Number(values.teamLead),
        description: values.description.trim(),
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit feedback.");
    } finally {
      setSaving(false);
    }
  }

  const summary: Array<[string, ReactNode]> = [
    ["Employee Name", review.memberName],
    ["Employee ID", review.memberId],
    ["Month", formatMonth(review.month)],
    [editable ? "Present Days" : "Working Days", review.presentDays],
  ];
  if (!editable) {
    summary.push(
      ["Attendance & Punctuality", `${review.attendance}/5`],
      ["Production / Delivery", `${review.delivery}/5`],
      ["Quality", `${review.quality}/5`],
      ["Team Lead Review", review.teamLead.status === "Completed" ? review.teamLead.feedback.score : waiting],
      ["HR Review (maximum 3)", review.hr.status === "Completed" ? review.hr.feedback.score : waiting],
      ["PACE-20 Total (out of 20)", final ? reviewTotal(review) : waiting],
      ["PACE-20 Percentage", final ? percent(reviewTotal(review)) : waiting],
    );
  }

  return (
    <Modal status={final ? "Completed" : "Pending"} onClose={onClose} summary={summary}>
      {editable ? (
        <form className="tl-perf-form" onSubmit={submit} noValidate>
          <h3>Team Lead Feedback</h3>
          <fieldset className="feedback-detail-card">
            <p>FEEDBACK BY<strong>{lead}</strong></p>
            {SCORE_FIELDS.map(({ key, label, max }) => (
              <label key={key}>
                <span>{label} (maximum {max}) <i>*</i></span>
                <input
                  type="number"
                  min={0}
                  max={max}
                  step={0.5}
                  required
                  placeholder={`Enter score / ${max}`}
                  value={values[key]}
                  onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                />
              </label>
            ))}
            <label className="is-wide">
              <span>Team Lead feedback description <i>*</i></span>
              <textarea
                rows={3}
                required
                placeholder="Enter feedback description..."
                value={values.description}
                onChange={(e) => setValues({ ...values, description: e.target.value })}
              />
            </label>
          </fieldset>
          {error && <p className="tl-perf-form__error" role="alert">{error}</p>}
          <h3>Feedback Flow</h3>
          <FeedbackFlow teamLead={review.teamLead} hr={review.hr} />
          <div className="tl-perf-form__actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Submit</button>
          </div>
        </form>
      ) : (
        <>
          <ReviewFeedbackSection title="Team Lead Feedback" stage={review.teamLead} role="Team Lead" />
          <h3>Feedback Flow</h3>
          <FeedbackFlow teamLead={review.teamLead} hr={review.hr} />
        </>
      )}
    </Modal>
  );
}
