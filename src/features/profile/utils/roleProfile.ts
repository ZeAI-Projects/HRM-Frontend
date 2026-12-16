import {
  DEMO_ROLE_WORK_INFO,
} from "@/features/authentication/config/demoRoles";
import type { AuthUser } from "@/features/authentication/types/auth.types";
import { MOCK_PROFILE } from "@/features/profile/services/mockProfileData";

/**
 * My Profile data for the signed-in user. Roles with work info (HR Executive) get their own
 * name, ID, email, designation, domain and reporting manager; everyone else keeps the default mock.
 */
export function buildRoleProfile(user: AuthUser) {
  const work = DEMO_ROLE_WORK_INFO[user.role];
  if (!work) return MOCK_PROFILE;

  return {
    ...MOCK_PROFILE,
    identity: {
      ...MOCK_PROFILE.identity,
      name: user.name,
      employeeId: user.id,
      email: user.email,
      designation: work.designation,
      domain: work.domain,
      department: work.domain,
      manager: work.reportsTo,
    },
    personal: {
      ...MOCK_PROFILE.personal,
      fullName: user.name,
      employeeId: user.id,
      workEmail: user.email,
      personalEmail: `${user.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      personalEmailDisplay: `${user.name.toLowerCase().replace(/\s+/g, ".")}@email.com`,
    },
    professional: {
      ...MOCK_PROFILE.professional,
      employeeId: user.id,
      workEmail: user.email,
      department: work.domain,
      designation: work.designation,
      reportingManager: work.reportsTo,
    },
  };
}
