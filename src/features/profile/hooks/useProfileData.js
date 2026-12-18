import { useEffect, useState } from "react";
import { HR_ROLE_WORK_INFO } from "@/features/authentication/roles";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { MOCK_PROFILE } from "../services/mockProfileData";

function buildRoleProfile(user) {
  const hrWork = HR_ROLE_WORK_INFO[user.demoRole];
  if (hrWork) {
    return {
      ...MOCK_PROFILE,
      identity: {
        ...MOCK_PROFILE.identity,
        name: user.name,
        employeeId: user.id,
        email: user.email,
        designation: hrWork.designation,
        domain: hrWork.domain,
        manager: hrWork.reportsTo,
      },
      personal: {
        ...MOCK_PROFILE.personal,
        fullName: user.name,
        employeeId: user.id,
        workEmail: user.email,
        personalEmail: user.email,
        personalEmailDisplay: user.email,
        gender: "Female",
      },
      professional: {
        ...MOCK_PROFILE.professional,
        employeeId: user.id,
        designation: hrWork.designation,
        workEmail: user.email,
        reportingManager: hrWork.reportsTo,
      },
    };
  }
  if (user.demoRole !== "team-lead") return MOCK_PROFILE;
  return {
    ...MOCK_PROFILE,
    identity: {
      ...MOCK_PROFILE.identity,
      name: user.name,
      employeeId: user.id,
      email: user.email,
      designation: user.role,
      domain: "Resource & Development",
    },
    personal: {
      ...MOCK_PROFILE.personal,
      fullName: user.name,
      employeeId: user.id,
      workEmail: user.email,
      personalEmail: user.email,
      personalEmailDisplay: "mayachen@email.com",
      gender: "Female",
    },
    professional: {
      ...MOCK_PROFILE.professional,
      employeeId: user.id,
      designation: user.role,
      workEmail: user.email,
    },
  };
}

export function useProfileData() {
  const user = useCurrentUser();
  const [profile, setProfile] = useState(() => buildRoleProfile(user));

  const { demoRole, email, id, name, role } = user;

  useEffect(() => {
    setProfile(buildRoleProfile({ demoRole, email, id, name, role }));
  }, [demoRole, email, id, name, role]);

  function updateSection(sectionId, value) {
    setProfile((current) => ({
      ...current,
      [sectionId]: { ...value },
    }));
  }

  return { profile, updateSection };
}
