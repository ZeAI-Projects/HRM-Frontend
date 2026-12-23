import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { ClockIcon } from "@/assets/icons";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { getDashboardRouteForRole } from "@/features/authentication/roles";
import { PERFORMANCE_FEEDBACK_RECORDS } from "@/features/performance/data/performanceFeedback.data";
import {
  FeedbackFlow,
  FeedbackStatusBadge,
  GridFilterPopover,
  ReviewFeedbackSection,
  feedbackStatusLabel,
  getMonthOrdinal,
  getOverallReviewStatus,
  incompleteReviewLabel,
  monthSortValue,
  reviewStageSummary,
} from "@/features/performance/pages/PerformancePage";
import type {
  FeedbackReviewStatus,
  PerformanceFeedbackDetails,
  PerformanceFeedbackRecord,
} from "@/features/performance/types/performanceFeedback.types";
import { PerformanceTabs } from "@/features/teamLead/components/TeamPerformanceShared";
import { getHrApprovalLabel } from "@/features/requests/approvalUtils";
import { useAppSelector } from "@/hooks/useAppSelector";
import { rowActivationProps } from "@/utils/rowActivation";
import {
  compareNumberValues,
  compareTextValues,
  numberSortValue,
  prioritySortValue,
  sortRows,
  type SortDirection,
} from "@/utils/sorting";
import "@/features/performance/pages/PerformancePage.css";
import "@/features/teamLead/styles/teamPerformance.css";
import "./hrPerformance.css";

const HR_TEAM_LEAD_IDS: string[] = ["ZeAI002", "ZeAI021", "ZeAI022", "ZeAI023"];

const HR_SCORE_CATEGORIES = [
  { key: "teamPerformance", label: "Team Employee Performance", max: 8 },
  { key: "productivity", label: "Productivity & Target Achievement", max: 4 },
  { key: "quality", label: "Quality & Error Management", max: 3 },
  { key: "attendance", label: "Attendance & Discipline", max: 2 },
  { key: "management", label: "Team Management & Employee Development", max: 3 },
] as const;
const HR_SCORE_TOTAL = 20;

const HR_MY_SCORE_CATEGORIES = [
  {
    key: "teamPerformance",
    label: "Overall Department Employee Performance",
    max: 8,
  },
  {
    key: "productivity",
    label: "Department Productivity & Target Achievement",
    max: 4,
  },
  { key: "quality", label: "Manager Performance & Accountability", max: 3 },
  {
    key: "attendance",
    label: "Department Quality & Operational Efficiency",
    max: 3,
  },
  {
    key: "management",
    label: "Leadership, Planning & Employee Development",
    max: 2,
  },
] as const;

const HR_TEAM_LEAD_MEMBERS = [
  ["Maya Chen", "ZeAI002"],
  ["Alex Martin", "ZeAI021"],
  ["Karthik S", "ZeAI022"],
  ["Divya Menon", "ZeAI023"],
] as const;

const HR_MANAGER_MEMBERS = [["Gray Williams", "ZeAI004"]] as const;

const HR_MANAGER_IDS: string[] = HR_MANAGER_MEMBERS.map(([, id]) => id);

const HR_EXECUTIVE_MEMBERS = [
  ["Priya Nair", "ZeAI003"],
  ["Kiran Shah", "ZeAI031"],
  ["Neelam Joshi", "ZeAI032"],
  ["Sameer Khan", "ZeAI033"],
] as const;

const HR_EXECUTIVE_IDS: string[] = HR_EXECUTIVE_MEMBERS.map(([, id]) => id);

const HR_TEAM_MEMBERS = [
  ["Arjun Nair", "ZeAI005"],
  ["Sneha Kulkarni", "ZeAI006"],
  ["Neha Kapoor", "ZeAI007"],
  ["Rohan Deshmukh", "ZeAI008"],
  ["Kavya Subramanian", "ZeAI009"],
] as const;

const REVIEW_MONTHS = [
  "December 2026",
  "November 2026",
  "October 2026",
  "September 2026",
  "August 2026",
  "July 2026",
  "June 2026",
  "May 2026",
  "April 2026",
  "March 2026",
  "February 2026",
  "January 2026",
];

type ScoreCategory = { key: string; label: string; max: number };

function splitPaceScore(
  total: number,
  categories: readonly ScoreCategory[] = HR_SCORE_CATEGORIES,
): Record<string, number> {
  const target = Math.min(HR_SCORE_TOTAL, Math.max(0, Math.round(total)));
  const scores = categories.map((c) =>
    Math.floor((target * c.max) / HR_SCORE_TOTAL),
  );
  let rest = target - scores.reduce((sum, n) => sum + n, 0);
  for (let i = 0; rest > 0; i = (i + 1) % scores.length) {
    if (scores[i] < categories[i].max) {
      scores[i] += 1;
      rest -= 1;
    }
  }
  return Object.fromEntries(categories.map((c, i) => [c.key, scores[i]]));
}

