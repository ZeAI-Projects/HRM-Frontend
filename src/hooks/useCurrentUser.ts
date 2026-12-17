import { useContext, useMemo, useSyncExternalStore } from "react";
import { ReactReduxContext } from "react-redux";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import type { RootState } from "@/app/store";
import type { DemoRoleId } from "@/features/authentication/roles";
import type { AuthUser } from "@/features/authentication/types/auth.types";

export interface CurrentPortalUser extends AuthUser {
  demoRole: DemoRoleId;
}

const FALLBACK_USER: CurrentPortalUser = {
  id: DEFAULT_EMPLOYEE.id,
  name: DEFAULT_EMPLOYEE.name,
  initials: DEFAULT_EMPLOYEE.initials,
  email: DEFAULT_EMPLOYEE.email,
  role: DEFAULT_EMPLOYEE.role,
  demoRole: "employee",
};

export function useCurrentUser(): CurrentPortalUser {
  const reduxCtx = useContext(ReactReduxContext);
  const storeUser = useSyncExternalStore(
    reduxCtx?.store ? reduxCtx.store.subscribe : () => () => {},
    () =>
      (reduxCtx?.store.getState() as RootState | undefined)?.auth?.session
        ?.user,
    () => undefined,
  );

  const id = storeUser?.id;
  const name = storeUser?.name;
  const initials = storeUser?.initials;
  const email = storeUser?.email;
  const role = storeUser?.role;
  const demoRole: DemoRoleId = storeUser?.demoRole ?? "employee";

  return useMemo(() => {
    if (!id || !name || !initials || !email || !role) {
      return FALLBACK_USER;
    }
    return { id, name, initials, email, role, demoRole };
  }, [demoRole, email, id, initials, name, role]);
}
