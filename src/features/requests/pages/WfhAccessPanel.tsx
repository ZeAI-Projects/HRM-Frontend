import { useEffect, useState } from "react";
import { PaginationControls } from "@/components/common/PaginationControls";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { getDemoRoleConfig } from "@/features/authentication/roles";
import { storageService } from "@/services/storage/localStorage";
import { teamLeadService } from "@/features/teamLead/services/teamLeadService";
import "@/features/teamLead/styles/teamLead.css";

const DISABLED_RESOURCES_KEY = "zeka_wfh_disabled_resources_v1";

function getDisabledResourceIds(): string[] {
  return storageService.get<string[]>(DISABLED_RESOURCES_KEY, []);
}

function setResourceWfhEnabled(resourceId: string, enabled: boolean): string[] {
  const current = getDisabledResourceIds();
  const next = enabled
    ? current.filter((id) => id !== resourceId)
    : Array.from(new Set([...current, resourceId]));
  storageService.set(DISABLED_RESOURCES_KEY, next);
  return next;
}

const PAGE_SIZE = 10;

interface Resource {
  id: string;
  name: string;
  role: string;
  designation: string;
}

/* The demo sign-in accounts are not part of the mock directory. */
const DEMO_RESOURCES: Resource[] = [
  ...(["hr-executive", "team-lead"] as const).map((role) => {
    const { user } = getDemoRoleConfig(role);
    return { id: user.id, name: user.name, role, designation: user.role };
  }),
  { id: DEFAULT_EMPLOYEE.id, name: DEFAULT_EMPLOYEE.name, role: "employee", designation: DEFAULT_EMPLOYEE.role },
];

/** HR Manager: enable or disable WFH requests for each resource. */
export function WfhAccessPanel() {
  const [resources, setResources] = useState<Resource[]>(DEMO_RESOURCES);
  const [disabledIds, setDisabledIds] = useState(() => getDisabledResourceIds());
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    void teamLeadService.getDirectoryMembers().then((members) => {
      if (!active) return;
      const known = new Set(DEMO_RESOURCES.map((item) => item.id));
      setResources([
        ...DEMO_RESOURCES,
        ...members
          .filter((member) => !known.has(member.id))
          .map((member) => ({
            id: member.id,
            name: member.name,
            role: member.role ?? "employee",
            designation: member.designation,
          })),
      ]);
    });
    return () => {
      active = false;
    };
  }, []);

  const term = search.trim().toLowerCase();
  const filtered = resources.filter((item) =>
    `${item.name} ${item.id} ${item.designation}`.toLowerCase().includes(term),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="requests-panel card" aria-label="WFH access">
      <div className="requests-panel__heading">
        <div>
          <h2>WFH Access</h2>
          <p>Enable or disable WFH requests for each resource</p>
          <div className="tl-role-legend" aria-label="Role legend">
            <span className="tl-role-legend__item">
              <span className="tl-role-dot tl-role-dot--team-lead" aria-hidden="true" />
              Team Lead
            </span>
            <span className="tl-role-legend__item">
              <span className="tl-role-dot tl-role-dot--hr-executive" aria-hidden="true" />
              HR Executive
            </span>
          </div>
        </div>
        <div className="requests-panel__tools">
          <label className="requests-search">
            <span className="sr-only">Search resources</span>
            <span className="requests-search__icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              value={search}
              placeholder="Search by name, id or designation"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
      </div>

      <div className="requests-table-wrap">
        <table className="requests-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Designation</th>
              <th>WFH Access</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const enabled = !disabledIds.includes(item.id);
              return (
                <tr key={item.id}>
                  <td>
                    {item.role !== "employee" && (
                      <span className={`tl-role-dot tl-role-dot--${item.role}`} style={{ marginRight: 6 }} aria-hidden="true" />
                    )}
                    <strong>{item.name}</strong>
                    <small>{item.id}</small>
                  </td>
                  <td>{item.designation}</td>
                  <td>
                    <span className={`request-status request-status--${enabled ? "approved" : "rejected"}`}>
                      {enabled ? "Enabled" : "Disabled"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="requests-view-btn"
                      aria-label={`${enabled ? "Disable" : "Enable"} WFH for ${item.name}`}
                      onClick={() =>
                        setDisabledIds(setResourceWfhEnabled(item.id, !enabled))
                      }
                    >
                      {enabled ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="requests-pagination">
        <span>
          Showing {filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–
          {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} resources
        </span>
        <PaginationControls page={safePage} pageCount={pageCount} onPageChange={setPage} />
      </div>
    </section>
  );
}
