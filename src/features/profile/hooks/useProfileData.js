import { useState } from "react";
import { MOCK_PROFILE } from "../services/mockProfileData";

export function useProfileData() {
  const [profile, setProfile] = useState(MOCK_PROFILE);

  function updateSection(sectionId, value) {
    setProfile((current) => ({
      ...current,
      [sectionId]: { ...value },
    }));
  }

  return { profile, updateSection };
}
