import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon, BarChartSquareIcon, TrendLineIcon } from "@/assets/icons";
import DateInput from "@/components/common/DateInput";
import "./PerformancePage.css";

export type PerformanceView = "dashboard" | "performance" | "appraisals";

interface PerformancePageProps {
  view: PerformanceView;
}

const FEEDBACK_ROWS = [
  { month: "November 2026", attendance: "94.6 %", score: 18, percentage: "94.6 %", tl: "Completed" },
  { month: "October 2026", attendance: "74.6 %", score: 16, percentage: "74.6 %", tl: "Completed" },
  { month: "September 2026", attendance: "92.1 %", score: 17, percentage: "92.1 %", tl: "Pending" },
  { month: "August 2026", attendance: "84.6 %", score: 18, percentage: "84.6 %", tl: "Completed" },
  { month: "July 2026", attendance: "98.6 %", score: 19, percentage: "98.6 %", tl: "Pending" },
  { month: "June 2026", attendance: "80.6 %", score: 18, percentage: "80.6 %", tl: "Completed" },
  { month: "May 2026", attendance: "98.6 %", score: 19, percentage: "98.6 %", tl: "Pending" },
  { month: "April 2026", attendance: "94.6 %", score: 17, percentage: "94.6 %", tl: "Completed" },
  { month: "March 2026", attendance: "94.6 %", score: 19, percentage: "94.6 %", tl: "Completed" },
  { month: "February 2026", attendance: "94.6 %", score: 16, percentage: "94.6 %", tl: "Pending" },
] as const;

const APPRAISALS = [
  { type: "Salary Revision", appraisal: "10%", by: "Alex Martin", created: "27 Jul 2026" },
  { type: "Promotion", appraisal: "Senior Manager", by: "Alex Martin", created: "12 May 2026" },
  { type: "Salary Revision", appraisal: "5%", by: "Alex Martin", created: "10 March 2026" },
  { type: "Salary Revision", appraisal: "2%", by: "Alex Martin", created: "05 Jan 2026" },
  { type: "Salary Revision", appraisal: "3%", by: "Alex Martin", created: "15 Dec 2026" },
  { type: "Promotion", appraisal: "Manager", by: "Alex Martin", created: "13 Dec 2026" },
  { type: "Salary Revision", appraisal: "4%", by: "Alex Martin", created: "12 Dec 2026" },
  { type: "Salary Revision", appraisal: "6%", by: "Alex Martin", created: "08 Nov 2026" },
  { type: "Salary Revision", appraisal: "7%", by: "Alex Martin", created: "22 Oct 2026" },
  { type: "Promotion", appraisal: "Senior Associate", by: "Alex Martin", created: "19 Sep 2026" },
] as const;

const ALL_FEEDBACK_ROWS: Array<{
  month: string;
  attendance: string;
  score: number;
  percentage: string;
  tl: "Completed" | "Pending";
}> = [...FEEDBACK_ROWS];

for (let index = 11; index <= 90; index += 1) {
  ALL_FEEDBACK_ROWS.push({
    month: `Review ${index} 2026`,
    attendance: index % 3 === 0 ? "94.6 %" : index % 2 === 0 ? "92.1 %" : "98.6 %",
    score: index % 4 === 0 ? 16 : index % 3 === 0 ? 17 : 18,
    percentage: index % 3 === 0 ? "94.6 %" : index % 2 === 0 ? "92.1 %" : "98.6 %",
    tl: index % 3 === 0 ? "Pending" : "Completed",
  });
}

const ALL_APPRAISALS: Array<{ type: "Salary Revision" | "Promotion"; appraisal: string; by: string; created: string }> =
  [...APPRAISALS];
for (let index = 11; index <= 90; index += 1) {
  ALL_APPRAISALS.push({
    type: index % 4 === 0 ? "Promotion" : "Salary Revision",
    appraisal: index % 4 === 0 ? "Manager" : `${(index % 8) + 2}%`,
    by: "Alex Martin",
    created: `0${(index % 9) + 1} Oct 2026`,
  });
}

export function PerformancePage({ view }: PerformancePageProps) {
  if (view === "dashboard") return <PerformanceDashboard />;
  if (view === "performance") return <FeedbackGrid />;
  return <AppraisalsGrid />;
}

