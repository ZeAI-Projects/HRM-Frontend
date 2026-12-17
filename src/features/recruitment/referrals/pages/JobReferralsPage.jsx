import { useMemo, useState } from "react";
import { rowActivationProps } from "@/utils/rowActivation";
import IjpJobDetailsModal from "../../ijp/components/JobDetailsModal";
import FilterPopover from "../../ijp/components/FilterPopover";
import Pagination from "../../ijp/components/Pagination";
import ConfirmModal from "../../ijp/components/manage/ConfirmModal";
import {
  FilterIcon,
  PlusIcon,
  SearchIcon,
  SortIcon,
  ArrowLeftIcon,
  EditIcon,
  TrashIcon,
} from "../../ijp/components/icons";
import { getErrorMessage } from "../../ijp/services/ijpApi";
import { MOCK_JOB_POSTINGS } from "../../ijp/services/mockIjpData";
import { formatDate, formatExperience } from "../../ijp/utils/formatters";
import ReferralDetailsModal from "../components/ReferralDetailsModal";
import ReferralFormModal from "../components/ReferralFormModal";
import ReferralSuccessModal from "../components/ReferralSuccessModal";
import HrReferralDetailsModal from "../components/hr/HrReferralDetailsModal";
import ReferralManagementTab from "../components/hr/ReferralManagementTab";
import ReferralJobFormPage from "../components/manage/ReferralJobFormPage";
import { MOCK_EMPLOYEE_PROFILE } from "../../mockEmployeeProfile";
import {
  MOCK_REFERRAL_JOBS,
  MOCK_REFERRALS,
} from "../services/mockReferralData";
import { deleteReferralJob } from "../services/referralJobManageApi";
import "../../ijp/styles/manage.css";
import "../styles/referrals.css";

const PAGE_SIZE = 10;
const INITIAL_FILTERS = { startDate: "", endDate: "", location: "", role: "" };
const JOB_COLUMNS = [
  { key: "title", label: "Job Title" },
  { key: "role", label: "Role" },
  {
    key: "experience",
    label: "Experience",
    render: (job) => formatExperience(job.experience),
  },
  { key: "location", label: "Location" },
  {
    key: "expiresAt",
    label: "Expires At",
    render: (job) => formatDate(job.expiresAt),
  },
];
/** HR roles (reference screenshot): candidate + email first, no referral id. */
const HR_REFERRAL_COLUMNS = [
  { key: "candidateName", label: "Candidate" },
  { key: "candidateEmail", label: "Email" },
  { key: "jobTitle", label: "Job Title" },
  { key: "role", label: "Role" },
  {
    key: "submittedAt",
    label: "Applied On",
    render: (row) => formatDate(row.submittedAt),
  },
];
const REFERRAL_COLUMNS = [
  { key: "referralId", label: "Referral ID" },
  { key: "candidateName", label: "Candidate" },
  { key: "jobTitle", label: "Job Title" },
  { key: "role", label: "Role" },
  {
    key: "submittedAt",
    label: "Applied On",
    render: (row) => formatDate(row.submittedAt),
  },
];

/**
 * Props: onBack(); canManage – adds the HR-only "Referral Management" tab;
 * canPublish – HR Manager: create / edit / delete referral jobs and approve / reject referrals
 * (the role is decided by the route, not here).
 */
