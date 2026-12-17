const EMPLOYEE_SAMPLES = [
  ["Aarav Sharma", "Senior Product Designer"],
  ["Maya Patel", "Backend Engineer"],
  ["Preity Kapoor", "HR Business Partner"],
  ["Alex Martin", "Finance Analyst"],
  ["Rohan Mehta", "Product Operations Specialist"],
  ["Kanishka Sharma", "AI ML Engineer"],
  ["Paul Harris", "Full Stack Developer"],
  ["John Doe", "Product Manager"],
  ["Eleesa Fredrick", "Data Science Engineer"],
  ["Diwan Sharma", "AI ML Engineer"],
];

const ONBOARDING_STATUSES = [
  "Pending",
  "Onboarded",
  "Pending",
  "Onboarded",
  "Pending",
  "Onboarded",
  "Pending",
  "Pending",
  "Onboarded",
  "Onboarded",
];

export const MOCK_ONBOARDING_RECORDS = Array.from({ length: 90 }, (_, index) => {
  const [employeeName, role] = EMPLOYEE_SAMPLES[index % EMPLOYEE_SAMPLES.length];

  return {
    id: `onboarding-${index + 1}`,
    employeeId: `ZE-${String(1042 + index).padStart(4, "0")}`,
    employeeName,
    role,
    joiningDate: "2026-07-20",
    onboardingStatus: ONBOARDING_STATUSES[index % ONBOARDING_STATUSES.length],
  };
});

export const ONBOARDING_STATUSES_FILTER = ["Pending", "Onboarded"];

export const MOCK_PROBATION_RECORDS = [
  {
    id: "probation-1042",
    employeeId: "ZE-1042",
    employeeName: "Maya Chen",
    role: "Software Engineer",
    status: "Confirmed",
  },
  {
    id: "probation-1044",
    employeeId: "ZE-1044",
    employeeName: "Sarah Wilson",
    role: "UI/UX Designer",
    status: "Pending",
  },
  {
    id: "probation-1046",
    employeeId: "ZE-1046",
    employeeName: "Priya Sharma",
    role: "QA Engineer",
    status: "Under Probation",
  },
  {
    id: "probation-1048",
    employeeId: "ZE-1048",
    employeeName: "Ananya Rao",
    role: "ML Engineer",
    status: "Yet to Start",
  },
  {
    id: "probation-1049",
    employeeId: "ZE-1049",
    employeeName: "Michael Lee",
    role: "Data Engineer",
    status: "Completed",
  },
  {
    id: "probation-1050",
    employeeId: "ZE-1050",
    employeeName: "Kavya Nair",
    role: "Product Analyst",
    status: "Under Probation",
  },
  {
    id: "probation-1051",
    employeeId: "ZE-1051",
    employeeName: "Daniel Thomas",
    role: "AI Engineer",
    status: "Completed",
  },
];

export const PROBATION_STATUSES_FILTER = [
  "Confirmed",
  "Pending",
  "Under Probation",
  "Yet to Start",
  "Completed",
];