function PerformanceDashboard() {
  const navigate = useNavigate();
  return (
    <div className="performance-page">
      <header className="performance-heading">
        <button type="button" className="performance-back" aria-label="Back to Dashboard" onClick={() => navigate("/dashboard")}>
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>Performance Dashboard</h1>
          <p>Track your monthly PACE-20 score and feedback from your Team Lead and HR.</p>
        </div>
      </header>

      <section className="performance-kpi-grid" aria-label="Performance score summary">
        <article className="performance-kpi-card card">
          <span className="performance-kpi-card__icon"><BarChartSquareIcon /></span>
          <div>
            <h2>OVERALL PERFORMANCE PERCENTAGE</h2>
            <strong>88%</strong>
            <p>PACE-20 · 17.5 / 20</p>
          </div>
        </article>
        <article className="performance-kpi-card card">
          <span className="performance-kpi-card__icon"><TrendLineIcon /></span>
          <div>
            <h2>PRODUCTIVITY PERCENTAGE</h2>
            <strong>80%</strong>
            <p>From Production / Delivery · 4 / 5</p>
          </div>
        </article>
      </section>

      <section className="performance-trend card" aria-labelledby="performance-trend-title">
        <div className="performance-section-title">
          <span className="performance-section-title__icon"><BarChartSquareIcon /></span>
          <div>
            <h2 id="performance-trend-title">Performance Trend</h2>
            <p>Monthly PACE-20 percentage, May to October 2026</p>
          </div>
        </div>
        <TrendChart />
        <p className="performance-chart-note">Completed reviews only. The chart updates when a new feedback is completed.</p>
      </section>

      <section className="performance-six-grid" aria-label="Six month performance charts">
        <article className="performance-chart-card card">
          <div className="performance-section-title performance-section-title--small">
            <span className="performance-section-title__icon"><span aria-hidden="true">▦</span></span>
            <div>
              <h2>Attendance &amp; Punctuality</h2>
              <p>Last 6 months · score out of 5</p>
            </div>
          </div>
          <AttendanceChart />
          <div className="performance-chart-footer">6-month average 4.2 / 5</div>
        </article>
        <article className="performance-chart-card card">
          <div className="performance-section-title performance-section-title--small">
            <span className="performance-section-title__icon"><TrendLineIcon /></span>
            <div>
              <h2>Production / Delivery</h2>
              <p>Last 6 months · score out of 5</p>
            </div>
          </div>
          <DeliveryChart />
          <div className="performance-chart-footer">6-month average 3.8 / 5</div>
        </article>
      </section>

      <section className="latest-feedback card" aria-labelledby="latest-feedback-title">
        <div className="performance-section-title performance-section-title--small">
          <span className="performance-section-title__icon"><span aria-hidden="true">▱</span></span>
          <div>
            <h2 id="latest-feedback-title">Latest Feedback</h2>
            <p>Review month: October 2026</p>
          </div>
        </div>
        <div className="latest-feedback-grid">
          <article>
            <h3>TEAM LEAD</h3>
            <div className="latest-feedback-name">
              <strong>Alex Martin</strong>
              <b>2 / 2</b>
            </div>
            <p>Consistently delivered sprint commitments on time and took ownership of the design handoff.</p>
          </article>
          <article>
            <h3>HR</h3>
            <div className="latest-feedback-name">
              <strong>Meera Nair</strong>
              <b>2 / 3</b>
            </div>
            <p>Good attendance and punctuality with consistent professional conduct.</p>
          </article>
        </div>
      </section>
    </div>
  );
}

