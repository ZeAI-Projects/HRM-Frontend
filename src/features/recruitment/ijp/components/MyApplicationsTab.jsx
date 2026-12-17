import ListCard from './ListCard';
import usePagedList from '../hooks/usePagedList';
import { fetchMyApplications } from '../services/ijpApi';
import { POSTING_COLUMNS } from './JobPostingsTab';

export function useMyApplicationsList() {
  return usePagedList(fetchMyApplications, { pageSize: 10 });
}

export default function MyApplicationsTab({ list, onView }) {
  return (
    <ListCard
      title="Available Open Applications"
      subtitle={`${list.pageSize} job applications per page · Track applications you've submitted for open roles.`}
      list={list}
      columns={POSTING_COLUMNS}
      onRowClick={onView}
      actionsWidth={160}
      countLabel="applications"
      emptyTitle="You haven't applied for any roles yet"
      emptyMessage="Browse the available job postings and apply for roles that match your profile."
      renderActions={(row) => (
        <button type="button" className="ijp-btn ijp-btn--soft ijp-btn--sm" onClick={() => onView(row)}>View Details</button>
      )}
    />
  );
}
