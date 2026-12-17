import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { signOutSession } from "@/features/authentication/authSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";

/**
 * Single logout path for the whole app: clear the session, then land on the
 * login page ("/login"). `replace` keeps the old dashboard out of the history so
 * Back cannot return to it, and the navigation state is cleared so no previously
 * chosen role is carried over. RequireAuth in router.tsx redirects to the same
 * route, so the two never fight over where the user ends up.
 */
export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useCallback(async () => {
    await dispatch(signOutSession());
    navigate(ROUTES.LOGIN, { replace: true, state: null });
  }, [dispatch, navigate]);
}
