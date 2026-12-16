import { useEffect, useState } from "react";
import { MOCK_PROFILE } from "../services/mockProfileData";

export function useProfileData(initialProfile = MOCK_PROFILE) {
  const [profile, setProfile] = useState(initialProfile);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  function updateSection(sectionId, value) {
    setProfile((current) => ({
      ...current,
      [sectionId]: { ...value },
    }));
  }

  return { profile, updateSection };
}
