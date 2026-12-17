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
import { SsoLoginPage } from "@/features/authentication/pages/SsoLoginPage";
import { getDashboardRouteForRole } from "@/features/authentication/config/roleWorkspaces";
import type { UserRole } from "@/features/authentication/types/auth.types";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { RoleDashboardPage } from "@/features/dashboard/pages/RoleDashboardPage";
import { TeamLeadDashboardPage } from "@/features/dashboard/pages/TeamLeadDashboardPage";
import { InternalJobPostingPage } from "@/features/recruitment/ijp";
import { JobReferralsPage } from "@/features/recruitment/referrals";
import { TeamTrainingStatusPage, TrainingPage } from "@/features/recruitment/training";
import OnboardingPage from "@/features/recruitment/onboarding/pages/OnboardingPage";
import { AnnouncementsPage } from "@/features/announcements";
import { HolidaysPage } from "@/features/holidays";
import { PoliciesPage } from "@/features/policies";
import { FinancePayrollPage } from "@/features/payroll";
import { MyProfilePage } from "@/features/profile";
import { buildRoleProfile } from "@/features/profile/utils/roleProfile";
import { OffboardingRequestPage } from "@/features/offboarding/pages/OffboardingRequestPage";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { TeamDirectoryPage } from "@/features/teamDirectory";
import {
  HR_WORKSPACE_ROLES,
  hasHrWorkspace,
} from "@/features/authentication/utils/roleAccess";
import { useAppSelector } from "@/hooks/useAppSelector";

/** Each role's own landing page (employee -> /dashboard, team lead -> /team-lead/dashboard, ...). */
function useRoleDashboardRoute() {
  const role = useAppSelector((s) => s.auth.session.user.role);
  return getDashboardRouteForRole(role);
}

function RequireAuth({ children }: { children: JSX.Element }) {
  const isAuthenticated = useAppSelector((s) => s.auth.session.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return children;
}

/** Only the given role may open the page; anyone else is sent to their own dashboard. */
function RequireRole({
  role,
  roles,
  children,
}: {
  role?: UserRole;
  /** Allow any of these roles (use instead of `role`). */
  roles?: readonly UserRole[];
  children: JSX.Element;
}) {
  const userRole = useAppSelector((s) => s.auth.session.user.role);
  const allowed = roles ?? (role ? [role] : []);
  if (!allowed.includes(userRole)) {
    return <Navigate to={getDashboardRouteForRole(userRole)} replace />;
  }
  return children;
}

function useModuleBack() {
  const navigate = useNavigate();
  const dashboardRoute = useRoleDashboardRoute();

  return function handleBack() {
    const historyIndex = window.history.state?.idx;
    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
      return;
    }
    navigate(dashboardRoute, { replace: true });
  };
}

// Recruitment: both HR roles get extra tabs / views on top of the employee pages.
// The role is resolved here so the feature modules stay role-agnostic.

function InternalJobPostingRoute() {
  const onBack = useModuleBack();
  const role = useAppSelector((s) => s.auth.session.user.role);
  // Both HR roles review applications; only the HR Manager publishes / edits postings and decides.
  return (
    <InternalJobPostingPage
      onBack={onBack}
      canManage={role === "hr_executive" || role === "hr_manager"}
      canPublish={role === "hr_manager"}
    />
  );
}

function JobReferralsRoute() {
  const onBack = useModuleBack();
  const role = useAppSelector((s) => s.auth.session.user.role);
  // Both HR roles review referrals; only the HR Manager creates / edits jobs and decides.
  return (
    <JobReferralsPage
      onBack={onBack}
      canManage={role === "hr_executive" || role === "hr_manager"}
      canPublish={role === "hr_manager"}
    />
  );
}

function TrainingRoute() {
  const onBack = useModuleBack();
  const navigate = useNavigate();
  const hasTeamView = useAppSelector((s) => hasHrWorkspace(s.auth.session.user.role));
  return (
    <TrainingPage
      onBack={onBack}
      onViewTeam={
        hasTeamView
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

function OnboardingRoute({
  mode,
}: {
  mode: "onboarding" | "probation";
}) {
  const onBack = useModuleBack();
  return (
    <OnboardingPage
      key={mode}
      mode={mode}
      onBack={onBack}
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
  const roleDashboardRoute = useRoleDashboardRoute();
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
        {/* Step 1: choose a role. */}
        <Route
          path={ROUTES.LOGIN}
          element={
            isAuthenticated ? (
              <Navigate to={roleDashboardRoute} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        {/* Step 2: role-specific SSO screen, then on to that role's dashboard. */}
        <Route
          path={ROUTES.LOGIN_ROLE}
          element={
            isAuthenticated ? (
              <Navigate to={roleDashboardRoute} replace />
            ) : (
              <SsoLoginPage />
            )
          }
        />

        <Route
          path={ROUTES.ROOT}
          element={
            <Navigate
              to={isAuthenticated ? roleDashboardRoute : ROUTES.LOGIN}
              replace
            />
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
            path={ROUTES.DASHBOARD}
            element={
              <RequireRole role="employee">
                <DashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.TEAM_LEAD_DASHBOARD}
            element={
              <RequireRole role="team_lead">
                <TeamLeadDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.HR_EXECUTIVE_DASHBOARD}
            element={
              <RequireRole role="hr_executive">
                <DashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.HR_MANAGER_DASHBOARD}
            element={
              <RequireRole role="hr_manager">
                <DashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.SUPER_ADMIN_DASHBOARD}
            element={
              <RequireRole role="super_admin">
                <RoleDashboardPage roleId="super_admin" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.TEAM_DIRECTORY}
            element={
              <RequireRole roles={HR_WORKSPACE_ROLES}>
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
              <RequireRole roles={HR_WORKSPACE_ROLES}>
                <TeamTrainingRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.RECRUITMENT_ONBOARDING}
            element={
              <RequireRole role="hr_manager">
                <OnboardingRoute mode="onboarding" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.RECRUITMENT_PROBATION}
            element={
              <RequireRole role="hr_manager">
                <OnboardingRoute mode="probation" />
              </RequireRole>
            }
          />
          <Route path={ROUTES.ANNOUNCEMENTS} element={<AnnouncementsPage />} />
          <Route path={ROUTES.PAYROLL} element={<PayrollRoute />} />
          <Route path={ROUTES.POLICIES} element={<PoliciesRoute />} />
          <Route path={ROUTES.HOLIDAYS} element={<HolidaysRoute />} />
          <Route
            path={ROUTES.CONFIGURATIONS}
            element={
              <RequireRole role="hr_manager">
                <ComingSoonPage title="Configurations" />
              </RequireRole>
            }
          />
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
