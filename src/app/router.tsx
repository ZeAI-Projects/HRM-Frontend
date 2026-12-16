import { useMemo } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { ROUTES, trainingTeamPath } from "@/constants/routes";
import { LoginPage } from "@/features/authentication/pages/LoginPage";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { InternalJobPostingPage } from "@/features/recruitment/ijp";
import { JobReferralsPage } from "@/features/recruitment/referrals";
import { TeamTrainingStatusPage, TrainingPage } from "@/features/recruitment/training";
import { AnnouncementsPage } from "@/features/announcements";
import { HolidaysPage } from "@/features/holidays";
import { PoliciesPage } from "@/features/policies";
import { FinancePayrollPage } from "@/features/payroll";
import { MyProfilePage } from "@/features/profile";
import { buildRoleProfile } from "@/features/profile/utils/roleProfile";
import { OffboardingRequestPage } from "@/features/offboarding/pages/OffboardingRequestPage";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { TeamDirectoryPage } from "@/features/teamDirectory";
import { useAppSelector } from "@/hooks/useAppSelector";

function RequireAuth({ children }: { children: JSX.Element }) {
  const isAuthenticated = useAppSelector((s) => s.auth.session.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return children;
}

function RequireRole({
  role,
  children,
}: {
  role: string;
  children: JSX.Element;
}) {
  const userRole = useAppSelector((s) => s.auth.session.user.role);
  if (userRole !== role) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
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

// Recruitment: HR Executives get extra tabs / views on top of the employee pages.
// The role is resolved here so the feature modules stay role-agnostic.
function useIsHrExecutive() {
  return useAppSelector((s) => s.auth.session.user.role) === "hr_executive";
}

function InternalJobPostingRoute() {
  const onBack = useModuleBack();
  return (
    <InternalJobPostingPage onBack={onBack} canManage={useIsHrExecutive()} />
  );
}

function JobReferralsRoute() {
  const onBack = useModuleBack();
  return <JobReferralsPage onBack={onBack} canManage={useIsHrExecutive()} />;
}

function TrainingRoute() {
  const onBack = useModuleBack();
  const navigate = useNavigate();
  const isHrExecutive = useIsHrExecutive();
  return (
    <TrainingPage
      onBack={onBack}
      onViewTeam={
        isHrExecutive
          ? (program: { id: string }) => navigate(trainingTeamPath(program.id))
          : undefined
      }
    />
  );
}

function TeamTrainingRoute() {
  const navigate = useNavigate();
  const { programId = "" } = useParams();
  return (
    <TeamTrainingStatusPage
      programId={programId}
      onBack={() => navigate(ROUTES.RECRUITMENT_TRAINING)}
    />
  );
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
  const user = useAppSelector((state) => state.auth.session.user);
  const profileData = useMemo(() => buildRoleProfile(user), [user]);
  return <MyProfilePage onBack={onBack} profileData={profileData} />;
}

const DETAIL_ROUTES: Array<{
  path: string;
  listPath: string;
  requestPath: string;
  kind: "leave" | "permission" | "wfh";
}> = [
  {
    path: ROUTES.LEAVES_DETAIL,
    listPath: ROUTES.LEAVES,
    requestPath: ROUTES.LEAVES_REQUEST,
    kind: "leave",
  },
  {
    path: ROUTES.PERMISSIONS_DETAIL,
    listPath: ROUTES.PERMISSIONS,
    requestPath: ROUTES.PERMISSIONS_REQUEST,
    kind: "permission",
  },
  {
    path: ROUTES.WFH_DETAIL,
    listPath: ROUTES.WFH,
    requestPath: ROUTES.WFH_REQUEST,
    kind: "wfh",
  },
];

function AppRoutes() {
  const isAuthenticated = useAppSelector((s) => s.auth.session.isAuthenticated);
  const location = useLocation();
  const detailRoute = DETAIL_ROUTES.find(
    (route) =>
      location.pathname !== route.requestPath &&
      new RegExp(`^${route.path.replace(":requestId", "[^/]+")}$`).test(
        location.pathname,
      ),
  );
  const listLocation = detailRoute
    ? { ...location, pathname: detailRoute.listPath }
    : location;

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
          <Route
            path={ROUTES.TEAM_DIRECTORY}
            element={
              <RequireRole role="hr_executive">
                <TeamDirectoryPage />
              </RequireRole>
            }
          />

          {/* Modules not implemented yet remain behind ComingSoonPage. */}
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
            path={ROUTES.RECRUITMENT_TRAINING_TEAM}
            element={
              <RequireRole role="hr_executive">
                <TeamTrainingRoute />
              </RequireRole>
            }
          />
          <Route path={ROUTES.ANNOUNCEMENTS} element={<AnnouncementsPage />} />
          <Route path={ROUTES.PAYROLL} element={<PayrollRoute />} />
          <Route path={ROUTES.POLICIES} element={<PoliciesRoute />} />
          <Route path={ROUTES.HOLIDAYS} element={<HolidaysRoute />} />
          <Route
            path={ROUTES.OFFBOARDING}
            element={<OffboardingRequestPage />}
          />
          <Route path={ROUTES.PROFILE} element={<ProfileRoute />} />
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
