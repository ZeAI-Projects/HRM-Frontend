import {
  MOCK_ONBOARDING_RECORDS,
  MOCK_PROBATION_RECORDS,
  type OnboardingMockRecord,
  type ProbationMockRecord,
} from "./mockOnboardingData";

let onboardingStore: OnboardingMockRecord[] = MOCK_ONBOARDING_RECORDS.map((r) => ({ ...r }));
let probationStore: ProbationMockRecord[] = MOCK_PROBATION_RECORDS.map((r) => ({ ...r }));

export function getOnboardingRecords(mode: "onboarding"): OnboardingMockRecord[];
export function getOnboardingRecords(mode: "probation"): ProbationMockRecord[];
export function getOnboardingRecords(mode: "onboarding" | "probation") {
  return mode === "probation"
    ? probationStore.map((r) => ({ ...r }))
    : onboardingStore.map((r) => ({ ...r }));
}

export function setOnboardingRecords(
  mode: "onboarding" | "probation",
  next: OnboardingMockRecord[] | ProbationMockRecord[],
) {
  if (mode === "probation") {
    probationStore = (next as ProbationMockRecord[]).map((r) => ({ ...r }));
  } else {
    onboardingStore = (next as OnboardingMockRecord[]).map((r) => ({ ...r }));
  }
}

export function findOnboardingRecordById(memberId: string): OnboardingMockRecord | undefined {
  return onboardingStore.find(
    (item) =>
      item.employeeId.toLowerCase() === memberId.toLowerCase() ||
      item.id.toLowerCase() === memberId.toLowerCase(),
  );
}

export function resetOnboardingRecordsStore() {
  onboardingStore = MOCK_ONBOARDING_RECORDS.map((r) => ({ ...r }));
  probationStore = MOCK_PROBATION_RECORDS.map((r) => ({ ...r }));
}
