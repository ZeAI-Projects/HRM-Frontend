import type { DemoRoleId } from "@/features/authentication/roles";
import type { TeamMemberRecord } from "@/features/teamLead/types/teamLead.types";

export interface HrEmployeeGroup {
  id: string;
  title: string;
  subtitle: string;
  isManagerTeam?: boolean;
  /** The Team Lead, selectable on their own. Absent for the HR Manager's own team. */
  lead?: TeamMemberRecord;
  members: TeamMemberRecord[];
}

/** Everyone a group contributes to the dashboard: its lead (if any) and members. */
export function getGroupPeople(group: HrEmployeeGroup): TeamMemberRecord[] {
  return group.lead ? [group.lead, ...group.members] : group.members;
}

/** Demo record for a Team Lead, based on the profile shape of one of their members. */
function buildLeadRecord(
  id: string,
  name: string,
  department: string,
  template: TeamMemberRecord,
): TeamMemberRecord {
  const email = `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@zeaisoft.com`;
  const designation = "Team Lead";
  return {
    ...template,
    id,
    name,
    initials: name.split(" ").map((part) => part[0]).join("").slice(0, 2),
    designation,
    department,
    role: "team-lead",
    clockedStatus: "Clocked",
    isAssignedTeamMember: false,
    profile: {
      ...template.profile,
      identity: {
        ...template.profile.identity,
        name,
        employeeId: id,
        email,
        designation,
        department,
        status: "Active",
      },
      personal: {
        ...template.profile.personal,
        fullName: name,
        employeeId: id,
        workEmail: email,
      },
    },
  };
}

interface HrExecSeed {
  id: string;
  name: string;
  initials: string;
  designation: string;
  email: string;
  location: string;
  clockedStatus: "Clocked" | "Not Yet" | "Leave";
  casualLeavesDays: number;
  sickLeavesDays: number;
  permissionHours: number;
}

const HR_EXEC_SEEDS: HrExecSeed[] = [
  {
    id: "ZeAI003",
    name: "Priya Nair",
    initials: "PN",
    designation: "HR Executive",
    email: "priya.nair@zeaisoft.com",
    location: "Chennai, India",
    clockedStatus: "Clocked",
    casualLeavesDays: 2,
    sickLeavesDays: 1,
    permissionHours: 1.5,
  },
  {
    id: "ZeAI095",
    name: "Riya Verma",
    initials: "RV",
    designation: "HR Executive",
    email: "riya.verma@zeaisoft.com",
    location: "Bengaluru, India",
    clockedStatus: "Clocked",
    casualLeavesDays: 1,
    sickLeavesDays: 1,
    permissionHours: 1,
  },
  {
    id: "ZeAI096",
    name: "Aditya Joshi",
    initials: "AJ",
    designation: "Senior HR Executive",
    email: "aditya.joshi@zeaisoft.com",
    location: "Hyderabad, India",
    clockedStatus: "Not Yet",
    casualLeavesDays: 3,
    sickLeavesDays: 1,
    permissionHours: 2,
  },
  {
    id: "ZeAI097",
    name: "Meenakshi Iyer",
    initials: "MI",
    designation: "Talent Acquisition Executive",
    email: "meenakshi.iyer@zeaisoft.com",
    location: "Pune, India",
    clockedStatus: "Clocked",
    casualLeavesDays: 2,
    sickLeavesDays: 2,
    permissionHours: 0.5,
  },
  {
    id: "ZeAI098",
    name: "Siddharth Nair",
    initials: "SN",
    designation: "HR Operations Executive",
    email: "siddharth.nair@zeaisoft.com",
    location: "Mumbai, India",
    clockedStatus: "Leave",
    casualLeavesDays: 4,
    sickLeavesDays: 1,
    permissionHours: 1,
  },
];

