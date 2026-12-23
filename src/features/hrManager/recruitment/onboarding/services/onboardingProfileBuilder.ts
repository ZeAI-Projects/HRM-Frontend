import { formatProfileDate } from "@/features/profile/utils/profileUtils";

export const INCOMPLETE_LABEL = "Incomplete · Yet to be filled";

export interface OnboardingRecordLike {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  joiningDate: string;
  onboardingStatus: string;
}

const DOMAIN_BY_KEYWORD: Array<[RegExp, { domain: string; department: string }]> = [
  [/design|ux|ui/i, { domain: "Product Design", department: "Design" }],
  [/hr|recruit|people/i, { domain: "People Operations", department: "Human Resources" }],
  [/finance|account/i, { domain: "Corporate Finance", department: "Finance" }],
  [/ai|ml|data/i, { domain: "Data & AI", department: "Engineering" }],
  [/product|operations/i, { domain: "Product & Operations", department: "Product" }],
];

function inferOrgFromRole(role: string) {
  const matched = DOMAIN_BY_KEYWORD.find(([pattern]) => pattern.test(role));
  return matched ? matched[1] : { domain: "Product Engineering", department: "Engineering" };
}

function numericSeed(employeeId: string): number {
  const match = /(\d+)$/.exec(employeeId);
  if (!match) return 0;
  return Math.max(0, Number(match[1]) - 1032);
}

/**
 * Builds an onboarding-specific profile view for records opened from Onboarding Process.
 * - Pending onboarding records show basic onboarding details and mark other fields/sections as
 *   "Incomplete · Yet to be filled".
 * - Onboarded records include deterministic partial/missing fields or sections for some profiles.
 */
