import { useState } from 'react';
import usePagedList from '@/features/recruitment/ijp/hooks/usePagedList';
import NoticeModal from '@/features/hrManager/recruitment/ijp/NoticeModal';
import { formatDate } from '@/features/recruitment/ijp/utils/formatters';
import { getErrorMessage } from '@/features/recruitment/ijp/services/ijpApi';
import {
  fetchAllRecords,
  fetchOnboardingFilterOptions,
  fetchOnboardingRecords,
  fetchProbationFilterOptions,
  fetchProbationRecords,
} from '../services/onboardingApi';
import { downloadCsv, toCsv } from '../utils/csv';
import AddRecordModal from './AddRecordModal';
import RecordStatusPill from './RecordStatusPill';
import RecordsCard from './RecordsCard';
import UploadModal from './UploadModal';
import UploadResultModal from './UploadResultModal';

const statusColumn = { key: 'status', label: 'Status', className: 'onb-col-status', render: (r) => <RecordStatusPill status={r.status} /> };

const CONFIG = {
  onboarding: {
    fetcher: fetchOnboardingRecords,
    fetchOptions: fetchOnboardingFilterOptions,
    title: 'Employee Onboarding Records',
    subtitle: (size) => `${size} requests per page · Historical onboarding records`,
    countLabel: 'requests',
    emptyTitle: 'No onboarding records yet',
    emptyMessage: 'Use Add or Upload to create the first onboarding record.',
    showDateFilter: true,
    capsHeader: false,
    columns: [
      { key: 'employeeId', label: 'Employee ID', sortable: true, className: 'onb-col-id' },
      { key: 'employeeName', label: 'Employee Name', sortable: true },
      { key: 'role', label: 'Role', sortable: true },
      { key: 'joinedDate', label: 'Joined Date', sortable: true, className: 'onb-col-date', render: (r) => formatDate(r.joinedDate) },
      { ...statusColumn, sortable: true },
    ],
  },
  probation: {
    fetcher: fetchProbationRecords,
    fetchOptions: fetchProbationFilterOptions,
    title: 'Employee Probation Records',
    subtitle: (size) => `${size} requests per page · Historical probation records`,
    countLabel: 'probation records',
    emptyTitle: 'No probation records yet',
    emptyMessage: 'Use Add or Upload to create the first probation record.',
    showDateFilter: false,
    capsHeader: true,
    columns: [
      { key: 'employeeId', label: 'Employee ID', className: 'onb-col-id' },
      { key: 'employeeName', label: 'Employee Name', className: 'ijp-cell-strong' },
      { key: 'role', label: 'Domain / Role' },
      statusColumn,
    ],
  },
};

/** One list (onboarding or probation) with Add / Upload / Export. The list is fetched here, only while the tab is open. */
export default function RecordsTab({ kind }) {
  const cfg = CONFIG[kind];
  const list = usePagedList(cfg.fetcher, { pageSize: 10 });
  const [modal, setModal] = useState(null); // { type: 'add' | 'upload' | 'added' | 'uploaded', ... }
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const close = () => setModal(null);

  async function exportRecords() {
    setExporting(true);
    setExportError('');
    try {
      const records = await fetchAllRecords(kind, {
        search: list.searchInput.trim(),
        sortBy: list.sort.sortBy,
        sortOrder: list.sort.sortBy ? list.sort.sortOrder : '',
        ...list.filters,
      });
      if (records.length === 0) throw new Error('There are no records to export.');
      downloadCsv(`${kind}-records-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(kind, records));
    } catch (err) {
      setExportError(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      {exportError && <p className="ijp-error" role="alert" style={{ marginBottom: 12 }}>{exportError}</p>}
      <RecordsCard
        title={cfg.title}
        subtitle={cfg.subtitle(list.pageSize)}
        list={list}
        columns={cfg.columns}
        countLabel={cfg.countLabel}
        searchPlaceholder="Search employee, ID or role"
        emptyTitle={cfg.emptyTitle}
        emptyMessage={cfg.emptyMessage}
        fetchOptions={cfg.fetchOptions}
        optionsKey={`${kind}-filter-options`}
        showDateFilter={cfg.showDateFilter}
        capsHeader={cfg.capsHeader}
        onAdd={() => setModal({ type: 'add' })}
        onUpload={() => setModal({ type: 'upload' })}
        onExport={exportRecords}
        exporting={exporting}
      />

      {modal?.type === 'add' && (
        <AddRecordModal kind={kind} onClose={close} onSaved={(record) => { setModal({ type: 'added', record }); list.reload(); }} />
      )}
      {modal?.type === 'added' && (
        <NoticeModal title="Record added" message={`${modal.record.employeeName} (${modal.record.employeeId}) has been added to the ${kind} records.`} onClose={close} />
      )}
      {modal?.type === 'upload' && (
        <UploadModal kind={kind} onClose={close} onDone={(result) => { setModal({ type: 'uploaded', result }); list.reload(); }} />
      )}
      {modal?.type === 'uploaded' && <UploadResultModal result={modal.result} onClose={close} />}
    </>
  );
}
