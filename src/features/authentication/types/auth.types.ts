import type { DemoRoleId } from "@/features/authentication/roles";

export interface AuthUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  demoRole?: DemoRoleId;
}

export interface AuthSession {
  isAuthenticated: boolean;
  user: AuthUser;
  signedInAt: string;
}

export interface SignInPayload {
  provider: "sso";
  role?: DemoRoleId;
}
