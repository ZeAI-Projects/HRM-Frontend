import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";
import { AppLayout } from "@/components/layout/AppLayout";
import { ROUTES } from "@/constants/routes";
import { LoginPage } from "@/features/authentication/pages/LoginPage";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { InternalJobPostingPage } from "@/features/recruitment/ijp";
import { JobReferralsPage } from "@/features/recruitment/referrals";
import { TrainingPage } from "@/features/recruitment/training";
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

function useModuleBack() {
  const navigate = useNavigate();

  return function handleBack() {
    const historyIndex = window.history.state?.idx;
    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
      return;
    }
    navigate(ROUTES.DASHBOARD, { replace: true });
  };
}

function InternalJobPostingRoute() {
  const onBack = useModuleBack();
  return <InternalJobPostingPage onBack={onBack} />;
}

function JobReferralsRoute() {
  const onBack = useModuleBack();
  return <JobReferralsPage onBack={onBack} />;
}

function TrainingRoute() {
  const onBack = useModuleBack();
  return <TrainingPage onBack={onBack} />;
}

export function AppRouter() {
  const isAuthenticated = useAppSelector((s) => s.auth.session.isAuthenticated);

  return (
    <BrowserRouter>
      <Routes>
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

          {/* Modules not implemented yet remain behind ComingSoonPage. */}
          <Route path={ROUTES.LEAVES} element={<RequestsPage kind="leave" />} />
          <Route
            path={ROUTES.LEAVES_REQUEST}
            element={<RequestFormPage kind="leave" />}
          />
          <Route
            path={ROUTES.LEAVES_DETAIL}
            element={<RequestDetailsPage kind="leave" />}
          />
          <Route
            path={ROUTES.PERMISSIONS}
            element={<RequestsPage kind="permission" />}
          />
          <Route
            path={ROUTES.PERMISSIONS_REQUEST}
            element={<RequestFormPage kind="permission" />}
          />
          <Route
            path={ROUTES.PERMISSIONS_DETAIL}
            element={<RequestDetailsPage kind="permission" />}
          />
          <Route path={ROUTES.WFH} element={<RequestsPage kind="wfh" />} />
          <Route
            path={ROUTES.WFH_REQUEST}
            element={<RequestFormPage kind="wfh" />}
          />
          <Route
            path={ROUTES.WFH_DETAIL}
            element={<RequestDetailsPage kind="wfh" />}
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
            element={<InternalJobPostingRoute />}
          />
          <Route
            path={ROUTES.RECRUITMENT_REFERRALS}
            element={<JobReferralsRoute />}
          />
          <Route
            path={ROUTES.RECRUITMENT_TRAINING}
            element={<TrainingRoute />}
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
            element={<ComingSoonPage title="My Offboarding" moduleNumber={7} />}
          />
          <Route
            path={ROUTES.PROFILE}
            element={<ComingSoonPage title="My Profile" moduleNumber={8} />}
          />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
