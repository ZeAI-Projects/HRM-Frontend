import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { ROUTES } from "@/constants/routes";
import { LoginPage } from "@/features/authentication/pages/LoginPage";
import { DemoAccountSelectionPage } from "@/features/authentication/pages/DemoAccountSelectionPage";
import {
  getDashboardRouteForRole,
  type DemoRoleId,
} from "@/features/authentication/roles";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { RoleDashboardPage } from "@/features/dashboard/pages/RoleDashboardPage";
import { ResourceProfilePage } from "@/features/teamLead/pages/ResourceProfilePage";
import { TeamDirectoryPage } from "@/features/teamLead/pages/TeamDirectoryPage";
import { TeamLeadDashboardPage } from "@/features/teamLead/pages/TeamLeadDashboardPage";
import { InternalJobPostingPage } from "@/features/recruitment/ijp";
import { JobReferralsPage } from "@/features/recruitment/referrals";
import { TrainingPage } from "@/features/recruitment/training";
import { AnnouncementsPage } from "@/features/announcements";
import { HolidaysPage } from "@/features/holidays";
import { PoliciesPage } from "@/features/policies";
import { FinancePayrollPage } from "@/features/payroll";
import { MyProfilePage } from "@/features/profile";
import { OffboardingRequestPage } from "@/features/offboarding/pages/OffboardingRequestPage";
import { RequestDetailsPage } from "@/features/requests/pages/RequestDetailsPage";
import { RequestFormPage } from "@/features/requests/pages/RequestFormPage";
import { RequestsPage } from "@/features/requests/pages/RequestsPage";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import { TeamLeadPerformanceDashboardPage } from "@/features/teamLead/pages/TeamLeadPerformanceDashboardPage";
import { TeamLeadPerformancePage } from "@/features/teamLead/pages/TeamLeadPerformancePage";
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
  role: DemoRoleId;
  children: JSX.Element;
}) {
  const userRole = useAppSelector(
    (s) => s.auth.session.user.demoRole ?? "employee",
  );
  if (userRole !== role) {
    return <Navigate to={getDashboardRouteForRole(userRole)} replace />;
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
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);
  const roleDashboardRoute = getDashboardRouteForRole(demoRole);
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
          path={ROUTES.ROOT}
          element={
            isAuthenticated ? (
              <Navigate to={roleDashboardRoute} replace />
            ) : (
              <DemoAccountSelectionPage />
            )
          }
        />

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

        <Route
          path={ROUTES.LOGIN_ROLE}
          element={
            isAuthenticated ? (
              <Navigate to={roleDashboardRoute} replace />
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
              <RequireRole role="team-lead">
                <TeamLeadDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.TEAM_LEAD_DIRECTORY}
            element={
              <RequireRole role="team-lead">
                <TeamDirectoryPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.TEAM_LEAD_RESOURCE_PROFILE}
            element={
              <RequireRole role="team-lead">
                <ResourceProfilePage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.HR_EXECUTIVE_DASHBOARD}
            element={
              <RequireRole role="hr-executive">
                <RoleDashboardPage roleId="hr-executive" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.HR_MANAGER_DASHBOARD}
            element={
              <RequireRole role="hr-manager">
                <RoleDashboardPage roleId="hr-manager" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.SUPER_ADMIN_DASHBOARD}
            element={
              <RequireRole role="super-admin">
                <RoleDashboardPage roleId="super-admin" />
              </RequireRole>
            }
          />

          {/* Modules not implemented yet remain behind ComingSoonPage. */}
          <Route
            path={ROUTES.LEAVES}
            element={
              <RequestsPage
                key="leave"
                kind="leave"
                showTeamRequests={demoRole === "team-lead"}
              />
            }
          />
          <Route
            path={ROUTES.LEAVES_REQUEST}
            element={<RequestFormPage key="leave-form" kind="leave" />}
          />
          <Route
            path={ROUTES.PERMISSIONS}
            element={
              <RequestsPage
                key="permission"
                kind="permission"
                showTeamRequests={demoRole === "team-lead"}
              />
            }
          />
          <Route
            path={ROUTES.PERMISSIONS_REQUEST}
            element={<RequestFormPage key="permission-form" kind="permission" />}
          />
          <Route
            path={ROUTES.WFH}
            element={
              <RequestsPage
                key="wfh"
                kind="wfh"
                showTeamRequests={demoRole === "team-lead"}
              />
            }
          />
          <Route
            path={ROUTES.WFH_REQUEST}
            element={<RequestFormPage key="wfh-form" kind="wfh" />}
          />
          <Route
            path={ROUTES.PERFORMANCE_DASHBOARD}
            element={
              demoRole === "team-lead" ? (
                <TeamLeadPerformanceDashboardPage />
              ) : (
                <PerformancePage key="perf-dashboard" view="dashboard" />
              )
            }
          />
          <Route
            path={ROUTES.PERFORMANCE}
            element={
              demoRole === "team-lead" ? (
                <TeamLeadPerformancePage />
              ) : (
                <PerformancePage key="perf-feedback" view="performance" />
              )
            }
          />
          <Route
            path={ROUTES.APPRAISALS}
            element={
              <PerformancePage
                key="perf-appraisals"
                view="appraisals"
                hideSearch={demoRole === "team-lead"}
              />
            }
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
            path={ROUTES.ANNOUNCEMENTS_DETAIL}
            element={<AnnouncementsPage />}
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
              element={
                <RequestDetailsPage
                  kind={detailRoute.kind}
                  isTeamLead={demoRole === "team-lead"}
                />
              }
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
