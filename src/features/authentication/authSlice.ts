import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { authService } from "@/features/authentication/services/authService";
import type { AuthSession, UserRole } from "@/features/authentication/types/auth.types";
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

/** SSO sign-in for the role chosen on the role picker (defaults to employee). */
export const signInWithSso = createAsyncThunk<AuthSession, UserRole | void>(
  "auth/signInWithSso",
  async (role) => {
    return authService.signIn({ provider: "sso", role: role ?? "employee" });
  },
);

/** Demo mode: sign in as one of the preset roles (no real credentials). */
export const signInWithDemoRole = createAsyncThunk(
  "auth/signInWithDemoRole",
  async (role: UserRole) => {
    return authService.signIn({ provider: "demo", role });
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
      .addCase(signInWithSso.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload;
      })
      .addCase(signInWithDemoRole.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload;
      })
      .addCase(signInWithSso.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Unable to sign in via SSO.";
      })
      .addCase(signInWithDemoRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Unable to sign in with this demo account.";
      })
      .addCase(signOutSession.fulfilled, (state) => {
        state.session = {
          isAuthenticated: false,
          user: { ...DEFAULT_EMPLOYEE },
          signedInAt: "",
        };
      })
      .addMatcher(isAnyOf(signInWithSso.pending, signInWithDemoRole.pending), (state) => {
        state.loading = true;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
