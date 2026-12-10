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
import { AnnouncementsPage } from "@/features/announcements";
import { HolidaysPage } from "@/features/holidays";
import { PoliciesPage } from "@/features/policies";
import { FinancePayrollPage } from "@/features/payroll";
import { MyProfilePage } from "@/features/profile";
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

function HolidaysRoute() {
  const onBack = useModuleBack();
  return <HolidaysPage onBack={onBack} />;
}

function PoliciesRoute() {
  const onBack = useModuleBack();
  return <PoliciesPage onBack={onBack} />;
}

function PayrollRoute() {
  const onBack = useModuleBack();
  return <FinancePayrollPage onBack={onBack} />;
}

function ProfileRoute() {
  const onBack = useModuleBack();
  return <MyProfilePage onBack={onBack} />;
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
          <Route path={ROUTES.ANNOUNCEMENTS} element={<AnnouncementsPage />} />
          <Route path={ROUTES.PAYROLL} element={<PayrollRoute />} />
          <Route path={ROUTES.POLICIES} element={<PoliciesRoute />} />
          <Route path={ROUTES.HOLIDAYS} element={<HolidaysRoute />} />
          <Route
            path={ROUTES.OFFBOARDING}
            element={<ComingSoonPage title="My Offboarding" moduleNumber={7} />}
          />
          <Route path={ROUTES.PROFILE} element={<ProfileRoute />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
