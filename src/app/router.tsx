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
import { ConfigurationPage } from "@/features/configuration";
import { PoliciesPage } from "@/features/policies";
import { FinancePayrollPage } from "@/features/payroll";
import { ActivityMonitoringPage } from "@/features/activityMonitoring";
import { ManageFieldsPage } from "@/features/manageFields";
import { MyProfilePage } from "@/features/profile";
import { buildRoleProfile } from "@/features/profile/utils/roleProfile";
import { OffboardingPage } from "@/features/offboarding/pages/OffboardingPage";
import { TeamOffboardingRequestPage } from "@/features/offboarding/pages/TeamOffboardingRequestPage";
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

// Announcements: every role reads them; only the HR Manager creates, edits and deletes.
function AnnouncementsRoute() {
  const role = useAppSelector((s) => s.auth.session.user.role);
  return <AnnouncementsPage canManage={role === "hr_manager"} />;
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

/** HR Manager: Shift + Holiday configuration share one page; the route picks the tab. */
function ConfigurationRoute({ tab }: { tab: "shift" | "holiday" }) {
  const onBack = useModuleBack();
  const navigate = useNavigate();
  return (
    <ConfigurationPage
      initialTab={tab}
      onBack={onBack}
      onTabChange={(next: "shift" | "holiday") =>
        navigate(
          next === "holiday"
            ? ROUTES.CONFIGURATIONS_HOLIDAYS
            : ROUTES.CONFIGURATIONS_SHIFTS,
          { replace: true },
        )
      }
    />
  );
}

function PoliciesRoute() {
  const onBack = useModuleBack();
  const role = useAppSelector((s) => s.auth.session.user.role);
  // Everyone reads policies; only the HR Manager adds, edits and deletes them.
  return <PoliciesPage onBack={onBack} canManage={role === "hr_manager"} />;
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

function ActivityMonitoringRoute() {
  const onBack = useModuleBack();
  return <ActivityMonitoringPage onBack={onBack} />;
}

function ManageFieldsRoute() {
  const onBack = useModuleBack();
  return <ManageFieldsPage onBack={onBack} />;
}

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
          <Route path={ROUTES.ANNOUNCEMENTS} element={<AnnouncementsRoute />} />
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
          {/* HR Manager: General > Configurations > Announcements opens the announcements page with create / edit / delete. */}
          <Route
            path={ROUTES.CONFIGURATIONS_ANNOUNCEMENTS}
            element={
              <RequireRole role="hr_manager">
                <AnnouncementsPage canManage />
              </RequireRole>
            }
          />
          {/* HR Manager: other pages opened from the General > Configurations menu. */}
          <Route
            path={ROUTES.CONFIGURATIONS_SHIFTS}
            element={
              <RequireRole role="hr_manager">
                <ConfigurationRoute tab="shift" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_HOLIDAYS}
            element={
              <RequireRole role="hr_manager">
                <ConfigurationRoute tab="holiday" />
              </RequireRole>
            }
          />
          {/* General > Configurations > Finance & Payroll opens the same page as General > Finance & Payroll (My + Team Payroll tabs). */}
          <Route
            path={ROUTES.CONFIGURATIONS_FINANCE_PAYROLL}
            element={
              <RequireRole role="hr_manager">
                <PayrollRoute />
              </RequireRole>
            }
          />
          {/* General > Configurations > Policies opens the same policies page with add / edit / delete. */}
          <Route
            path={ROUTES.CONFIGURATIONS_POLICIES}
            element={
              <RequireRole role="hr_manager">
                <PoliciesRoute />
              </RequireRole>
            }
          />
          {/* HR Manager: General > Configurations > Activity Monitoring / Manage Fields. */}
          <Route
            path={ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING}
            element={
              <RequireRole role="hr_manager">
                <ActivityMonitoringRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_MANAGE_FIELDS}
            element={
              <RequireRole role="hr_manager">
                <ManageFieldsRoute />
              </RequireRole>
            }
          />
          {/* Off-boarding: everyone gets "My Offboarding"; the HR Manager also gets the Team Offboarding grid + review page. */}
          <Route path={ROUTES.OFFBOARDING} element={<OffboardingPage />} />
          <Route
            path={ROUTES.OFFBOARDING_TEAM_REQUEST}
            element={
              <RequireRole role="hr_manager">
                <TeamOffboardingRequestPage />
              </RequireRole>
            }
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
