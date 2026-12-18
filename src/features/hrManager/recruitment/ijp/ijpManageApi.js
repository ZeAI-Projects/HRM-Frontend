/**
 * IJP – HR Manager API (create / edit / delete job postings, review applications).
 * STATUS: endpoints are PENDING BACKEND CONFIRMATION; the functions below change the same
 * in-memory mock lists the read APIs use, so edits show up in the grid straight away
 * (until the page is reloaded). Replace the bodies with real requests later – the shapes
 * ({ ...posting } in, saved posting out) stay the same.
 */
import { MOCK_JOB_POSTINGS } from '@/features/recruitment/ijp/services/mockIjpData';
import { MOCK_APPLICATION_MANAGEMENT } from '@/features/hrExecutive/recruitment/ijp/mockApplicationManagementData';

export const IJP_MANAGE_ENDPOINTS = {
  postings: '/recruitment/ijp/management/postings',
  posting: (id) => `/recruitment/ijp/management/postings/${id}`,
  applicationDecision: (id) => `/recruitment/ijp/management/applications/${id}/decision`,
};

export const ROLE_OPTIONS_EXTRA = ['Data Analysis', 'Software Engineering', 'Human Resources', 'Product Management'];
export const LOCATION_OPTIONS = ['Chennai', 'Bengaluru', 'Pune', 'Hyderabad', 'Remote'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
export const EXPERIENCE_RANGES = ['0-1 Years', '0-2 Years', '2-3 Years', '2-5 Years', '5+ Years'];

export function roleOptions() {
  return [...new Set([...MOCK_JOB_POSTINGS.map((p) => p.role), ...ROLE_OPTIONS_EXTRA])];
}

/** "IJP-DATA-004": first letters of the role + a running number. Existing postings keep their own code. */
export function jobCodeFor(posting) {
  if (posting.jobCode) return posting.jobCode;
  const num = String(posting.id ?? '').replace(/\D/g, '').slice(-3).padStart(3, '0');
  const stem = String(posting.role || posting.title || 'JOB').replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'JOB';
  return `IJP-${stem}-${num}`;
}

function nextCode(role) {
  const stem = String(role || 'JOB').replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'JOB';
  const used = MOCK_JOB_POSTINGS.filter((p) => String(jobCodeFor(p)).startsWith(`IJP-${stem}-`)).length;
  return `IJP-${stem}-${String(used + 1).padStart(3, '0')}`;
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 250));

export async function createPosting(values) {
  await wait();
  const posting = {
    id: `ijp-${Date.now()}`,
    hasApplied: false,
    certificates: [],
    responsibilities: [],
    requirements: [],
    extraFields: [],
    ...values,
    jobCode: nextCode(values.role),
    createdAt: new Date().toISOString(),
  };
  MOCK_JOB_POSTINGS.unshift(posting);
  return posting;
}

/** Published template fields are read-only; only the supplementary fields can change. */
export async function saveSupplementaryFields(id, extraFields) {
  await wait();
  const posting = MOCK_JOB_POSTINGS.find((p) => p.id === id);
  if (!posting) throw new Error('This job posting no longer exists.');
  posting.extraFields = extraFields;
  return posting;
}

export async function deletePosting(id) {
  await wait();
  const index = MOCK_JOB_POSTINGS.findIndex((p) => p.id === id);
  if (index < 0) throw new Error('This job posting no longer exists.');
  MOCK_JOB_POSTINGS.splice(index, 1);
}

export async function decideApplication(id, status) {
  await wait();
  const application = MOCK_APPLICATION_MANAGEMENT.find((a) => a.id === id);
  if (!application) throw new Error('This application no longer exists.');
  if (application.status !== 'Pending') throw new Error(`This application is already ${application.status.toLowerCase()}.`);
  application.status = status;
  return application;
}
