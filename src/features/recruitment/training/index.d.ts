import type { ComponentType } from "react";

export const TrainingPage: ComponentType<{
  onBack?: () => void;
  onViewTeam?: (program: { id: string; title: string }) => void;
  canPublish?: boolean;
  readOnly?: boolean;
}>;
