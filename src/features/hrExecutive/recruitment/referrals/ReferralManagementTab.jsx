import { useState } from "react";
import ListCard from "@/features/recruitment/ijp/components/ListCard";
import RowActionMenu from "@/features/hrExecutive/recruitment/ijp/RowActionMenu";
import StatusPill from "@/features/hrExecutive/recruitment/ijp/StatusPill";
import usePagedList from "@/features/recruitment/ijp/hooks/usePagedList";
import { formatDate } from "@/features/recruitment/ijp/utils/formatters";
import { getErrorMessage } from "@/features/recruitment/ijp/services/ijpApi";
import {
  decideReferral,
  fetchReferralFilterOptions,
  fetchReferralsForReview,
} from "@/features/hrExecutive/recruitment/referrals/referralManagementApi";
import HrReferralDetailsModal from "./HrReferralDetailsModal";
import "@/features/hrExecutive/recruitment/hr.css";
import "@/features/hrManager/recruitment/ijp/manage.css";

const COLUMNS = [
  { key: "candidateName", label: "Candidate", sortable: true, className: "ijp-cell-strong" },
  { key: "candidateEmail", label: "Email", sortable: true },
  { key: "jobTitle", label: "Job Title", sortable: true },
  { key: "role", label: "Role", sortable: true },
  { key: "submittedAt", label: "Applied On", sortable: true, render: (r) => formatDate(r.submittedAt) },
  { key: "status", label: "Status", sortable: true, render: (r) => <StatusPill status={r.status} /> },
];

/** HR Executive (read-only) and HR Manager (`canDecide`: Approve / Reject) – review referrals submitted by employees (designs 75 / 75-1). */
export default function ReferralManagementTab({ canDecide = false }) {
  // The list lives here (not in the page) so employees never trigger this fetch.
  const list = usePagedList(fetchReferralsForReview, { pageSize: 10 });
  const [viewing, setViewing] = useState(null);
  const [actionError, setActionError] = useState("");

  async function decide(row, status) {
    setActionError("");
    try {
      await decideReferral(row.id, status);
      list.reload();
      return true;
    } catch (err) {
      setActionError(getErrorMessage(err));
      return false;
    }
  }

  return (
    <>
      {actionError && (
        <p className="ijp-error" role="alert" style={{ marginBottom: 12 }}>{actionError}</p>
      )}
      <ListCard
        title="Referrals Management"
        subtitle={`${list.pageSize} job referrals per page · Review submitted referrals.`}
        list={list}
        columns={COLUMNS}
        tableClassName="hr-table"
        actionsWidth={90}
        onRowClick={setViewing}
        countLabel="Referrals"
        searchPlaceholder="Search by Email, Candidate, Job title or role"
        fetchOptions={fetchReferralFilterOptions}
        optionsKey="referral-management-filter-options"
        emptyTitle="No referrals submitted yet"
        emptyMessage="Referrals submitted by employees will appear here for review."
        renderActions={(row) => (
          <RowActionMenu
            label={`Actions for referral ${row.referralId}`}
            items={[
              { key: "view", label: "View Details", onSelect: () => setViewing(row) },
              ...(canDecide
                ? [
                    { key: "approve", label: "Approve", tone: "success", disabled: row.status !== "Pending", onSelect: () => decide(row, "Approved") },
                    { key: "reject", label: "Reject", tone: "danger", disabled: row.status !== "Pending", onSelect: () => decide(row, "Rejected") },
                  ]
                : []),
            ]}
          />
        )}
      />
      {viewing && (
        <HrReferralDetailsModal
          referral={viewing}
          label="Referral"
          onClose={() => setViewing(null)}
          onDecide={
            canDecide
              ? async (status) => {
                  const ok = await decide(viewing, status);
                  if (ok) setViewing(null);
                  return ok;
                }
              : undefined
          }
        />
      )}
    </>
  );
}
