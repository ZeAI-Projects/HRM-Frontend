export interface OnboardingMockRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  joiningDate: string;
  onboardingStatus: string;
}

export interface ProbationMockRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  status: string;
  pace20Score?: number | null;
  pace20MonthlyScores?: number[];
}

export const MOCK_ONBOARDING_RECORDS: OnboardingMockRecord[];
export const ONBOARDING_STATUSES_FILTER: string[];
export const MOCK_PROBATION_RECORDS: ProbationMockRecord[];
export const PROBATION_STATUSES_FILTER: string[];
