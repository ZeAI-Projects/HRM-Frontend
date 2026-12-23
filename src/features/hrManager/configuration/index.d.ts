import type { ComponentType } from "react";

export type ConfigurationTab = "shift" | "holiday";

export const ConfigurationPage: ComponentType<{
  initialTab?: ConfigurationTab;
  onBack?: () => void;
  onTabChange?: (tab: ConfigurationTab) => void;
  readOnly?: boolean;
}>;