export function buildOnboardingProfile(record: OnboardingRecordLike) {
  const seed = numericSeed(record.employeeId);
  const slug = record.employeeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  const workEmail = `${slug || "employee"}@zeaisoft.com`;
  const personalEmail = `${slug || "employee"}@email.com`;
  const phoneSuffix = String(41000 + seed * 137).slice(-5);
  const phone = `+91 98765 ${phoneSuffix}`;
  const { domain, department } = inferOrgFromRole(record.role);
  const joinedDate = formatProfileDate(record.joiningDate);
  const isPending = record.onboardingStatus === "Pending";

  if (isPending) {
    const basicPhone = seed % 2 === 0 ? phone : INCOMPLETE_LABEL;
    return {
      isPending: true,
      lastUpdated: joinedDate,
      identity: {
        name: record.employeeName,
        employeeId: record.employeeId,
        email: workEmail,
        designation: record.role,
        status: "Onboarding Pending",
        statusTone: "pending",
        phone: basicPhone,
        location: "Chennai, India",
        domain,
        joinedDate,
        department,
        manager: "Maya Chen",
        tenure: "Not started",
        completion: 25,
        completionMessage:
          "Onboarding is pending. Remaining details are incomplete and yet to be filled.",
        employmentType: "Full-time",
      },
      personal: {
        fullName: record.employeeName,
        employeeId: record.employeeId,
        workEmail,
        personalEmailDisplay: INCOMPLETE_LABEL,
        phone: basicPhone,
        dateOfBirth: INCOMPLETE_LABEL,
        gender: INCOMPLETE_LABEL,
        bloodGroup: INCOMPLETE_LABEL,
        maritalStatus: INCOMPLETE_LABEL,
        residentialAddress: INCOMPLETE_LABEL,
        permanentAddress: INCOMPLETE_LABEL,
        emergencyContacts: [],
      },
      education: {
        records: [],
        skillsByCategory: [],
        certificationRecords: [],
      },
      professional: {
        experience: [],
        previousExperience: INCOMPLETE_LABEL,
      },
      documents: {
        items: [],
      },
    };
  }

  // Onboarded profiles: vary completeness deterministically so several profiles
  // have missing fields or incomplete sections while others are fully populated.
  const variant = seed % 5;
  const bloodGroups = ["O+", "A+", "B+", "AB+", "O-"];
  const missingPersonalAndDocs = variant === 1;
  const missingEducation = variant === 2;
  const missingProfessional = variant === 3 && seed !== 8;
  const missingCertsAndAddresses = variant === 4;

  const completion = missingEducation
    ? 62
    : missingProfessional
      ? 68
      : missingPersonalAndDocs
        ? 72
        : missingCertsAndAddresses
          ? 78
          : 96;

  const completionMessage =
    completion === 96
      ? "Onboarding profile details are complete."
      : "Some profile fields or sections are yet to be filled.";

  return {
    isPending: false,
    lastUpdated: joinedDate,
    identity: {
      name: record.employeeName,
      employeeId: record.employeeId,
      email: workEmail,
      designation: record.role,
      status: "Onboarded",
      statusTone: "active",
      phone,
      location: "Chennai, India",
      domain,
      joinedDate,
      department,
      manager: "Maya Chen",
      tenure: "New Hire",
      completion,
      completionMessage,
      employmentType: "Full-time",
    },
    personal: {
      fullName: record.employeeName,
      employeeId: record.employeeId,
      workEmail,
      personalEmailDisplay: missingProfessional ? INCOMPLETE_LABEL : personalEmail,
      phone,
      dateOfBirth: "1996-05-18",
      gender: seed % 2 === 0 ? "Male" : "Female",
      bloodGroup:
        missingPersonalAndDocs || missingProfessional
          ? INCOMPLETE_LABEL
          : bloodGroups[seed % bloodGroups.length],
      maritalStatus: missingEducation ? INCOMPLETE_LABEL : "Single",
      residentialAddress: missingCertsAndAddresses
        ? INCOMPLETE_LABEL
        : "24, Lake View Road, Adyar, Chennai, India",
      permanentAddress:
        missingPersonalAndDocs || missingCertsAndAddresses
          ? INCOMPLETE_LABEL
          : "24, Lake View Road, Adyar, Chennai, India",
      emergencyContacts: missingEducation
        ? []
        : [
            {
              name: `${record.employeeName.split(" ")[0]} Family`,
              relationship: "Parent",
              phone: `+91 98401 ${phoneSuffix}`,
              email: `emergency.${slug || "contact"}@email.com`,
            },
          ],
    },
    education: missingEducation
      ? {
          records: [],
          skillsByCategory: [],
          certificationRecords: [],
        }
      : {
          records: [
            {
              qualification: "Bachelor of Technology (B.Tech)",
              institution: "Anna University, Chennai",
              specialization: domain,
              year: "2022",
              status: "Completed",
            },
          ],
          skillsByCategory: [
            {
              category: "Core Skills",
              skills: [record.role, domain],
            },
            {
              category: "Soft Skills",
              skills: ["Communication", "Team Collaboration"],
            },
          ],
          certificationRecords: missingCertsAndAddresses
            ? []
            : [
                {
                  name: "Agile Delivery Practitioner",
                  issuer: "Scrum Alliance",
                  issued: "Mar 2024",
                  expires: "Expires Mar 2027",
                },
              ],
        },
    professional: missingProfessional
      ? {
          experience: [],
          previousExperience: INCOMPLETE_LABEL,
        }
      : {
          previousExperience: "2 years 4 months",
          experience: [
            {
              company: "BrightCore Systems Pvt. Ltd.",
              title: record.role,
              employmentType: "Full-time",
              description: `Worked on ${domain.toLowerCase()} deliverables and cross-functional initiatives.`,
              period: "10 Jan 2024 - 15 May 2026",
              duration: "2 years 4 months",
            },
          ],
        },
    documents: missingPersonalAndDocs
      ? {
          items: [],
        }
      : missingCertsAndAddresses
        ? {
            items: [
              {
                name: "Aadhaar Card",
                format: "PDF",
                size: "1.9 MB",
                uploaded: joinedDate,
                color: "blue",
              },
            ],
          }
        : {
            items: [
              {
                name: "Aadhaar Card",
                format: "PDF",
                size: "1.9 MB",
                uploaded: joinedDate,
                color: "blue",
              },
              {
                name: "PAN Card",
                format: "PDF",
                size: "1.1 MB",
                uploaded: joinedDate,
                color: "green",
              },
              {
                name: "Resume",
                format: "PDF",
                size: "1.6 MB",
                uploaded: joinedDate,
                color: "red",
              },
            ],
          },
  };
}
