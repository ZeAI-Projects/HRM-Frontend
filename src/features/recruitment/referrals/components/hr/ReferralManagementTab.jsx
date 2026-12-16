import { useState } from "react";
import ListCard from "../../../ijp/components/ListCard";
import RowActionMenu from "../../../ijp/components/hr/RowActionMenu";
import StatusPill from "../../../ijp/components/hr/StatusPill";
import usePagedList from "../../../ijp/hooks/usePagedList";
import { formatDate } from "../../../ijp/utils/formatters";
import {
  fetchReferralFilterOptions,
  fetchReferralsForReview,
} from "../../services/referralManagementApi";
import HrReferralDetailsModal from "./HrReferralDetailsModal";
import "../../../ijp/styles/hr.css";

const COLUMNS = [
  { key: "referralId", label: "Referral ID", sortable: true, className: "ijp-cell-strong" },
  { key: "candidateName", label: "Candidate", sortable: true },
  { key: "jobTitle", label: "Job Title", sortable: true },
  { key: "role", label: "Role", sortable: true },
  { key: "submittedAt", label: "Applied On", sortable: true, render: (r) => formatDate(r.submittedAt) },
  { key: "status", label: "Status", sortable: true, render: (r) => <StatusPill status={r.status} /> },
];

/** HR Executive only – review referrals submitted by employees (designs 75 / 75-1). */
export default function ReferralManagementTab() {
  // The list lives here (not in the page) so employees never trigger this fetch.
  const list = usePagedList(fetchReferralsForReview, { pageSize: 10 });
  const [viewing, setViewing] = useState(null);
  return (
    <>
      <ListCard
        title="Referrals Management"
        subtitle={`${list.pageSize} job referrals per page · Review submitted referrals.`}
        list={list}
        columns={COLUMNS}
        tableClassName="hr-table"
        actionsWidth={90}
        countLabel="Referrals"
        searchPlaceholder="Search by Referral Id, Candidate, Job title or role"
        fetchOptions={fetchReferralFilterOptions}
        optionsKey="referral-management-filter-options"
        emptyTitle="No referrals submitted yet"
        emptyMessage="Referrals submitted by employees will appear here for review."
        renderActions={(row) => (
          <RowActionMenu
            label={`Actions for referral ${row.referralId}`}
            items={[
              { key: "view", label: "View Details", onSelect: () => setViewing(row) },
            ]}
          />
        )}
      />
      {viewing && (
        <HrReferralDetailsModal referral={viewing} onClose={() => setViewing(null)} />
      )}
    </>
  );
}
