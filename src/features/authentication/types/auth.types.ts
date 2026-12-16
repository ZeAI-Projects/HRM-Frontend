/** Every role the workspace supports. The dashboard is shared; role decides extra pages/components. */
export type UserRole =
  | "employee"
  | "team_lead"
  | "hr_executive"
  | "hr_manager"
  | "super_admin";

export interface AuthUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  isAuthenticated: boolean;
  user: AuthUser;
  signedInAt: string;
}

export type SignInPayload =
  | { provider: "sso"; role?: UserRole }
  | { provider: "demo"; role: UserRole };
