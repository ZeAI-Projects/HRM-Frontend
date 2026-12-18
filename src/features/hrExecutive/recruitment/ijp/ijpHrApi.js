/**
 * IJP – HR Executive API (Application Management).
 * STATUS: endpoints are PENDING BACKEND CONFIRMATION; the fetchers below use in-memory mock data.
 * Replace the bodies with `request(...)` calls once the backend is available – the contract
 * ({ items, total } lists, `{ ...application }` for one record) stays the same.
 */
import { MOCK_APPLICATION_MANAGEMENT } from '@/features/hrExecutive/recruitment/ijp/mockApplicationManagementData';
import { pageRecords } from '@/features/hrExecutive/recruitment/hrPaging';

export const IJP_HR_ENDPOINTS = {
  applications: '/recruitment/ijp/management/applications',
  application: (id) => `/recruitment/ijp/management/applications/${id}`,
  applicationResume: (id) => `/recruitment/ijp/management/applications/${id}/resume`,
};

export async function fetchApplicationsForReview(params) {
  return pageRecords(MOCK_APPLICATION_MANAGEMENT, params, {
    searchKeys: ['title', 'role', 'employeeName', 'employeeId', 'workEmail'],
    dateKey: 'submittedAt',
  });
}

export async function fetchApplicationFilterOptions() {
  return {
    locations: [...new Set(MOCK_APPLICATION_MANAGEMENT.map((a) => a.location))],
    roles: [...new Set(MOCK_APPLICATION_MANAGEMENT.map((a) => a.role))],
  };
}
