export type ProfileRequestType =
  | "Personal Details"
  | "Educational Details"
  | "Professional Details"
  | "Manage Documents";
export type ProfileRequestStatus = "Pending" | "Approved" | "Rejected";

export interface ProfileRequest {
  id: string;
  employeeName: string;
  employeeId: string;
  workEmail: string;
  requestType: ProfileRequestType;
  /** yyyy-mm-dd */
  submittedOn: string;
  status: ProfileRequestStatus;
}

export const PROFILE_REQUEST_TYPES: ProfileRequestType[] = [
  "Personal Details",
  "Educational Details",
  "Professional Details",
  "Manage Documents",
];
export const PROFILE_REQUEST_STATUSES: ProfileRequestStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
];

type Seed = [string, string, string, ProfileRequestType, string, ProfileRequestStatus];

/** The first rows are laid out as in the design; the rest fill the 24 requests. */
const SEEDS: Seed[] = [
  ["Alex Johnson", "ZeAI042", "alex.johnson@zeaisoft.com", "Personal Details", "2026-11-11", "Pending"],
  ["Maya Chen", "ZeAI087", "maya.chen5@zeaisoft.com", "Professional Details", "2026-11-20", "Pending"],
  ["Ravi Patel", "ZeAI054", "patel.ravi@zeaisoft.com", "Personal Details", "2026-11-15", "Pending"],
  ["Sofia Williams", "ZeAI032", "sofia.williams@zeaisoft.com", "Educational Details", "2026-11-23", "Pending"],
  ["Kanishka Sharma", "ZeAI111", "kanishka.sharma@zeaisoft.com", "Manage Documents", "2026-12-15", "Pending"],
  ["Edward Marques", "ZeAI123", "edward.marques@zeaisoft.com", "Personal Details", "2026-11-11", "Pending"],
  ["Alex Johnson", "ZeAI042", "alex.johnson@zeaisoft.com", "Manage Documents", "2026-11-11", "Pending"],
  ["Noah Patel", "ZeAI037", "noah.patel@zeaisoft.com", "Educational Details", "2026-12-02", "Pending"],
  ["Ava Kim", "ZeAI022", "ava.kim@zeaisoft.com", "Personal Details", "2026-11-04", "Approved"],
  ["Liam Carter", "ZeAI056", "liam.carter@zeaisoft.com", "Professional Details", "2026-11-05", "Approved"],
  ["Sophia Reed", "ZeAI081", "sophia.reed@zeaisoft.com", "Manage Documents", "2026-11-06", "Approved"],
  ["Ethan Brooks", "ZeAI094", "ethan.brooks@zeaisoft.com", "Educational Details", "2026-11-07", "Approved"],
  ["Isabella Rossi", "ZeAI103", "isabella.rossi@zeaisoft.com", "Personal Details", "2026-11-09", "Approved"],
  ["Priya Nair", "ZeAI003", "priya.nair@zeaisoft.com", "Professional Details", "2026-11-10", "Approved"],
  ["Kiran Shah", "ZeAI031", "kiran.shah@zeaisoft.com", "Manage Documents", "2026-11-12", "Approved"],
  ["Neelam Joshi", "ZeAI032", "neelam.joshi@zeaisoft.com", "Personal Details", "2026-11-13", "Approved"],
  ["Sameer Khan", "ZeAI033", "sameer.khan@zeaisoft.com", "Educational Details", "2026-11-16", "Approved"],
  ["Divya Menon", "ZeAI023", "divya.menon@zeaisoft.com", "Professional Details", "2026-11-17", "Approved"],
  ["Karthik S", "ZeAI022", "karthik.s@zeaisoft.com", "Personal Details", "2026-11-18", "Approved"],
  ["John Doe", "ZeAI001", "john.doe@zeaisoft.com", "Manage Documents", "2026-11-19", "Approved"],
  ["Arjun Nair", "ZeAI005", "arjun.nair@zeaisoft.com", "Personal Details", "2026-11-02", "Rejected"],
  ["Sneha Kulkarni", "ZeAI006", "sneha.kulkarni@zeaisoft.com", "Educational Details", "2026-11-03", "Rejected"],
  ["Neha Kapoor", "ZeAI007", "neha.kapoor@zeaisoft.com", "Manage Documents", "2026-11-08", "Rejected"],
  ["Rahul Verma", "ZeAI064", "rahul.verma@zeaisoft.com", "Professional Details", "2026-11-14", "Rejected"],
];

const requests: ProfileRequest[] = SEEDS.map(
  ([employeeName, employeeId, workEmail, requestType, submittedOn, status], index) => ({
    id: `PR-${String(index + 1).padStart(3, "0")}`,
    employeeName,
    employeeId,
    workEmail,
    requestType,
    submittedOn,
    status,
  }),
);

export function listProfileRequests(): ProfileRequest[] {
  return requests.slice();
}

export function getProfileRequest(id: string): ProfileRequest | undefined {
  return requests.find((request) => request.id === id);
}

