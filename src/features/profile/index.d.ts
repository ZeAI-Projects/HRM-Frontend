import type { ComponentType } from "react";

export const MyProfilePage: ComponentType<{
  onBack?: () => void;
  readOnly?: boolean;
  profileData?: object;
}>;
