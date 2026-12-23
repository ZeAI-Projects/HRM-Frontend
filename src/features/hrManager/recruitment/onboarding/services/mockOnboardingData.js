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
    employeeId: `ZeAI${1032 + index}`,
    employeeName,
    role,
    joiningDate: "2026-07-20",
    onboardingStatus: ONBOARDING_STATUSES[index % ONBOARDING_STATUSES.length],
  };
});

export const ONBOARDING_STATUSES_FILTER = ["Pending", "Onboarded"];

const PROBATION_SIX_MONTH_SERIES = [
  [17.2, 17.5, 17.8, 18.0, 18.2, 18.5],
  [15.6, 15.9, 16.2, 16.4, 16.5, 16.8],
  [16.0, 16.2, 16.5, 16.7, 17.0, 17.2],
  [17.6, 17.9, 18.1, 18.3, 18.4, 18.7],
  [16.4, 16.6, 16.8, 17.0, 17.3, 17.5],
  [15.2, 15.5, 15.8, 16.0, 16.2, 16.4],
];

const RAW_PROBATION_RECORDS = [
  {
    id: "probation-002",
    employeeId: "ZeAI002",
    employeeName: "Maya Chen",
    role: "Software Engineer",
    status: "Confirmed",
  },
  {
    id: "probation-1044",
    employeeId: "ZeAI1044",
    employeeName: "Sarah Wilson",
    role: "UI/UX Designer",
    status: "Under Probation",
  },
  {
    id: "probation-1046",
    employeeId: "ZeAI1046",
    employeeName: "Priya Sharma",
    role: "QA Engineer",
    status: "Under Probation",
  },
  {
    id: "probation-1048",
    employeeId: "ZeAI1048",
    employeeName: "Ananya Rao",
    role: "ML Engineer",
    status: "Yet to Start",
  },
  {
    id: "probation-1049",
    employeeId: "ZeAI1049",
    employeeName: "Michael Lee",
    role: "Data Engineer",
    status: "Completed",
  },
  {
    id: "probation-1050",
    employeeId: "ZeAI1050",
    employeeName: "Kavya Nair",
    role: "Product Analyst",
    status: "Under Probation",
  },
  {
    id: "probation-1051",
    employeeId: "ZeAI1051",
    employeeName: "Daniel Thomas",
    role: "AI Engineer",
    status: "Completed",
  },
  {
    id: "probation-1052",
    employeeId: "ZeAI1052",
    employeeName: "Rahul Menon",
    role: "Backend Engineer",
    status: "Under Probation",
  },
  {
    id: "probation-1053",
    employeeId: "ZeAI1053",
    employeeName: "Divya Iyer",
    role: "Frontend Developer",
    status: "Confirmed",
  },
  {
    id: "probation-1055",
    employeeId: "ZeAI1055",
    employeeName: "Karthik Reddy",
    role: "DevOps Engineer",
    status: "Under Probation",
  },
  {
    id: "probation-1057",
    employeeId: "ZeAI1057",
    employeeName: "Sneha Nair",
    role: "Business Analyst",
    status: "Completed",
  },
  {
    id: "probation-1058",
    employeeId: "ZeAI1058",
    employeeName: "Vikram Singh",
    role: "Cloud Architect",
    status: "Under Probation",
  },
  {
    id: "probation-1059",
    employeeId: "ZeAI1059",
    employeeName: "Neha Gupta",
    role: "Data Analyst",
    status: "Yet to Start",
  },
  {
    id: "probation-1060",
    employeeId: "ZeAI1060",
    employeeName: "Aditya Joshi",
    role: "Support Engineer",
    status: "Confirmed",
  },
  {
    id: "probation-1061",
    employeeId: "ZeAI1061",
    employeeName: "Pooja Desai",
    role: "Technical Writer",
    status: "Under Probation",
  },
  {
    id: "probation-1062",
    employeeId: "ZeAI1062",
    employeeName: "Nikhil Verma",
    role: "QA Engineer",
    status: "Completed",
  },
  {
    id: "probation-1063",
    employeeId: "ZeAI1063",
    employeeName: "Isha Kulkarni",
    role: "Marketing Executive",
    status: "Under Probation",
  },
  {
    id: "probation-1064",
    employeeId: "ZeAI1064",
    employeeName: "Varun Rao",
    role: "Full Stack Developer",
    status: "Under Probation",
  },
  {
    id: "probation-1065",
    employeeId: "ZeAI1065",
    employeeName: "Tanvi Pillai",
    role: "HR Associate",
    status: "Confirmed",
  },
  {
    id: "probation-1066",
    employeeId: "ZeAI1066",
    employeeName: "Siddharth Bose",
    role: "Product Manager",
    status: "Yet to Start",
  },
  {
    id: "probation-1068",
    employeeId: "ZeAI1068",
    employeeName: "Meera Chopra",
    role: "Finance Analyst",
    status: "Completed",
  },
  {
    id: "probation-1069",
    employeeId: "ZeAI1069",
    employeeName: "Arjun Kapoor",
    role: "Security Engineer",
    status: "Under Probation",
  },
  {
    id: "probation-1070",
    employeeId: "ZeAI1070",
    employeeName: "Ritu Agarwal",
    role: "Recruiter",
    status: "Yet to Start",
  },
  {
    id: "probation-1072",
    employeeId: "ZeAI1072",
    employeeName: "Farhan Ali",
    role: "Mobile Developer",
    status: "Confirmed",
  },
];

export const MOCK_PROBATION_RECORDS = RAW_PROBATION_RECORDS.map(
  (record, index) => {
    if (record.status === "Yet to Start") {
      return {
        ...record,
        pace20Score: null,
        pace20MonthlyScores: [],
      };
    }
    const monthly =
      PROBATION_SIX_MONTH_SERIES[index % PROBATION_SIX_MONTH_SERIES.length];
    const avg =
      Math.round(
        (monthly.reduce((sum, score) => sum + score, 0) / monthly.length) * 10,
      ) / 10;
    return {
      ...record,
      pace20Score: avg,
      pace20MonthlyScores: monthly,
    };
  },
);

export const PROBATION_STATUSES_FILTER = [
  "Confirmed",
  "Under Probation",
  "Yet to Start",
  "Completed",
];