function applyHrSubmission(
  record: PerformanceFeedbackRecord,
  submitted: PerformanceFeedbackDetails,
): PerformanceFeedbackRecord {
  const next: PerformanceFeedbackRecord = {
    ...record,
    hr: { status: "Completed", feedback: submitted },
  };
  if (!submitted.categoryScores) return next;
  const total = Object.values(submitted.categoryScores).reduce(
    (sum, n) => sum + n,
    0,
  );
  return {
    ...next,
    paceScore: total,
    percentage: `${((total / HR_SCORE_TOTAL) * 100).toFixed(1)} %`,
  };
}

function enforceTeamReviewFlow(
  record: PerformanceFeedbackRecord,
): PerformanceFeedbackRecord {
  const tlStatus = record.teamLead.status;
  if (tlStatus === "Completed") return record;
  if (tlStatus === "Rejected" && record.hr.status === "Not sent") return record;
  return { ...record, hr: { status: "Not sent" } };
}

function teamGridStatusLabel(status: FeedbackReviewStatus): string {
  if (status === "Completed") return "Approved";
  if (status === "Rejected") return "Declined";
  return status;
}

const FEEDBACK_STATUS_ORDER = ["Not sent", "Pending", "Completed", "Rejected"];

type FeedbackSortKey =
  | "employee"
  | "month"
  | "attendance"
  | "paceScore"
  | "percentage"
  | "teamLead"
  | "hr"
  | "overall";

function feedbackSortValue(
  row: PerformanceFeedbackRecord,
  key: FeedbackSortKey,
): number | string | null {
  switch (key) {
    case "employee":
      return row.employeeName;
    case "month":
      return monthSortValue(row.month);
    case "attendance":
      return numberSortValue(row.attendance);
    case "paceScore":
      return row.paceScore;
    case "percentage":
      return numberSortValue(row.percentage);
    case "teamLead":
      return prioritySortValue(row.teamLead.status, FEEDBACK_STATUS_ORDER);
    case "hr":
      return prioritySortValue(row.hr.status, FEEDBACK_STATUS_ORDER);
    case "overall":
      return prioritySortValue(
        getOverallReviewStatus(row),
        FEEDBACK_STATUS_ORDER,
      );
  }
}

function HrMyFeedbackModal({
  record,
  user,
  isManager,
  onClose,
}: {
  record: PerformanceFeedbackRecord;
  user: { name: string; id: string };
  isManager?: boolean;
  onClose: () => void;
}) {
  const completed = record.hr.status === "Completed";
  const stored =
    record.hr.status === "Completed" ? record.hr.feedback.categoryScores : undefined;
  const fallback = (() => {
    const target = Math.min(HR_SCORE_TOTAL, Math.max(0, Math.round(record.paceScore)));
    const scores = HR_MY_SCORE_CATEGORIES.map((c) =>
      Math.floor((target * c.max) / HR_SCORE_TOTAL),
    );
    let rest = target - scores.reduce((sum, n) => sum + n, 0);
    for (let i = 0; rest > 0; i = (i + 1) % scores.length) {
      if (scores[i] < HR_MY_SCORE_CATEGORIES[i].max) {
        scores[i] += 1;
        rest -= 1;
      }
    }
    return Object.fromEntries(
      HR_MY_SCORE_CATEGORIES.map((c, i) => [c.key, scores[i]]),
    );
  })();
  const scores = completed ? (stored ?? fallback) : null;
  const pendingText = feedbackStatusLabel(record.hr.status, isManager ? "Pending Review" : "Pending HR Review");
  const value = (content: ReactNode) =>
    completed ? (
      <strong>{content}</strong>
    ) : (
      <strong className="hr-pending-value">{pendingText}</strong>
    );

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="performance-feedback-modal hr-feedback-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hr-my-feedback-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <h2 id="hr-my-feedback-title">{isManager ? "Feedback Details" : "HR Manager Feedback Details"}</h2>
            <p>View employee performance and feedback.</p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <FeedbackStatusBadge
              status={record.hr.status}
              label={feedbackStatusLabel(record.hr.status, "Pending")}
            />
            <button type="button" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label>
              <span>Employee Name</span>
              <strong>{user.name}</strong>
            </label>
            <label>
              <span>Employee ID</span>
              <strong>{user.id}</strong>
            </label>
            <label>
              <span>Month</span>
              <strong>{record.month}</strong>
            </label>
            <label>
              <span>Present Days</span>
              <strong>{record.workingDays}</strong>
            </label>
            {HR_MY_SCORE_CATEGORIES.map((category) => (
              <label key={category.key}>
                <span>{category.label}</span>
                {value(`${scores?.[category.key] ?? 0}/${category.max}`)}
              </label>
            ))}
            <label>
              <span>Attendance Percentage</span>
              <strong>{record.attendance}</strong>
            </label>
            <label>
              <span>PACE-20 Percentage</span>
              {value(record.percentage)}
            </label>
          </div>
          <ReviewFeedbackSection
            title={isManager ? "Feedback" : "HR Feedback"}
            stage={
              isManager && record.hr.status === "Completed"
                ? {
                    ...record.hr,
                    feedback: { ...record.hr.feedback, reviewer: "Alex Martin" },
                  }
                : record.hr
            }
            role="HR"
            hideRoleLabel={isManager}
          />
        </div>
      </section>
    </div>
  );
}

