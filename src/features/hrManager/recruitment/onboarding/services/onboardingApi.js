/**
 * Onboarding & Probation – HR Manager API.
 * STATUS: endpoints are PENDING BACKEND CONFIRMATION; the functions below use in-memory mock data.
 * Replace the bodies with `request(...)` calls once the backend is available – the contract
 * ({ items, total } lists, the saved record for add) stays the same.
 */
import { pageRecords } from '@/features/hrExecutive/recruitment/hrPaging';
import { MOCK_ONBOARDING, MOCK_PROBATION } from './mockOnboardingData';
import { KINDS, matchStatus, validateRecord } from '../utils/validation';

export const ONBOARDING_ENDPOINTS = {
  onboarding: '/recruitment/onboarding/records',
  probation: '/recruitment/probation/records',
  onboardingImport: '/recruitment/onboarding/records/import',
  probationImport: '/recruitment/probation/records/import',
};

const STORES = { onboarding: MOCK_ONBOARDING, probation: MOCK_PROBATION };
const PAGING = {
  onboarding: { searchKeys: ['employeeId', 'employeeName', 'role'], dateKey: 'joinedDate' },
  probation: { searchKeys: ['employeeId', 'employeeName', 'role'] },
};

let counter = 0;

export const fetchOnboardingRecords = async (params) => pageRecords(STORES.onboarding, params, PAGING.onboarding);
export const fetchProbationRecords = async (params) => pageRecords(STORES.probation, params, PAGING.probation);

/** Every record matching the current search / filters / sort (not just one page) – used by Export. */
export async function fetchAllRecords(kind, params = {}) {
  return pageRecords(STORES[kind], { ...params, page: 1, pageSize: Number.MAX_SAFE_INTEGER }, PAGING[kind]).items;
}

export const fetchOnboardingFilterOptions = async () => filterOptions('onboarding');
export const fetchProbationFilterOptions = async () => filterOptions('probation');

async function filterOptions(kind) {
  return {
    roles: [...new Set(STORES[kind].map((r) => r.role))].sort((a, b) => a.localeCompare(b)),
    statuses: KINDS[kind].statuses,
  };
}

function toRecord(kind, values) {
  counter += 1;
  const record = {
    id: `${kind}-new-${Date.now()}-${counter}`,
    employeeId: values.employeeId.trim(),
    employeeName: values.employeeName.trim(),
    role: values.role.trim(),
    status: matchStatus(kind, values.status),
  };
  if (KINDS[kind].hasDate) record.joinedDate = values.joinedDate.trim();
  return record;
}

const isDuplicate = (kind, employeeId) =>
  STORES[kind].some((r) => r.employeeId.toLowerCase() === employeeId.trim().toLowerCase());

/** Adds one record. Rejects with a readable message when the ID already exists in that list. */
export async function addRecord(kind, values) {
  const errors = validateRecord(kind, values);
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0]);
  if (isDuplicate(kind, values.employeeId)) {
    throw new Error(`Employee ID ${values.employeeId.trim()} is already in the ${KINDS[kind].noun} records.`);
  }
  const record = toRecord(kind, values);
  STORES[kind].unshift(record);
  return record;
}

/**
 * Bulk add from an uploaded file. Valid rows are saved; invalid or duplicate rows are skipped and reported.
 * `rows`: [{ line, values }] from rowsFromCsv. Resolves { added, skipped: [{ line, reason }] }.
 */
export async function importRecords(kind, rows) {
  const skipped = [];
  const toAdd = [];
  const seen = new Set();
  rows.forEach(({ line, values }) => {
    const errors = validateRecord(kind, values);
    const key = String(values.employeeId ?? '').trim().toLowerCase();
    if (errors.status) skipped.push({ line, reason: `Status "${values.status}" is not valid (use ${KINDS[kind].statuses.join(', ')}).` });
    else if (Object.keys(errors).length) skipped.push({ line, reason: Object.values(errors)[0] });
    else if (isDuplicate(kind, key) || seen.has(key)) skipped.push({ line, reason: `${values.employeeId.trim()} already exists.` });
    else {
      seen.add(key);
      toAdd.push(toRecord(kind, values));
    }
  });
  STORES[kind].unshift(...toAdd);
  return { added: toAdd.length, skipped };
}
