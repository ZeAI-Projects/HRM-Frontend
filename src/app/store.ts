import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "@/app/uiSlice";
import authReducer from "@/features/authentication/authSlice";
import dashboardReducer from "@/features/dashboard/dashboardSlice";
import teamLeadReducer from "@/features/teamLead/teamLeadSlice";

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    dashboard: dashboardReducer,
    teamLead: teamLeadReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
