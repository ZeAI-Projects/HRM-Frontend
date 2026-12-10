import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { store } from "@/app/store";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return <Provider store={store}>{children}</Provider>;
}
