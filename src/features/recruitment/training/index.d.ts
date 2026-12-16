import type { ComponentType } from "react";

export const TrainingPage: ComponentType<{
  onBack?: () => void;
  /** HR Executive only: "View More" opens the team status view for the programme. */
  onViewTeam?: (program: { id: string; title: string }) => void;
}>;

export const TeamTrainingStatusPage: ComponentType<{
  programId: string;
  onBack?: () => void;
}>;
