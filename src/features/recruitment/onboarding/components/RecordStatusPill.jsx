const TONES = {
  Pending: 'pending',
  Onboarded: 'green',
  Confirmed: 'green',
  'Under Probation': 'purple',
  'Yet to Start': 'grey',
  Completed: 'blue',
};

/** Coloured status badge for the onboarding / probation tables. */
export default function RecordStatusPill({ status }) {
  return (
    <span className={`onb-pill onb-pill--${TONES[status] ?? 'grey'}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}