/** Mock persistence: replace with the real approve / reject call. */
export function decideProfileRequest(
  id: string,
  status: Exclude<ProfileRequestStatus, "Pending">,
): void {
  const request = requests.find((item) => item.id === id);
  if (request) request.status = status;
}

/* ----------------------------- review payloads ---------------------------- */

export interface PersonalDetailsPayload {
  fullName: string;
  employeeId: string;
  workEmail: string;
  personalEmail: string;
  mobile: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  maritalStatus: string;
  residentialAddress: string;
  permanentAddress: string;
  emergencyContacts: { name: string; relation: string; phone: string; email: string }[];
}

export interface EducationalDetailsPayload {
  education: { degree: string; institution: string; period: string; status: string }[];
  skills: { group: string; items: string[] }[];
  certifications: { name: string; meta: string }[];
}

export interface ProfessionalDetailsPayload {
  history: {
    company: string;
    role: string;
    description: string;
    period: string;
    duration: string;
  }[];
  totalExperience: string;
}

export interface DocumentsPayload {
  documents: { name: string; meta: string; tone: "red" | "blue" | "green" | "amber" | "purple" }[];
}

export type ProfileRequestPayload =
  | { type: "Personal Details"; data: PersonalDetailsPayload }
  | { type: "Educational Details"; data: EducationalDetailsPayload }
  | { type: "Professional Details"; data: ProfessionalDetailsPayload }
  | { type: "Manage Documents"; data: DocumentsPayload };

/** Sample review content (mock). Swap for the submitted change set from the API. */
export function getProfileRequestPayload(request: ProfileRequest): ProfileRequestPayload {
  switch (request.requestType) {
    case "Personal Details":
      return {
        type: "Personal Details",
        data: {
          fullName: request.employeeName,
          employeeId: request.employeeId,
          workEmail: request.workEmail,
          personalEmail: `${request.employeeName.split(" ")[0].toLowerCase()}@email.com`,
          mobile: "+91 98765 43210",
          dateOfBirth: "14 Aug 1994",
          gender: "Male",
          bloodGroup: "B+",
          maritalStatus: "Married",
          residentialAddress: "24, Lake View Road, Park Street, New York City, United States",
          permanentAddress: "24, Lake View Road, Park Street, New York City, United States",
          emergencyContacts: [
            { name: "Eleesa Doe", relation: "Spouse", phone: "+91 98401 23456", email: "eleesa.doe@email.com" },
            { name: "Alex Doe", relation: "Son", phone: "+91 98401 45323", email: "alex.doe@email.com" },
          ],
        },
      };
    case "Educational Details":
      return {
        type: "Educational Details",
        data: {
          education: [
            { degree: "Master of Business Administration (MBA)", institution: "University of California · Human Resource Management", period: "2018", status: "Completed" },
            { degree: "Bachelor of Commerce (B.Com)", institution: "Stevan University, New York · Corporate Secretaryship", period: "2016", status: "Completed" },
          ],
          skills: [
            { group: "Technical", items: ["HRIS systems", "Advanced Excel"] },
            { group: "Soft skills", items: ["Communication", "Conflict resolution"] },
            { group: "Other", items: ["HR compliance", "Talent sourcing"] },
          ],
          certifications: [
            { name: "SHRM Certified Professional (SHRM-CP)", meta: "SHRM · Issued Mar 2023 · Expires Mar 2026" },
            { name: "People Analytics Foundations", meta: "AIHR · Issued Nov 2022 · No expiry" },
          ],
        },
      };
    case "Professional Details":
      return {
        type: "Professional Details",
        data: {
          history: [
            { company: "BrightCore Systems Pvt. Ltd.", role: "HR Associate · Full-time", description: "Recruitment coordination, onboarding, employee records and HR operations.", period: "10 Jan 2019 - 11 Feb 2022", duration: "3 years 1 month" },
            { company: "Nexa People Services", role: "HR Coordinator · Full-time", description: "Supported payroll administration, benefits, employee engagement and compliance.", period: "01 Jun 2016 - 31 Dec 2018", duration: "2 years 7 months" },
          ],
          totalExperience: "5 years 8 months",
        },
      };
    default:
      return {
        type: "Manage Documents",
        data: {
          documents: [
            { name: "Resume", meta: "PDF · 1.8 MB · Uploaded 12 Jun 2025", tone: "red" },
            { name: "Aadhar Card", meta: "PDF · 2.4 MB · Uploaded 04 Apr 2022", tone: "blue" },
            { name: "PAN", meta: "PDF · 820 KB · Uploaded 04 Apr 2022", tone: "green" },
            { name: "Passport", meta: "JPG · 1.1 MB · Uploaded 18 Feb 2022", tone: "amber" },
            { name: "10th Mark Sheet", meta: "PDF · 640 KB · Uploaded 18 Feb 2022", tone: "purple" },
            { name: "12th Mark Sheet", meta: "PDF · 740 KB · Uploaded 18 Feb 2022", tone: "purple" },
          ],
        },
      };
  }
}
