import type { ComponentType } from "react";

export const MyProfilePage: ComponentType<{ onBack?: () => void }>;
export const ProfileIdentityCard: ComponentType<{
  identity: Record<string, unknown>;
  compact?: boolean;
}>;
export const ProfileSectionCard: ComponentType<{
  section: { id: string; title: string; subtitle: string };
  values: Record<string, unknown>;
  onEdit?: () => void;
  readOnly?: boolean;
}>;
export const PROFILE_SECTIONS: Array<{
  id: "personal" | "education" | "professional" | "documents";
  title: string;
  subtitle: string;
}>;
