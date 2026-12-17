import { useState } from 'react';
import '../styles/ijp.css';
import { ArrowLeftIcon } from '../components/icons';
import JobPostingsTab, { useJobPostingsList } from '../components/JobPostingsTab';
import MyApplicationsTab, { useMyApplicationsList } from '../components/MyApplicationsTab';
import JobDetailsModal from '../components/JobDetailsModal';
import ApplyModal from '../components/ApplyModal';
import SuccessModal from '../components/SuccessModal';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal';
import ApplicationManagementTab from '../components/hr/ApplicationManagementTab';
import JobPostingFormPage from '../components/manage/JobPostingFormPage';
import ConfirmModal from '../components/manage/ConfirmModal';
import { PlusIcon } from '../components/icons';
import { deletePosting } from '../services/ijpManageApi';
import { getErrorMessage } from '../services/ijpApi';
import '../styles/manage.css';

const TABS = [
  { id: 'postings', label: 'Available Job Postings' },
  { id: 'applications', label: 'My Applications' },
];

/** Extra tab shown only to HR Executives (canManage). */
const MANAGEMENT_TAB = { id: 'management', label: 'Application Management' };

/**
 * Internal Job Posting page (designs 42-48).
 * The app header/footer come from the existing layout, so only page content is rendered here.
 * Props: onBack() – defaults to browser history; initialTab – 'postings' | 'applications';
 * canManage – adds the HR-only 'Application Management' tab (role is decided by the route, not here).
 */
export default function InternalJobPostingPage({ onBack, initialTab = 'postings', canManage = false, canPublish = false }) {
  const [view, setView] = useState({ type: 'list' }); // list | create | edit(posting)
  const [removal, setRemoval] = useState(null); // {posting, busy, error}
  const [tab, setTab] = useState(initialTab);
  const [modal, setModal] = useState(null); // {type:'details'|'apply'|'success'|'application', ...}
  const postings = useJobPostingsList();
  const applications = useMyApplicationsList();

  const close = () => setModal(null);
  const tabs = canManage ? [...TABS, MANAGEMENT_TAB] : TABS;
  // Guard: a non-manager can never land on the management tab.
  const activeTab = tab === 'management' && !canManage ? 'postings' : tab;

  const back = onBack || (() => window.history.back());

  if (canPublish && view.type !== 'list') {
    return (
      <JobPostingFormPage
        mode={view.type}
        posting={view.posting}
        onBack={() => setView({ type: 'list' })}
        onDone={() => { setView({ type: 'list' }); postings.reload(); }}
      />
    );
  }

  async function confirmDelete() {
    setRemoval((r) => ({ ...r, busy: true, error: '' }));
    try {
      await deletePosting(removal.posting.id);
      setRemoval(null);
      postings.reload();
    } catch (err) {
      setRemoval((r) => ({ ...r, busy: false, error: getErrorMessage(err) }));
    }
  }

  return (
    <div className="ijp">
      <header className="ijp-header">
        <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg" onClick={back} aria-label="Go back">
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">Internal Job Posting</h1>
          <p className="ijp-header__sub">{canManage && activeTab === 'management' ? 'Review employee applications received for internal job postings.' : 'Explore open internal roles and apply using your employee profile.'}</p>
        </div>
        {canPublish && activeTab === 'postings' && (
          <button type="button" className="ijp-btn ijp-btn--primary ijpm-create-btn" onClick={() => setView({ type: 'create' })}>
            <PlusIcon width={18} height={18} /> Create IJP
          </button>
        )}
      </header>

      <div className="ijp-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={activeTab === t.id} className={`ijp-tab${activeTab === t.id ? ' is-active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'postings' ? (
        <JobPostingsTab manage={canPublish ? { onEdit: (posting) => setView({ type: 'edit', posting }), onDelete: (posting) => setRemoval({ posting, busy: false, error: '' }) } : undefined} list={postings} onView={(job) => setModal({ type: 'details', job })} onApply={(job) => setModal({ type: 'apply', job })} />
      ) : activeTab === 'management' ? (
        <ApplicationManagementTab canDecide={canPublish} />
      ) : (
        <MyApplicationsTab list={applications} onView={(application) => setModal({ type: 'application', application })} />
      )}

      {removal && (
        <ConfirmModal
          title="Delete job posting?"
          message={`“${removal.posting.title}” will be removed from the internal job postings. This cannot be undone.`}
          busy={removal.busy}
          error={removal.error}
          onConfirm={confirmDelete}
          onClose={() => setRemoval(null)}
        />
      )}
      {modal?.type === 'details' && (
        <JobDetailsModal job={modal.job} onClose={close} onApply={(job) => setModal({ type: 'apply', job })} />
      )}
      {modal?.type === 'apply' && (
        <ApplyModal job={modal.job} onClose={close} onSuccess={({ job, email }) => { setModal({ type: 'success', job, email }); postings.reload(); applications.reload(); }} />
      )}
      {modal?.type === 'success' && <SuccessModal jobTitle={modal.job.title} email={modal.email} onClose={close} />}
      {modal?.type === 'application' && <ApplicationDetailsModal application={modal.application} onClose={close} />}
    </div>
  );
}