function TrendChart() {
  const values = [
    ["May", 78],
    ["Jun", 83],
    ["Jul", 85],
    ["Aug", 80],
    ["Sep", 92],
    ["Oct", 88],
  ];
  return (
    <div className="trend-chart" aria-label="PACE-20 performance trend chart">
      {[100, 80, 60, 40, 20, 0].map((tick) => (
        <span className="trend-chart__tick" style={{ bottom: `${tick}%` }} key={tick}>{tick}%</span>
      ))}
      <div className="trend-chart__plot">
        {values.map(([month, value]) => (
          <div className="trend-chart__bar-wrap" key={month}>
            <strong>{value}%</strong>
            <div className="trend-chart__bar" style={{ height: `${Number(value)}%` }} />
            <span>{month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttendanceChart() {
  const values = [4, 4.5, 4, 4, 4, 4.5];
  const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
  return (
    <div className="line-chart">
      <div className="line-chart__grid">
        {[5, 4, 3, 2, 1, 0].map((tick) => <span key={tick}>{tick}</span>)}
      </div>
      <div className="line-chart__bars">
        {values.map((value, index) => (
          <div className="line-chart__item" key={months[index]}>
            <b>{value}</b>
            <i style={{ height: `${value * 17}%` }} />
            <span>{months[index]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeliveryChart() {
  const values = [3.5, 4, 4, 3.5, 3.5, 4];
  const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
  return (
    <div className="delivery-chart">
      {[5, 4.5, 4, 3.5, 3].map((tick) => <div className="delivery-chart__row" key={tick}><span>{tick}</span></div>)}
      <div className="delivery-chart__points">
        {values.map((value, index) => (
      <div className="delivery-chart__point" style={{ left: `${(index / (values.length - 1)) * 100}%`, bottom: `${(value - 3) * 44}%` }} key={months[index]}>
            <b>{value}</b><i />
            <span>{months[index]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeedbackGrid() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [tlFilter, setTlFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<(typeof ALL_FEEDBACK_ROWS)[number] | null>(null);
  const filtered = useMemo(
    () =>
      ALL_FEEDBACK_ROWS.filter(
        (row) =>
          row.month.toLowerCase().includes(search.toLowerCase()) &&
          (tlFilter === "all" || row.tl === tlFilter),
      ),
    [search, tlFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);

  return (
    <div className="performance-page">
      <header className="performance-heading">
        <button type="button" className="performance-back" aria-label="Back to Dashboard" onClick={() => navigate("/dashboard")}><ArrowLeftIcon /></button>
        <div>
          <h1>Performance Management</h1>
          <p>Employee Performance Reviews &amp; Monthly Feedback</p>
        </div>
      </header>

      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div>
            <h2>My Feedback</h2>
            <p>10 reviews per page · My Historical Monthly Feedback Reviews</p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search b" />
            </label>
            <button type="button" className="btn-secondary" onClick={() => setFilterOpen(true)}>Filter</button>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table">
            <thead><tr><th>Month</th><th>Attendance</th><th>PACE-20 Score</th><th>PACE-20 Percentage</th><th>TL Feedback</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month} onClick={() => setSelected(row)}>
                  <td>{row.month}</td><td>{row.attendance}</td><td>{row.score}</td><td>{row.percentage}</td>
                  <td><span className={`feedback-status feedback-status--${row.tl.toLowerCase()}`}>{row.tl}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>Showing {filtered.length ? (page - 1) * 10 + 1 : 0}-{Math.min(page * 10, filtered.length)} of {filtered.length} feedbacks</span>
          <div>
            <button type="button" className="btn-secondary" disabled={page === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" className="btn-secondary" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
            <span>Page {page} of {pageCount}</span>
            <button type="button" className="btn-secondary" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button>
            <button type="button" className="btn-secondary" disabled={page === pageCount} onClick={() => setPage(pageCount)}>»</button>
          </div>
        </div>
      </section>

      {filterOpen && (
        <aside className="performance-filter-drawer" role="dialog" aria-label="Filter feedback">
          <div className="performance-filter-drawer__head"><h3>Filter</h3><button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filter">×</button></div>
          <label><span>Start Date</span><DateInput type="date" value={startDateFilter} onChange={(event) => setStartDateFilter(event.target.value)} /></label>
          <label><span>TL Feedback</span><select value={tlFilter} onChange={(event) => { setTlFilter(event.target.value); setPage(1); }}><option value="all">Select</option><option value="Completed">Completed</option><option value="Pending">Pending</option></select></label>
          <div className="performance-filter-drawer__actions">
            <button type="button" className="btn-secondary" onClick={() => { setTlFilter("all"); setStartDateFilter(""); setPage(1); }}>Clear</button>
            <button type="button" className="btn-primary" onClick={() => setFilterOpen(false)}>Apply Filter</button>
          </div>
        </aside>
      )}

      {selected && <FeedbackModal row={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function FeedbackModal({ row, onClose }: {
  row: { month: string; attendance: string; score: number; percentage: string; tl: "Completed" | "Pending" };
  onClose: () => void;
}) {
  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="performance-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <header><div><h2 id="feedback-modal-title">Employee Feedback Details</h2><p>View employee performance and feedback.</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label><span>Employee Name</span><strong>John Doe</strong></label>
            <label><span>Employee ID</span><strong>ZeAI001</strong></label>
            <label><span>Month</span><strong>{row.month}</strong></label>
            <label><span>Present Days</span><strong>29/30</strong></label>
            <label><span>Attendance &amp; Punctuality</span><strong>5/5</strong></label>
            <label><span>Production / Delivery</span><strong>4/5</strong></label>
            <label><span>Quality</span><strong>4/5</strong></label>
            <label><span>Team Lead Review</span><strong>2/2</strong></label>
            <label><span>HR Review (maximum 3)</span><strong>2</strong></label>
            <label><span>PACE-20 Total (out of 20)</span><strong>17</strong></label>
            <label><span>PACE-20 Percentage</span><strong>85%</strong></label>
          </div>
          <h3>Team Lead Feedback</h3>
          <div className="feedback-detail-grid">
            <label><span>FEEDBACK BY</span><strong>Maya Chen</strong></label>
            <label><span>TEAM LEAD REVIEW SCORE</span><strong>2/2</strong></label>
            <label><span>TEAM LEAD REVIEW STATUS</span><strong className="feedback-detail-complete">Completed</strong></label>
            <label className="feedback-detail-wide"><span>TEAM LEAD FEEDBACK DESCRIPTION</span><p>Consistently completed assigned tasks and maintained good delivery quality throughout the review period.</p></label>
          </div>
          <h3>HR Feedback</h3>
          <div className="feedback-detail-grid">
            <label><span>FEEDBACK BY</span><strong>Gray Williams</strong></label>
            <label><span>HR REVIEW SCORE</span><strong>2/3</strong></label>
            <label><span>HR REVIEW STATUS</span><strong className="feedback-detail-complete">Completed</strong></label>
            <label className="feedback-detail-wide"><span>HR FEEDBACK DESCRIPTION</span><p>Consistently completed assigned tasks and maintained good delivery quality throughout the review period.</p></label>
          </div>
          <h3>Feedback Flow</h3>
          <div className="feedback-flow"><div className="feedback-flow__line" /><span><i>✓</i><b>Team Lead Review</b><small>Completed</small></span><span><i>✓</i><b>HR Review</b><small>Completed</small></span></div>
        </div>
      </section>
    </div>
  );
}

function AppraisalsGrid() {
  const navigate = useNavigate();
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [appraisalType, setAppraisalType] = useState("all");
  const [page, setPage] = useState(1);
  const filtered = ALL_APPRAISALS.filter((row) =>
    `${row.type} ${row.appraisal} ${row.by}`.toLowerCase().includes(search.toLowerCase()) &&
    (appraisalType === "all" || row.type === appraisalType),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);
  return (
    <div className="performance-page">
      <header className="performance-heading">
        <button type="button" className="performance-back" aria-label="Back to Dashboard" onClick={() => navigate("/dashboard")}><ArrowLeftIcon /></button>
        <div><h1>Appraisal Management</h1><p>Employee Appraisals and Review Administration.</p></div>
      </header>
      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div><h2>My Appraisals</h2><p>10 records per page · Historical appraisal records</p></div>
          <div className="performance-grid-actions">
            <label className="performance-search"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" /></label>
            <button type="button" className="btn-secondary" onClick={() => setFilterOpen(true)}>Filter</button>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table appraisal-table">
            <thead><tr><th>Appraisal Type</th><th>Appraisal</th><th>Appraised By</th><th>Created At</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={`${row.type}-${row.created}`}><td>{row.type}</td><td>{row.appraisal}</td><td>{row.by}</td><td>{row.created}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>Showing {filtered.length ? (page - 1) * 10 + 1 : 0}-{Math.min(page * 10, filtered.length)} of {filtered.length} records</span>
          <div>
            <button type="button" className="btn-secondary" disabled={page === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" className="btn-secondary" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
            <span>Page {page} of {pageCount}</span>
            <button type="button" className="btn-secondary" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button>
            <button type="button" className="btn-secondary" disabled={page === pageCount} onClick={() => setPage(pageCount)}>»</button>
          </div>
        </div>
      </section>
      {filterOpen && (
        <aside className="appraisal-filter-drawer" role="dialog" aria-label="Filter appraisals">
          <div className="appraisal-filter-drawer__head"><h3>Filter</h3><button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filter">×</button></div>
          <label><span>Start Date</span><DateInput type="date" defaultValue="2025-11-01" /></label>
          <label><span>Appraisal Type</span><select value={appraisalType} onChange={(event) => { setAppraisalType(event.target.value); setPage(1); }}><option value="all">Select</option><option value="Salary Revision">Salary Revision</option><option value="Promotion">Promotion</option></select></label>
          <div className="appraisal-filter-drawer__actions">
            <button type="button" className="btn-secondary" onClick={() => { setAppraisalType("all"); setPage(1); }}>Clear</button>
            <button type="button" className="btn-primary" onClick={() => setFilterOpen(false)}>Apply</button>
          </div>
        </aside>
      )}
    </div>
  );
}
