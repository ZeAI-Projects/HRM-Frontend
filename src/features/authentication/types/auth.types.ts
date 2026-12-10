export interface AuthUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
}

export interface AuthSession {
  isAuthenticated: boolean;
  user: AuthUser;
  signedInAt: string;
}

export interface SignInPayload {
  provider: "sso";
}