function buildHrExecRecord(seed: HrExecSeed, index: number): TeamMemberRecord {
  const slug = seed.name.toLowerCase().replace(/[^a-z]+/g, ".");
  const phone = `+91 98402 ${String(3100 + index * 47).padStart(4, "0")}`;
  return {
    id: seed.id,
    name: seed.name,
    initials: seed.initials,
    designation: seed.designation,
    department: "Human Resources",
    projects: [],
    casualLeavesDays: seed.casualLeavesDays,
    sickLeavesDays: seed.sickLeavesDays,
    permissionHours: seed.permissionHours,
    clockedStatus: seed.clockedStatus,
    feedbackStatus: "Completed",
    isAssignedTeamMember: false,
    profile: {
      lastUpdated: "18 Dec 2026",
      identity: {
        name: seed.name,
        employeeId: seed.id,
        email: seed.email,
        designation: seed.designation,
        status: seed.clockedStatus === "Leave" ? "On Leave" : "Active",
        phone,
        location: seed.location,
        domain: "Human Resources",
        joinedDate: "14 Mar 2023",
        department: "Human Resources",
        manager: "Gray Williams",
        tenure: "3 years 9 mos",
        completion: 95,
        employmentType: "Full-time",
      },
      performanceKpis: {
        productivity: 92,
        quality: 94,
        attendance: 95,
        results: 93,
      },
      leaveSummary: {
        casualLeaveDays: seed.casualLeavesDays,
        sickLeaveDays: seed.sickLeavesDays,
      },
      personal: {
        fullName: seed.name,
        employeeId: seed.id,
        workEmail: seed.email,
        personalEmailDisplay: `${slug}@email.com`,
        phone,
        dateOfBirth: "1995-08-22",
        gender: index % 2 === 0 ? "Female" : "Male",
        bloodGroup: "O+",
        maritalStatus: "Single",
        residentialAddress: `18, Cathedral Road, ${seed.location}`,
        permanentAddress: `18, Cathedral Road, ${seed.location}`,
        emergencyContacts: [
          {
            name: "Kavitha Nair",
            relationship: "Parent",
            phone: `+91 98409 ${String(4100 + index * 31).padStart(4, "0")}`,
            email: `family.${slug}@email.com`,
          },
        ],
      },
      education: {
        records: [
          {
            qualification: "MBA in Human Resources",
            institution: "XLRI Jamshedpur",
            specialization: "People Operations & Talent",
            year: "2020",
            status: "Completed",
          },
        ],
        skillsByCategory: [
          {
            category: "Core HR",
            skills: ["Talent Acquisition", "Employee Relations", "HRMS Operations"],
          },
          {
            category: "Soft Skills",
            skills: ["Stakeholder Alignment", "Conflict Resolution"],
          },
        ],
        certificationRecords: [
          {
            name: "SHRM Certified Professional",
            issuer: "SHRM",
            issued: "May 2024",
            expires: "No expiry",
          },
        ],
      },
      professional: {
        previousExperience: "3 years 6 months",
        experience: [
          {
            company: "ZeAI Soft Pvt. Ltd.",
            title: seed.designation,
            employmentType: "Full-time",
            description:
              "Managed employee lifecycle operations, recruitment drives, and HR compliance workflows.",
            period: "Mar 2023 - Present",
            duration: "3 years 9 months",
          },
        ],
      },
      documents: {
        items: [
          {
            name: "Resume",
            format: "PDF",
            size: "1.4 MB",
            uploaded: "12 Jun 2025",
            color: "red",
          },
          {
            name: "PAN",
            format: "PDF",
            size: "780 KB",
            uploaded: "14 Mar 2023",
            color: "green",
          },
        ],
      },
    },
  };
}

export const HR_EXECUTIVES_UNDER_MANAGER: TeamMemberRecord[] = HR_EXEC_SEEDS.map(
  (seed, index) => buildHrExecRecord(seed, index),
);

const TEAM_LEAD_GROUP_DEFS = [
  {
    id: "tl-aravind",
    title: "Aravind Krishnan",
    subtitle: "TL-201 · Engineering",
    departments: new Set(["Engineering"]),
  },
  {
    id: "tl-sneha",
    title: "Sneha Iyer",
    subtitle: "TL-202 · Product & Design",
    departments: new Set(["Product", "Design"]),
  },
  {
    id: "tl-vikram",
    title: "Vikram Nair",
    subtitle: "TL-203 · Quality Assurance",
    departments: new Set(["Quality Assurance"]),
  },
  {
    id: "tl-kavitha",
    title: "Kavitha Menon",
    subtitle: "TL-204 · Operations",
    departments: new Set(["Operations"]),
  },
] as const;

export function buildHrEmployeeGroups(
  directory: TeamMemberRecord[],
  roleId?: DemoRoleId,
): HrEmployeeGroup[] {
  const assignedMembers = directory.filter((m) => m.isAssignedTeamMember);
  const unassignedMembers = directory.filter(
    (m) => !m.isAssignedTeamMember && m.role !== "hr-manager",
  );

  const tlGroups: HrEmployeeGroup[] = [
    {
      id: "tl-maya-chen",
      title: "Maya Chen",
      subtitle: "ZeAI002 · Resource & Development",
      lead: assignedMembers[0]
        ? buildLeadRecord("ZeAI002", "Maya Chen", "Engineering", assignedMembers[0])
        : undefined,
      members: assignedMembers,
    },
  ];

  const assignedToExtra = new Set<string>();
  for (let i = 0; i < TEAM_LEAD_GROUP_DEFS.length; i += 1) {
    const def = TEAM_LEAD_GROUP_DEFS[i];
    const isLast = i === TEAM_LEAD_GROUP_DEFS.length - 1;
    const members = unassignedMembers.filter((m) => {
      if (assignedToExtra.has(m.id)) return false;
      if (isLast || def.departments.has(m.department)) {
        assignedToExtra.add(m.id);
        return true;
      }
      return false;
    });
    if (members.length > 0) {
      tlGroups.push({
        id: def.id,
        title: def.title,
        subtitle: def.subtitle,
        lead: buildLeadRecord(
          def.subtitle.split(" · ")[0],
          def.title,
          def.subtitle.split(" · ")[1],
          members[0],
        ),
        members,
      });
    }
  }

  const nonEmptyTlGroups = tlGroups.filter((group) => group.members.length > 0);

  if (roleId === "hr-manager" || roleId === "super-admin") {
    return [
      {
        id: "hr-manager-executives",
        title: "Gray Williams (My Team)",
        subtitle: "ZeAI004 · HR Executives",
        isManagerTeam: true,
        members: HR_EXECUTIVES_UNDER_MANAGER,
      },
      ...nonEmptyTlGroups,
    ];
  }

  return nonEmptyTlGroups;
}
