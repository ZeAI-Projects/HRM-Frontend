import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";
import { AppLayout } from "@/components/layout/AppLayout";
import { ROUTES } from "@/constants/routes";
import { LoginPage } from "@/features/authentication/pages/LoginPage";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { OffboardingRequestPage } from "@/features/offboarding/pages/OffboardingRequestPage";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { useAppSelector } from "@/hooks/useAppSelector";

function RequireAuth({ children }: { children: JSX.Element }) {
  const isAuthenticated = useAppSelector((s) => s.auth.session.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return children;
}

type BackgroundRouteState = {
  backgroundLocation?: ReturnType<typeof useLocation>;
};

const DETAIL_ROUTES: Array<{
  path: string;
  listPath: string;
  kind: "leave" | "permission" | "wfh";
}> = [
  { path: ROUTES.LEAVES_DETAIL, listPath: ROUTES.LEAVES, kind: "leave" },
  {
    path: ROUTES.PERMISSIONS_DETAIL,
    listPath: ROUTES.PERMISSIONS,
    kind: "permission",
  },
  { path: ROUTES.WFH_DETAIL, listPath: ROUTES.WFH, kind: "wfh" },
];

function AppRoutes() {
  const isAuthenticated = useAppSelector((s) => s.auth.session.isAuthenticated);
  const location = useLocation();
  const backgroundLocation = (
    location.state as BackgroundRouteState | null
  )?.backgroundLocation;
  const detailRoute = DETAIL_ROUTES.find((route) =>
    new RegExp(`^${route.path.replace(":requestId", "[^/]+")}$`).test(
      location.pathname,
    ),
  );
  const listLocation =
    backgroundLocation ??
    (detailRoute
      ? { ...location, pathname: detailRoute.listPath }
      : location);

  return (
    <>
      <Routes location={listLocation}>
        <Route
          path={ROUTES.LOGIN}
          element={
            isAuthenticated ? (
              <Navigate to={ROUTES.DASHBOARD} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route
            path={ROUTES.ROOT}
            element={<Navigate to={ROUTES.DASHBOARD} replace />}
          />
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />

          {/* Future modules strictly gated behind ComingSoonPage until their sequential step */}
          <Route path={ROUTES.LEAVES} element={<RequestsPage kind="leave" />} />
          <Route
            path={ROUTES.LEAVES_REQUEST}
            element={<RequestFormPage kind="leave" />}
          />
          <Route
            path={ROUTES.PERMISSIONS}
            element={<RequestsPage kind="permission" />}
          />
          <Route
            path={ROUTES.PERMISSIONS_REQUEST}
            element={<RequestFormPage kind="permission" />}
          />
          <Route path={ROUTES.WFH} element={<RequestsPage kind="wfh" />} />
          <Route
            path={ROUTES.WFH_REQUEST}
            element={<RequestFormPage kind="wfh" />}
          />
          <Route
            path={ROUTES.PERFORMANCE_DASHBOARD}
            element={<PerformancePage view="dashboard" />}
          />
          <Route
            path={ROUTES.PERFORMANCE}
            element={<PerformancePage view="performance" />}
          />
          <Route
            path={ROUTES.APPRAISALS}
            element={<PerformancePage view="appraisals" />}
          />
          <Route
            path={ROUTES.RECRUITMENT_IJP}
            element={
              <ComingSoonPage title="Internal Job Posting" moduleNumber={4} />
            }
          />
          <Route
            path={ROUTES.RECRUITMENT_REFERRALS}
            element={
              <ComingSoonPage
                title="Job Posting & Referrals"
                moduleNumber={4}
              />
            }
          />
          <Route
            path={ROUTES.RECRUITMENT_TRAINING}
            element={<ComingSoonPage title="Training" moduleNumber={4} />}
          />
          <Route
            path={ROUTES.ANNOUNCEMENTS}
            element={<ComingSoonPage title="Announcements" moduleNumber={5} />}
          />
          <Route
            path={ROUTES.PAYROLL}
            element={
              <ComingSoonPage title="Finance & Payroll" moduleNumber={5} />
            }
          />
          <Route
            path={ROUTES.POLICIES}
            element={<ComingSoonPage title="Policies" moduleNumber={5} />}
          />
          <Route
            path={ROUTES.HOLIDAYS}
            element={<ComingSoonPage title="Holidays" moduleNumber={6} />}
          />
          <Route
            path={ROUTES.OFFBOARDING}
            element={<OffboardingRequestPage />}
          />
          <Route
            path={ROUTES.PROFILE}
            element={<ComingSoonPage title="My Profile" moduleNumber={8} />}
          />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
      </Routes>
      {detailRoute && (
        <RequireAuth>
          <Routes>
            <Route
              path={detailRoute.path}
              element={<RequestDetailsPage kind={detailRoute.kind} />}
            />
          </Routes>
        </RequireAuth>
      )}
    </>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