function HrTeamLeadFeedbackModal({
  record,
  reviewer,
  onClose,
  onSubmit,
  categories = HR_SCORE_CATEGORIES,
  readOnly = false,
  entryHeading = "HR Feedback Entry",
}: {
  categories?: readonly ScoreCategory[];
  record: PerformanceFeedbackRecord;
  reviewer: { name: string; id: string };
  onClose: () => void;
  onSubmit: (details: PerformanceFeedbackDetails) => void;
  readOnly?: boolean;
  entryHeading?: string;
}) {
  const [scores, setScores] = useState<Record<string, string>>({});
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const status = record.hr.status;
  const canSubmit = !readOnly && status === "Pending";
  const completed = record.hr.status === "Completed";
  const pendingText = canSubmit
    ? "Pending HR Entry"
    : feedbackStatusLabel(status, "Pending HR Entry");
  const value = (content: ReactNode) =>
    completed ? (
      <strong>{content}</strong>
    ) : (
      <strong className="hr-pending-value">{pendingText}</strong>
    );

  function submit() {
    const entered: Record<string, number> = {};
    for (const category of categories) {
      const raw = (scores[category.key] ?? "").trim();
      const score = Number(raw);
      if (
        raw === "" ||
        !Number.isInteger(score) ||
        score < 0 ||
        score > category.max
      ) {
        setError(
          `${category.label}: enter a whole number from 0 to ${category.max}.`,
        );
        return;
      }
      entered[category.key] = score;
    }
    if (!description.trim()) {
      setError("Enter the HR feedback description.");
      return;
    }
    const total = Object.values(entered).reduce((sum, n) => sum + n, 0);
    onSubmit({
      reviewer: reviewer.name,
      score: `${total}/${HR_SCORE_TOTAL}`,
      description: description.trim(),
      categoryScores: entered,
    });
  }

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="performance-feedback-modal hr-feedback-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hr-lead-feedback-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <h2 id="hr-lead-feedback-title">Employee Feedback Details</h2>
            <p>
              {canSubmit
                ? "Review employee performance and submit HR feedback."
                : "View employee performance and HR feedback."}
            </p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <FeedbackStatusBadge
              status={status}
              label={feedbackStatusLabel(status, "Pending")}
            />
            <button type="button" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label>
              <span>Employee Name</span>
              <strong>{record.employeeName}</strong>
            </label>
            <label>
              <span>Employee ID</span>
              <strong>{record.employeeId}</strong>
            </label>
            <label>
              <span>Month</span>
              <strong>{record.month}</strong>
            </label>
            <label>
              <span>Present Days</span>
              <strong>{record.workingDays}</strong>
            </label>
            <label>
              <span>PACE-20 Percentage</span>
              {value(record.percentage)}
            </label>
            <label>
              <span>PACE-20 Total (out of 20)</span>
              {value(record.paceScore)}
            </label>
            <label>
              <span>Attendance Percentage</span>
              {value(record.attendance)}
            </label>
          </div>

          {canSubmit ? (
            <>
              <h3>{entryHeading}</h3>
              <section className="hr-lead-entry">
                <div className="hr-lead-entry__by">
                  <span>Feedback by</span>
                  <strong>
                    {reviewer.name} – {reviewer.id}
                  </strong>
                </div>
                <div className="hr-score-grid">
                  {categories.map((category) => (
                    <label key={category.key}>
                      <span>
                        {category.label} <i className="hr-req" aria-hidden="true">*</i>
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={category.max}
                        step={1}
                        inputMode="numeric"
                        required
                        placeholder={`Enter score / ${category.max}`}
                        value={scores[category.key] ?? ""}
                        onChange={(event) => {
                          setScores((current) => ({
                            ...current,
                            [category.key]: event.target.value,
                          }));
                          setError(null);
                        }}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  <span>
                    HR Feedback Description{" "}
                    <i className="hr-req" aria-hidden="true">*</i>
                  </span>
                  <textarea
                    rows={4}
                    required
                    placeholder="Enter feedback description..."
                    value={description}
                    onChange={(event) => {
                      setDescription(event.target.value);
                      setError(null);
                    }}
                  />
                </label>
                {error && (
                  <p className="hr-form-error" role="alert">
                    {error}
                  </p>
                )}
              </section>
            </>
          ) : completed && record.hr.status === "Completed" ? (
            <>
              <h3>HR Feedback</h3>
              <section className="hr-lead-entry hr-lead-entry--readonly">
                <div className="hr-lead-entry__by">
                  <span>Feedback by</span>
                  <strong>{record.hr.feedback.reviewer}</strong>
                </div>
                <div className="hr-score-grid">
                  {categories.map((category) => {
                    const catScores =
                      record.hr.status === "Completed"
                        ? (record.hr.feedback.categoryScores ??
                          splitPaceScore(record.paceScore, categories))
                        : {};
                    return (
                      <label key={category.key}>
                        <span>{category.label}</span>
                        <strong>
                          {catScores[category.key] ?? 0}/{category.max}
                        </strong>
                      </label>
                    );
                  })}
                </div>
                <div className="hr-lead-entry__desc">
                  <span>HR Feedback Description</span>
                  <p>{record.hr.feedback.description}</p>
                </div>
              </section>
            </>
          ) : (
            <ReviewFeedbackSection title="HR Feedback" stage={record.hr} role="HR" />
          )}
        </div>
        {canSubmit && (
          <footer className="hr-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={submit}>
              Submit
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}

function HrEmployeeFeedbackModal({
  record,
  reviewer,
  isTeamEntry,
  readOnly = false,
  onClose,
  onSubmit,
}: {
  record: PerformanceFeedbackRecord;
  reviewer: string;
  isTeamEntry: boolean;
  readOnly?: boolean;
  onClose: () => void;
  onSubmit: (details: PerformanceFeedbackDetails) => void;
}) {
  const [hrScore, setHrScore] = useState("");
  const [hrDescription, setHrDescription] = useState("");
  const [hrError, setHrError] = useState<string | null>(null);
  const canSubmitHr = !readOnly && isTeamEntry && record.hr.status === "Pending";

  const overallStatus = getOverallReviewStatus(record);
  const allReviewsCompleted =
    record.teamLead.status === "Completed" && record.hr.status === "Completed";
  const incompleteLabel = incompleteReviewLabel(record);

  function submit() {
    const score = Number(hrScore);
    if (
      hrScore.trim() === "" ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > 3
    ) {
      setHrError("Enter a whole-number HR review score between 0 and 3.");
      return;
    }
    if (!hrDescription.trim()) {
      setHrError("Enter HR feedback for this employee.");
      return;
    }
    onSubmit({
      reviewer,
      score: `${score}/3`,
      description: hrDescription.trim(),
    });
  }

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="performance-feedback-modal hr-feedback-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hr-emp-feedback-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <h2 id="hr-emp-feedback-title">Employee Feedback Details</h2>
            <p>
              {canSubmitHr
                ? "Review employee performance and submit HR feedback."
                : "View employee performance and feedback."}
            </p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <FeedbackStatusBadge status={overallStatus} />
            <button type="button" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label>
              <span>Employee Name</span>
              <strong>{record.employeeName}</strong>
            </label>
            <label>
              <span>Employee ID</span>
              <strong>{record.employeeId}</strong>
            </label>
            <label>
              <span>Month</span>
              <strong>{record.month}</strong>
            </label>
            <label>
              <span>Present Days</span>
              <strong>{record.workingDays}</strong>
            </label>
            <label>
              <span>Attendance &amp; Punctuality</span>
              <strong>{record.attendancePunctuality}</strong>
            </label>
            <label>
              <span>Production / Delivery</span>
              <strong>{record.productionDelivery}</strong>
            </label>
            <label>
              <span>Quality</span>
              <strong>{record.quality}</strong>
            </label>
            <label>
              <span>Team Lead Review</span>
              {record.teamLead.status === "Completed" ? (
                <strong>{reviewStageSummary(record.teamLead)}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={record.teamLead.status}
                  label={reviewStageSummary(record.teamLead)}
                />
              )}
            </label>
            <label>
              <span>HR Review (maximum 3)</span>
              {record.hr.status === "Completed" ? (
                <strong>{reviewStageSummary(record.hr)}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={record.hr.status}
                  label={
                    canSubmitHr
                      ? "Pending Entry"
                      : reviewStageSummary(record.hr)
                  }
                />
              )}
            </label>
            <label>
              <span>PACE-20 Total (out of 20)</span>
              {allReviewsCompleted ? (
                <strong>{record.paceScore}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={overallStatus}
                  label={incompleteLabel}
                />
              )}
            </label>
            <label>
              <span>PACE-20 Percentage</span>
              {allReviewsCompleted ? (
                <strong>{record.percentage}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={overallStatus}
                  label={incompleteLabel}
                />
              )}
            </label>
          </div>
          <ReviewFeedbackSection
            title="Team Lead Feedback"
            stage={record.teamLead}
            role="Team Lead"
          />
          {canSubmitHr ? (
            <>
              <h3>HR Feedback Entry</h3>
              <section className="hr-feedback-entry">
                <div className="hr-feedback-entry__score">
                  <label>
                    <span>HR REVIEW SCORE</span>
                    <small>Maximum score: 3</small>
                    <input
                      type="number"
                      min={0}
                      max={3}
                      step={1}
                      inputMode="numeric"
                      placeholder="Enter score / 3"
                      value={hrScore}
                      onChange={(event) => {
                        setHrScore(event.target.value);
                        setHrError(null);
                      }}
                    />
                  </label>
                  <div>
                    <span>HR REVIEW STATUS</span>
                    <FeedbackStatusBadge status="Pending" />
                  </div>
                </div>
                <label className="hr-feedback-entry__text">
                  <span>HR FEEDBACK DESCRIPTION</span>
                  <textarea
                    rows={4}
                    placeholder="Enter HR feedback for this employee..."
                    value={hrDescription}
                    onChange={(event) => {
                      setHrDescription(event.target.value);
                      setHrError(null);
                    }}
                  />
                </label>
                {hrError && (
                  <p className="hr-form-error" role="alert">
                    {hrError}
                  </p>
                )}
              </section>
            </>
          ) : (
            <ReviewFeedbackSection title="HR Feedback" stage={record.hr} role="HR" />
          )}
          <h3>Feedback Flow</h3>
          <FeedbackFlow teamLead={record.teamLead} hr={record.hr} />
        </div>
        {canSubmitHr && (
          <footer className="hr-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={submit}>
              Submit
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}

export function HrPerformanceFeedbackPage() {
  const [searchParams] = useSearchParams();
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const tabParam = searchParams.get("tab");
  const isAdmin = user.demoRole === "super-admin";
  const isManager = user.demoRole === "hr-manager";
  const activeGrid: "feedback" | "team" | "tl" | "hre" | "hrm" =
    tabParam === "team"
      ? "team"
      : tabParam === "tl"
        ? "tl"
        : tabParam === "hre" && (isManager || isAdmin)
          ? "hre"
          : (tabParam === "hrm" || !tabParam) && isAdmin
            ? "hrm"
            : isAdmin
              ? "hrm"
              : "feedback";
  const isTlGrid = activeGrid === "tl";
  const isHreGrid = activeGrid === "hre";
  const isHrmGrid = activeGrid === "hrm";
  // Grids with no Team Lead review stage.
  const hidesTlReview = isTlGrid || isHreGrid || isHrmGrid;
  const isTeamGrid = activeGrid !== "feedback";
  const isFeedbackGrid = activeGrid === "feedback";


  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [tlFilter, setTlFilter] = useState("all");
  const [hrFilter, setHrFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [draftTlFilter, setDraftTlFilter] = useState("all");
  const [draftHrFilter, setDraftHrFilter] = useState("all");
  const [draftStartDateFilter, setDraftStartDateFilter] = useState("");
  const [draftEndDateFilter, setDraftEndDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{
    key: FeedbackSortKey;
    direction: Exclude<SortDirection, null>;
  } | null>(null);
  const [selected, setSelected] = useState<PerformanceFeedbackRecord | null>(
    null,
  );
  const [hrSubmissions, setHrSubmissions] = useState<
    Record<string, PerformanceFeedbackDetails>
  >({});

  useEffect(() => {
    setPage(1);
    setSearch("");
    setFilterOpen(false);
    setTlFilter("all");
    setHrFilter("all");
    setStartDateFilter("");
    setEndDateFilter("");
    setSort(null);
    setSelected(null);
  }, [activeGrid]);

  const baseRecords = useMemo(() => {
    if (!isTeamGrid) return PERFORMANCE_FEEDBACK_RECORDS;
    return PERFORMANCE_FEEDBACK_RECORDS.slice(0, REVIEW_MONTHS.length).map(
      (record, index) => {
        const roster = isHrmGrid
          ? HR_MANAGER_MEMBERS
          : isHreGrid
            ? HR_EXECUTIVE_MEMBERS
            : isTlGrid
              ? HR_TEAM_LEAD_MEMBERS
              : HR_TEAM_MEMBERS;
        const member = roster[index % roster.length];
        return {
          ...record,
          employeeName: member[0],
          employeeId: member[1],
          month: REVIEW_MONTHS[index],
          ...(HR_TEAM_LEAD_IDS.includes(member[1]) ||
          HR_EXECUTIVE_IDS.includes(member[1]) ||
          HR_MANAGER_IDS.includes(member[1])
            ? {
                teamLead: {
                  status: "Completed" as const,
                  feedback: {
                    reviewer: "Not applicable",
                    score: "-",
                    description:
                      "Team lead review is not required for this role.",
                  },
                },
              }
            : {}),
        };
      },
    );
  }, [isTeamGrid, isTlGrid, isHreGrid, isHrmGrid]);

  const sourceRecords = useMemo(() => {
    if (!isTeamGrid) return baseRecords;
    return baseRecords.map((rawRecord) => {
      const record = enforceTeamReviewFlow(rawRecord);
      const submitted =
        hrSubmissions[`${record.employeeId}-${record.month}`];
      return submitted && record.hr.status === "Pending"
        ? applyHrSubmission(record, submitted)
        : record;
    });
  }, [baseRecords, hrSubmissions, isTeamGrid]);

  const teamTotal = sourceRecords.length;
  const teamCompleted = sourceRecords.filter(
    (r) => r.hr.status === "Completed",
  ).length;
  const teamPending = sourceRecords.filter(
    (r) => r.hr.status === "Pending",
  ).length;

  const filtered = useMemo(
    () =>
      sourceRecords.filter((row) => {
        const monthOrdinal = getMonthOrdinal(row.month);
        const startMonthOrdinal = startDateFilter
          ? getMonthOrdinal(startDateFilter)
          : null;
        const endMonthOrdinal = endDateFilter
          ? getMonthOrdinal(endDateFilter)
          : null;
        return (
          (isTeamGrid
            ? `${row.employeeName} ${row.employeeId} ${row.month}`
            : row.month
          )
            .toLowerCase()
            .includes(search.toLowerCase()) &&
          (tlFilter === "all" || row.teamLead.status === tlFilter) &&
          (hrFilter === "all" ||
            (isFeedbackGrid ? getOverallReviewStatus(row) : row.hr.status) ===
              hrFilter) &&
          (!startDateFilter ||
            (monthOrdinal !== null &&
              startMonthOrdinal !== null &&
              monthOrdinal >= startMonthOrdinal)) &&
          (!endDateFilter ||
            (monthOrdinal !== null &&
              endMonthOrdinal !== null &&
              monthOrdinal <= endMonthOrdinal))
        );
      }),
    [
      endDateFilter,
      hrFilter,
      isFeedbackGrid,
      isTeamGrid,
      search,
      sourceRecords,
      startDateFilter,
      tlFilter,
    ],
  );

  const sorted = useMemo(
    () =>
      sortRows(
        filtered,
        sort?.direction ?? null,
        (row) => (sort ? feedbackSortValue(row, sort.key) : null),
        sort?.key === "employee" ? compareTextValues : compareNumberValues,
      ),
    [filtered, sort],
  );

  const pageCount = Math.max(1, Math.ceil(sorted.length / 10));
  const safePage = Math.min(page, pageCount);
  const rows = sorted.slice((safePage - 1) * 10, safePage * 10);

  function toggleSort(key: FeedbackSortKey) {
    setPage(1);
    setSort((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "ascending" };
      }
      if (current.direction === "ascending") {
        return { key, direction: "descending" };
      }
      return null;
    });
  }

  function submitHrFeedback(details: PerformanceFeedbackDetails) {
    if (!selected) return;
    setHrSubmissions((current) => ({
      ...current,
      [`${selected.employeeId}-${selected.month}`]: details,
    }));
    setSelected(null);
  }

  const renderSortHeader = (label: string, key: FeedbackSortKey) => (
    <SortableTableHeader
      label={label}
      direction={sort?.key === key ? sort.direction : null}
      onSort={() => toggleSort(key)}
    />
  );

  const nextPendingHrManagerRecord = useMemo(
    () =>
      isHrmGrid
        ? sourceRecords.find((record) => record.hr.status === "Pending") ?? null
        : null,
    [isHrmGrid, sourceRecords],
  );

  return (
    <div className="performance-page tl-perf">
      <header className="performance-heading">
        <PageBackButton to={backRoute} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Performance Management</h1>
          <p>Employee Performance Reviews &amp; Monthly Feedback</p>
        </div>
        {isAdmin && isHrmGrid && nextPendingHrManagerRecord && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => setSelected(nextPendingHrManagerRecord)}
          >
            Create Feedback
          </button>
        )}
      </header>
      <PerformanceTabs
        mine={isAdmin ? undefined : "My Performance"}
        team="Team Performance"
        extra={[
          ...(isAdmin ? [{ key: "hrm", label: "HR Manager Performance" }] : []),
          ...(isManager || isAdmin
            ? [{ key: "hre", label: "HR Executive Performance" }]
            : []),
          { key: "tl", label: "Team Lead Performance" },
        ]}
      />

      {isTeamGrid && (
        <section className="tl-perf-kpis" aria-label="Feedback summary">
          {[
            ["Total Performance Reviews", teamTotal, "No of Feedback Reviews", "purple"],
            ["Completed Feedback", teamCompleted, "No of HR Feedback Completed", "green"],
            ["Pending Feedback", teamPending, "No of HR Feedback Pending", "amber"],
          ].map(([title, value, note, tone]) => (
            <article className="card" key={title}>
              <span className={`tl-perf-kpis__icon is-${tone}`} aria-hidden="true">
                <ClockIcon />
              </span>
              <h2>{title}</h2>
              <div>
                <strong>{value}</strong>
                <p>{note}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div>
            <h2>
              {isHrmGrid
                ? "HR Manager Feedback"
                : isHreGrid
                  ? "HR Executive Feedback"
                  : isTlGrid
                    ? "Team Lead Feedback"
                    : isTeamGrid
                      ? "Team Feedback"
                      : "My Feedback"}
            </h2>
            <p>
              {isHrmGrid
                ? "10 requests per page · Monthly feedback reviews for HR Manager"
                : isHreGrid
                  ? "10 requests per page · Monthly feedback reviews of HR executives"
                  : isTlGrid
                    ? "10 requests per page · Monthly feedback reviews of team leads"
                    : isTeamGrid
                      ? "10 requests per page · Historical monthly feedback reviews"
                      : "10 reviews per page · My historical monthly feedback reviews"}
            </p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={
                  isTeamGrid
                    ? "Search by employee name, id, month"
                    : "Search by Month"
                }
              />
            </label>
            <GridFilterPopover
              label="Feedback"
              open={filterOpen}
              onOpenChange={setFilterOpen}
              onBeforeOpen={() => {
                setDraftTlFilter(tlFilter);
                setDraftHrFilter(hrFilter);
                setDraftStartDateFilter(startDateFilter);
                setDraftEndDateFilter(endDateFilter);
              }}
              onClear={() => {
                setDraftTlFilter("all");
                setDraftHrFilter("all");
                setDraftStartDateFilter("");
                setDraftEndDateFilter("");
              }}
              onApply={() => {
                setTlFilter(isFeedbackGrid ? "all" : draftTlFilter);
                setHrFilter(draftHrFilter);
                setStartDateFilter(draftStartDateFilter);
                setEndDateFilter(draftEndDateFilter);
                setPage(1);
              }}
            >
              <label>
                <span>Start Date</span>
                <DateFilterInput
                  ariaLabel="Feedback start date"
                  value={draftStartDateFilter}
                  onChange={setDraftStartDateFilter}
                />
              </label>
              <label>
                <span>End Date</span>
                <DateFilterInput
                  ariaLabel="Feedback end date"
                  value={draftEndDateFilter}
                  onChange={setDraftEndDateFilter}
                />
              </label>
              {isFeedbackGrid ? (
                <label>
                  <span>{getHrApprovalLabel(user.demoRole)}</span>
                  <select
                    value={draftHrFilter}
                    onChange={(event) => setDraftHrFilter(event.target.value)}
                  >
                    <option value="all">Select</option>
                    <option value="Completed">Approved</option>
                    <option value="Pending">Pending</option>
                    <option value="Not sent">Not sent</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </label>
              ) : (
                <>
                  {!hidesTlReview && (
                  <label>
                    <span>TL Feedback</span>
                    <select
                      value={draftTlFilter}
                      onChange={(event) => setDraftTlFilter(event.target.value)}
                    >
                      <option value="all">Select</option>
                      <option value="Completed">Approved</option>
                      <option value="Pending">Pending</option>
                      <option value="Not sent">Not sent</option>
                      <option value="Rejected">Declined</option>
                    </select>
                  </label>
                  )}
                  <label>
                    <span>{isHreGrid || isHrmGrid ? "Approval" : "HR Feedback"}</span>
                    <select
                      value={draftHrFilter}
                      onChange={(event) => setDraftHrFilter(event.target.value)}
                    >
                      <option value="all">Select</option>
                      <option value="Completed">Approved</option>
                      <option value="Pending">Pending</option>
                      <option value="Not sent">Not sent</option>
                      <option value="Rejected">Declined</option>
                    </select>
                  </label>
                </>
              )}
            </GridFilterPopover>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table tl-perf-table">
            <thead>
              <tr>
                {isTeamGrid && renderSortHeader("Employee", "employee")}
                {renderSortHeader("Month", "month")}
                {renderSortHeader("Attendance", "attendance")}
                {renderSortHeader("PACE-20 Score", "paceScore")}
                {renderSortHeader("PACE-20 %", "percentage")}
                {isFeedbackGrid ? (
                  renderSortHeader(getHrApprovalLabel(user.demoRole), "overall")
                ) : (
                  <>
                    {!hidesTlReview && renderSortHeader("TL Feedback", "teamLead")}
                    {renderSortHeader(isHreGrid || isHrmGrid ? "Approval" : "HR Feedback", "hr")}
                  </>
                )}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={`${row.employeeId}-${row.month}`}
                  {...rowActivationProps(
                    () => setSelected(row),
                    `View ${row.month} feedback details`,
                  )}
                >
                  {isTeamGrid && (
                    <td>
                      <strong className="performance-employee-name">
                        {row.employeeName}
                      </strong>
                      <small className="performance-employee-id">
                        {row.employeeId}
                      </small>
                    </td>
                  )}
                  <td>{row.month}</td>
                  <td>{row.attendance}</td>
                  <td>{row.paceScore}</td>
                  <td>{row.percentage}</td>
                  {isFeedbackGrid ? (
                    <td>
                      {(() => {
                        const overall = getOverallReviewStatus(row);
                        return (
                          <FeedbackStatusBadge
                            status={overall}
                            label={overall === "Completed" ? "Approved" : overall}
                          />
                        );
                      })()}
                    </td>
                  ) : (
                    <>
                      {!hidesTlReview && (
                        <td>
                          <FeedbackStatusBadge
                            status={row.teamLead.status}
                            label={teamGridStatusLabel(row.teamLead.status)}
                          />
                        </td>
                      )}
                      <td>
                        <FeedbackStatusBadge
                          status={row.hr.status}
                          label={teamGridStatusLabel(row.hr.status)}
                        />
                      </td>
                    </>
                  )}
                  <td>
                    <button
                      type="button"
                      className="btn-secondary performance-view-details"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelected(row);
                      }}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>
            Showing {filtered.length ? (safePage - 1) * 10 + 1 : 0}-
            {Math.min(safePage * 10, filtered.length)} of {filtered.length}{" "}
            feedbacks
          </span>
          <PaginationControls
            page={safePage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </div>
      </section>

      {selected &&
        (isFeedbackGrid ? (
          <HrMyFeedbackModal
            record={selected}
            user={user}
            isManager={user.demoRole === "hr-manager"}
            onClose={() => setSelected(null)}
          />
        ) : HR_TEAM_LEAD_IDS.includes(selected.employeeId) ||
          HR_EXECUTIVE_IDS.includes(selected.employeeId) ||
          HR_MANAGER_IDS.includes(selected.employeeId) ? (
          <HrTeamLeadFeedbackModal
            categories={
              HR_EXECUTIVE_IDS.includes(selected.employeeId) ||
              HR_MANAGER_IDS.includes(selected.employeeId)
                ? HR_MY_SCORE_CATEGORIES
                : HR_SCORE_CATEGORIES
            }
            record={selected}
            reviewer={user}
            readOnly={isAdmin && !HR_MANAGER_IDS.includes(selected.employeeId)}
            entryHeading={isAdmin ? "Admin Feedback Entry" : "HR Feedback Entry"}
            onClose={() => setSelected(null)}
            onSubmit={submitHrFeedback}
          />
        ) : (
          <HrEmployeeFeedbackModal
            record={selected}
            reviewer={user.name}
            isTeamEntry
            readOnly={isAdmin}
            onClose={() => setSelected(null)}
            onSubmit={submitHrFeedback}
          />
        ))}
    </div>
  );
}
