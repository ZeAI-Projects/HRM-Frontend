const TONES = {
  Pending: 'pending',
  Submitted: 'submitted',
  Reviewed: 'approved',
  Approved: 'approved',
  Rejected: 'rejected',
};

/** Coloured status badge shared by the HR-only recruitment tables. */
export default function StatusPill({ status }) {
  const tone = TONES[status] ?? 'pending';
  return (
    <span className={`hr-pill hr-pill--${tone}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}
