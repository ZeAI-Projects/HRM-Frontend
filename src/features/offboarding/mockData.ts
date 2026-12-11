export interface OffboardingFormValues {
  resignationDate: string;
  proposedLastWorkingDay: string;
  reason: string;
  comments: string;
  confirmed: boolean;
}

export interface OffboardingDocument {
  id: string;
  name: string;
  description: string;
}

export const OFFBOARDING_FORM_DEFAULTS: OffboardingFormValues = {
  resignationDate: "",
  proposedLastWorkingDay: "",
  reason: "",
  comments: "",
  confirmed: false,
};

export const OFFBOARDING_REASON_OPTIONS = [
  "Career Growth",
  "Higher Studies",
  "Personal Reasons",
  "Relocation",
  "Other",
];

export const OFFBOARDING_DOCUMENTS: OffboardingDocument[] = [];
