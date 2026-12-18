import { ONBOARDING_STATUSES, PROBATION_STATUSES } from '../services/mockOnboardingData';

export const KINDS = {
  onboarding: { statuses: ONBOARDING_STATUSES, hasDate: true, roleLabel: 'Role', noun: 'onboarding' },
  probation: { statuses: PROBATION_STATUSES, hasDate: false, roleLabel: 'Domain / Role', noun: 'probation' },
};

const ID_PATTERN = /^[A-Za-z][A-Za-z0-9-]{1,19}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value) {
  if (!ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Case-insensitive match against the allowed statuses; returns the canonical label or ''. */
export function matchStatus(kind, value) {
  const wanted = String(value ?? '').trim().toLowerCase();
  return KINDS[kind].statuses.find((s) => s.toLowerCase() === wanted) ?? '';
}

/** Returns { field: message } – empty object when the record is valid. */
export function validateRecord(kind, values) {
  const cfg = KINDS[kind];
  const errors = {};
  const id = String(values.employeeId ?? '').trim();
  const name = String(values.employeeName ?? '').trim();
  const role = String(values.role ?? '').trim();

  if (!id) errors.employeeId = 'Employee ID is required.';
  else if (!ID_PATTERN.test(id)) errors.employeeId = 'Use letters, numbers or hyphens (e.g. ZeAI1032).';

  if (!name) errors.employeeName = 'Employee name is required.';
  else if (name.length > 80) errors.employeeName = 'Keep the name under 80 characters.';

  if (!role) errors.role = `${cfg.roleLabel} is required.`;
  else if (role.length > 80) errors.role = `Keep it under 80 characters.`;

  if (cfg.hasDate) {
    const date = String(values.joinedDate ?? '').trim();
    if (!date) errors.joinedDate = 'Joined date is required.';
    else if (!isValidIsoDate(date)) errors.joinedDate = 'Enter a valid date.';
  }

  if (!matchStatus(kind, values.status)) errors.status = 'Select a status.';
  return errors;
}