export default function JobReferralsPage({ onBack, canManage = false, canPublish = false }) {
  const [tab, setTab] = useState("jobs");
  const [referrals, setReferrals] = useState(MOCK_REFERRALS);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [nextReferralNumber, setNextReferralNumber] = useState(183);
  const [view, setView] = useState({ type: "list" }); // list | create | edit(posting)
  const [removal, setRemoval] = useState(null); // { job, busy, error }
  const [jobsVersion, setJobsVersion] = useState(0);
  // Guard: a non-manager can never land on the management tab.
  const isManagement = canManage && tab === "management";
  const referralColumns = canManage ? HR_REFERRAL_COLUMNS : REFERRAL_COLUMNS;

  const myReferralRows = useMemo(
    () =>
      referrals.map((referral) => {
        const job = MOCK_REFERRAL_JOBS.find(
          (item) => item.id === referral.jobId,
        );
        return {
          ...referral,
          jobTitle: job?.title ?? "—",
          role: job?.role ?? "—",
          location: job?.location ?? "",
        };
      }),
    [referrals],
  );
  // MOCK_REFERRAL_JOBS is edited in place (create / delete), so copy it again after each change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const jobsSource = useMemo(() => [...MOCK_REFERRAL_JOBS], [jobsVersion]);
  const source = tab === "jobs" ? jobsSource : myReferralRows;

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = source.filter((row) => {
      const values =
        tab === "jobs"
          ? [row.title, row.role, row.location]
          : [
              row.candidateEmail,
              row.referralId,
              row.candidateName,
              row.jobTitle,
              row.role,
              row.status,
            ];
      const matchesSearch =
        !query ||
        values.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );
      const date = tab === "jobs" ? row.expiresAt : row.submittedAt;
      return (
        matchesSearch &&
        (!filters.startDate || date >= filters.startDate) &&
        (!filters.endDate || date <= filters.endDate) &&
        (!filters.location || row.location === filters.location) &&
        (!filters.role || row.role === filters.role)
      );
    });

    if (sort.key) {
      const direction = sort.direction === "desc" ? -1 : 1;
      filtered.sort(
        (a, b) =>
          String(a[sort.key] ?? "").localeCompare(
            String(b[sort.key] ?? ""),
            undefined,
            { numeric: true, sensitivity: "base" },
          ) * direction,
      );
    }

    return filtered;
  }, [filters, search, sort, source, tab]);

  if (canPublish && view.type !== "list") {
    return (
      <ReferralJobFormPage
        mode={view.type}
        posting={view.posting}
        onBack={() => setView({ type: "list" })}
        onDone={() => {
          setView({ type: "list" });
          setJobsVersion((version) => version + 1);
          setPage(1);
        }}
      />
    );
  }

  async function confirmDelete() {
    setRemoval((current) => ({ ...current, busy: true, error: "" }));
    try {
      await deleteReferralJob(removal.job.id);
      setRemoval(null);
      setJobsVersion((version) => version + 1);
    } catch (err) {
      setRemoval((current) => ({ ...current, busy: false, error: getErrorMessage(err) }));
    }
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const locations = [...new Set(MOCK_REFERRAL_JOBS.map((job) => job.location))];
  const roles = [...new Set(MOCK_REFERRAL_JOBS.map((job) => job.role))];

  function sortBy(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function submitReferral(event, resume) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const job = MOCK_REFERRAL_JOBS.find((item) => item.id === modal.job.id);
    const referralId = MOCK_EMPLOYEE_PROFILE.referralId;
    const referral = {
      id: `referral-${nextReferralNumber}`,
      referralId,
      candidateName: String(form.get("candidateName")).trim(),
      candidateEmail: String(form.get("candidateEmail")).trim(),
      phone: String(form.get("phone")).trim(),
      relationship: String(form.get("relationship")),
      recommendationReason: String(form.get("recommendationReason")).trim(),
      resumeName: resume?.name ?? "",
      jobId: job.id,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: "Submitted",
    };

    setReferrals((current) => [referral, ...current]);
    setNextReferralNumber((current) => current + 1);
    setTab("referrals");
    setPage(1);
    setModal({ type: "success", referral });
  }

  return (
    <div className="ijp">
      <header className="ijp-header">
        <button
          type="button"
          className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg"
          onClick={onBack || (() => window.history.back())}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">Job Posting &amp; Referrals</h1>
          <p className="ijp-header__sub">
            Browse internal referral opportunities and recommend a candidate.
          </p>
        </div>
        {canPublish && tab === "jobs" && (
          <button
            type="button"
            className="ijp-btn ijp-btn--primary ijpm-create-btn"
            onClick={() => setView({ type: "create" })}
          >
            <PlusIcon width={18} height={18} /> Create Job
          </button>
        )}
      </header>

      <div className="ijp-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "jobs"}
          className={`ijp-tab${tab === "jobs" ? " is-active" : ""}`}
          onClick={() => {
            setTab("jobs");
            setPage(1);
          }}
        >
          Jobs Available
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "referrals"}
          className={`ijp-tab${tab === "referrals" ? " is-active" : ""}`}
          onClick={() => {
            setTab("referrals");
            setPage(1);
          }}
        >
          My Referrals
        </button>
        {canManage && (
          <button
            type="button"
            role="tab"
            aria-selected={isManagement}
            className={`ijp-tab${isManagement ? " is-active" : ""}`}
            onClick={() => setTab("management")}
          >
            Referral Management
          </button>
        )}
      </div>

      {isManagement && <ReferralManagementTab canDecide={canPublish} />}

      {!isManagement && (
      <section className="ijp-card">
        <div className="ijp-card__head">
          <div>
            <h2 className="ijp-card__title">
              {tab === "jobs" ? "Jobs Available for Referral" : "My Referrals"}
            </h2>
            <p className="ijp-card__sub">
              {tab === "jobs"
                ? `${PAGE_SIZE} referral opportunities per page · Select a role to view details or refer a qualified candidate.`
                : `${PAGE_SIZE} referrals per page · Candidate referrals submitted using your employee referral profile.`}
            </p>
          </div>
          <div className="ijp-toolbar">
            <label className="ijp-search">
              <SearchIcon />
              <input
                type="search"
                placeholder={
                  tab === "jobs"
                    ? "Search by Job title or role"
                    : canManage
                      ? "Search by Email, Candidate, Job title or role"
                      : "Search by Referral Id, Candidate, Job title or role"
                }
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                aria-label="Search referrals"
              />
            </label>
            <div className="ijp-filter-wrap">
              <button
                type="button"
                data-ijp-filter-toggle
                className={`ijp-filter-btn${Object.values(filters).some(Boolean) ? " has-active" : ""}`}
                onClick={() => setFilterOpen((open) => !open)}
                aria-label="Filter"
                aria-expanded={filterOpen}
              >
                <FilterIcon width={24} height={24} />
              </button>
              {filterOpen && (
                <FilterPopover
                  filters={filters}
                  options={{ locations, roles }}
                  optionsLoading={false}
                  onApply={(next) => {
                    setFilters(next);
                    setPage(1);
                  }}
                  onClear={() => {
                    setFilters(INITIAL_FILTERS);
                    setPage(1);
                  }}
                  onClose={() => setFilterOpen(false)}
                />
              )}
            </div>
          </div>
        </div>

        <div className="ijp-table-wrap">
          <table className="ijp-table">
            <thead>
              <tr>
                {(tab === "jobs" ? JOB_COLUMNS : referralColumns).map(
                  (column) => (
                    <th
                      key={column.key}
                      aria-sort={
                        sort.key === column.key
                          ? sort.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        className="ijp-th-btn"
                        onClick={() => sortBy(column.key)}
                      >
                        {column.label}
                        <SortIcon
                          dir={
                            sort.key === column.key ? sort.direction : undefined
                          }
                        />
                      </button>
                    </th>
                  ),
                )}
                <th className="ijp-th-action">
                  {tab === "jobs" && !canPublish ? "Actions" : "Action"}
                </th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      (tab === "jobs" ? JOB_COLUMNS : referralColumns).length +
                      1
                    }
                    className="ijp-td-state"
                  >
                    <div className="ijp-state" role="status">
                      <p className="ijp-state__title">
                        {search || Object.values(filters).some(Boolean)
                          ? "No matching results"
                          : "No referrals yet"}
                      </p>
                      <p className="ijp-state__msg">
                        Try another search or clear the selected filters.
                      </p>
                      {(search || Object.values(filters).some(Boolean)) && (
                        <button
                          type="button"
                          className="ijp-btn ijp-btn--soft"
                          onClick={() => {
                            setSearch("");
                            setFilters(INITIAL_FILTERS);
                          }}
                        >
                          Clear search &amp; filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr
                    key={row.id}
                    {...(tab === "jobs" && canPublish
                      ? {}
                      : rowActivationProps(
                          () =>
                            setModal(
                              tab === "jobs"
                                ? { type: "job", job: row }
                                : { type: "details", referral: row },
                            ),
                          `View ${row.title ?? row.jobTitle ?? "referral"} details`,
                        ))}
                  >
                    {(tab === "jobs" ? JOB_COLUMNS : referralColumns).map(
                      (column) => (
                        <td
                          key={column.key}
                          className={
                            column.key === "title" ||
                            column.key === "referralId" ||
                            (canManage && column.key === "candidateName")
                              ? "ijp-cell-strong"
                              : undefined
                          }
                        >
                          {column.render
                            ? column.render(row)
                            : (row[column.key] ?? "—")}
                        </td>
                      ),
                    )}
                    <td className="ijp-td-action">
                      <div className="ijp-actions">
                        {tab === "jobs" ? (
                          canPublish ? (
                            <span className="ijpm-row-actions">
                              <button
                                type="button"
                                className="ijpm-row-btn"
                                aria-label={`Edit ${row.title}`}
                                title="Edit"
                                onClick={() => setView({ type: "edit", posting: row })}
                              >
                                <EditIcon width={16} height={16} />
                              </button>
                              <button
                                type="button"
                                className="ijpm-row-btn ijpm-row-btn--danger"
                                aria-label={`Delete ${row.title}`}
                                title="Delete"
                                onClick={() => setRemoval({ job: row, busy: false, error: "" })}
                              >
                                <TrashIcon width={16} height={16} />
                              </button>
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="ijp-btn ijp-btn--soft ijp-btn--sm"
                                onClick={() =>
                                  setModal({ type: "job", job: row })
                                }
                              >
                                View Details
                              </button>
                              <button
                                type="button"
                                className="ijp-btn ijp-btn--primary ijp-btn--sm"
                                onClick={() =>
                                  setModal({ type: "refer", job: row })
                                }
                              >
                                Refer Now
                              </button>
                            </>
                          )
                        ) : (
                          <button
                            type="button"
                            className="ijp-btn ijp-btn--soft ijp-btn--sm"
                            onClick={() =>
                              setModal({ type: "details", referral: row })
                            }
                          >
                            View Details
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          total={rows.length}
          pageSize={PAGE_SIZE}
          label={tab === "jobs" ? "job postings" : "referrals"}
          onChange={setPage}
        />
      </section>
      )}

      {modal?.type === "job" && (
        <IjpJobDetailsModal
          job={getIjpJobDetails(modal.job)}
          onClose={() => setModal(null)}
          onApply={
            canPublish
              ? () => {
                  setView({ type: "edit", posting: modal.job });
                  setModal(null);
                }
              : () => setModal({ type: "refer", job: modal.job })
          }
          actionLabel={canPublish ? "Edit" : "Refer Now"}
          preloaded={canPublish}
          note={canPublish ? null : undefined}
        />
      )}
      {removal && (
        <ConfirmModal
          title="Delete referral job?"
          message={`“${removal.job.title}” will be removed from the referral jobs. This cannot be undone.`}
          busy={removal.busy}
          error={removal.error}
          onConfirm={confirmDelete}
          onClose={() => setRemoval(null)}
        />
      )}
      {modal?.type === "refer" && (
        <ReferralFormModal
          job={modal.job}
          referralId={MOCK_EMPLOYEE_PROFILE.referralId}
          onClose={() => setModal(null)}
          onSubmit={submitReferral}
        />
      )}
      {modal?.type === "success" && (
        <ReferralSuccessModal
          referral={modal.referral}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "details" && canManage && (
        <HrReferralDetailsModal
          referral={modal.referral}
          label="My Referral"
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "details" && !canManage && (
        <ReferralDetailsModal
          referral={modal.referral}
          job={MOCK_REFERRAL_JOBS.find(
            (item) => item.id === modal.referral.jobId,
          )}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

function getIjpJobDetails(job) {
  const posting = MOCK_JOB_POSTINGS.find((item) => item.title === job.title);
  return posting ? { ...job, ...posting } : job;
}
