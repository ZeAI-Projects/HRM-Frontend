import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import type { DemoRoleId } from "@/features/authentication/roles";
import { authService } from "@/features/authentication/services/authService";
import type { AuthSession } from "@/features/authentication/types/auth.types";
import { storageService } from "@/services/storage/localStorage";

interface AuthState {
  session: AuthSession;
  loading: boolean;
  error: string | null;
}

const storedSession = storageService.get<AuthSession | null>("zeka_auth_session", null);

const initialState: AuthState = {
  session: storedSession ?? {
    isAuthenticated: false,
    user: { ...DEFAULT_EMPLOYEE },
    signedInAt: "",
  },
  loading: false,
  error: null,
};

export const signInWithSso = createAsyncThunk<AuthSession, DemoRoleId | void>(
  "auth/signInWithSso",
  async (role) => {
    return authService.signIn({
      provider: "sso",
      role: role ?? "employee",
    });
  },
);

export const signOutSession = createAsyncThunk("auth/signOutSession", async () => {
  await authService.signOut();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signInWithSso.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signInWithSso.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload;
      })
      .addCase(signInWithSso.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Unable to sign in via SSO.";
      })
      .addCase(signOutSession.fulfilled, (state) => {
        state.session = {
          isAuthenticated: false,
          user: { ...DEFAULT_EMPLOYEE },
          signedInAt: "",
        };
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
