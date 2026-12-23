import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";
import { AppLayout } from "@/components/layout/AppLayout";
import { ROUTES, trainingTeamPath } from "@/constants/routes";
import { LoginPage } from "@/features/authentication/pages/LoginPage";
import { DemoAccountSelectionPage } from "@/features/authentication/pages/DemoAccountSelectionPage";
import {
  getDashboardRouteForRole,
  hasConfigurationAccess,
  hasHrWorkspace,
  HR_WORKSPACE_ROLES,
  type DemoRoleId,
} from "@/features/authentication/roles";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { RoleDashboardPage } from "@/features/dashboard/pages/RoleDashboardPage";
import { ResourceProfilePage } from "@/features/teamLead/pages/ResourceProfilePage";
import { TeamDirectoryPage } from "@/features/teamLead/pages/TeamDirectoryPage";
import { TeamLeadDashboardPage } from "@/features/teamLead/pages/TeamLeadDashboardPage";
import { HrDashboardPage } from "@/features/hrExecutive/pages/HrDashboardPage";
import { HrTeamDirectoryPage } from "@/features/hrExecutive/pages/HrTeamDirectoryPage";
import { HrResourceProfilePage } from "@/features/hrExecutive/pages/HrResourceProfilePage";
import { HrPerformanceDashboardPage } from "@/features/hrExecutive/performance/HrPerformanceDashboardPage";
import { HrPerformanceFeedbackPage } from "@/features/hrExecutive/performance/HrPerformanceFeedbackPage";
import { HrAppraisalsPage } from "@/features/hrExecutive/performance/HrAppraisalsPage";
import HrTeamTrainingStatusPage from "@/features/hrExecutive/recruitment/training/HrTeamTrainingStatusPage";
import { OnboardingPage } from "@/features/hrManager/recruitment/onboarding";
import OnboardingProfilePage from "@/features/hrManager/recruitment/onboarding/pages/OnboardingProfilePage";
import { ConfigurationPage } from "@/features/hrManager/configuration";
import { ActivityMonitoringPage } from "@/features/hrManager/activityMonitoring";
import {
  ProfileRequestDetailPage,
  ProfileRequestsPage,
} from "@/features/hrManager/profileRequests";
import { ManageFieldsPage } from "@/features/hrManager/manageFields";
import { OffboardingPage } from "@/features/hrManager/offboarding/OffboardingPage";
import { TeamOffboardingRequestPage } from "@/features/hrManager/offboarding/TeamOffboardingRequestPage";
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
    return <Navigate to={ROUTES.ROOT} replace />;
  }
  return children;
}

function RequireRole({
  role,
  roles,
  children,
}: {
  role?: DemoRoleId;
  roles?: readonly DemoRoleId[];
  children: JSX.Element;
}) {
  const userRole = useAppSelector(
    (s) => s.auth.session.user.demoRole ?? "employee",
  );
  const allowed = roles ? roles.includes(userRole) : role ? userRole === role : true;
  if (!allowed) {
    return <Navigate to={getDashboardRouteForRole(userRole)} replace />;
  }
  return children;
}

function useModuleBack() {
  const navigate = useNavigate();
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);

  return function handleBack() {
    const historyIndex = window.history.state?.idx;
    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
      return;
    }
    navigate(getDashboardRouteForRole(demoRole), { replace: true });
  };
}

function InternalJobPostingRoute() {
  const onBack = useModuleBack();
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);
  return (
    <InternalJobPostingPage
      onBack={onBack}
      canManage={hasHrWorkspace(demoRole)}
      canPublish={hasConfigurationAccess(demoRole)}
    />
  );
}

function JobReferralsRoute() {
  const onBack = useModuleBack();
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);
  return (
    <JobReferralsPage
      onBack={onBack}
      canManage={hasHrWorkspace(demoRole)}
      canPublish={hasConfigurationAccess(demoRole)}
    />
  );
}

function TrainingRoute() {
  const onBack = useModuleBack();
  const navigate = useNavigate();
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);
  return (
    <TrainingPage
      onBack={onBack}
      canPublish={hasConfigurationAccess(demoRole)}
      onViewTeam={
        hasHrWorkspace(demoRole)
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
    <HrTeamTrainingStatusPage
      programId={programId}
      onBack={() => navigate(ROUTES.RECRUITMENT_TRAINING)}
    />
  );
}

function OnboardingRoute({ mode }: { mode: "onboarding" | "probation" }) {
  const onBack = useModuleBack();
  return <OnboardingPage key={mode} mode={mode} onBack={onBack} />;
}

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

function ProfileRequestsRoute() {
  const onBack = useModuleBack();
  const navigate = useNavigate();
  return (
    <ProfileRequestsPage
      onBack={onBack}
      onOpen={(requestId) =>
        navigate(
          ROUTES.CONFIGURATIONS_PROFILE_REQUEST_DETAIL.replace(":requestId", requestId),
        )
      }
    />
  );
}

function ProfileRequestDetailRoute() {
  const { requestId = "" } = useParams();
  const navigate = useNavigate();
  const toList = () => navigate(ROUTES.CONFIGURATIONS_PROFILE_REQUESTS);
  return (
    <ProfileRequestDetailPage
      requestId={requestId}
      onBack={toList}
      onDecided={toList}
    />
  );
}

function ActivityMonitoringRoute() {
  const onBack = useModuleBack();
  return <ActivityMonitoringPage onBack={onBack} />;
}

function ManageFieldsRoute() {
  const onBack = useModuleBack();
  return <ManageFieldsPage onBack={onBack} />;
}

function AnnouncementsRoute() {
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);
  return <AnnouncementsPage canManage={hasConfigurationAccess(demoRole)} />;
}

function HolidaysRoute() {
  const onBack = useModuleBack();
  return <HolidaysPage onBack={onBack} />;
}

function PoliciesRoute() {
  const onBack = useModuleBack();
  const demoRole = useAppSelector((s) => s.auth.session.user.demoRole);
  return (
    <PoliciesPage onBack={onBack} canManage={hasConfigurationAccess(demoRole)} />
  );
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
                <HrDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.HR_MANAGER_DASHBOARD}
            element={
              <RequireRole role="hr-manager">
                <HrDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.TEAM_DIRECTORY}
            element={
              <RequireRole roles={HR_WORKSPACE_ROLES}>
                <HrTeamDirectoryPage />
              </RequireRole>
            }
          />
          <Route
            path={`${ROUTES.TEAM_DIRECTORY}/:memberId`}
            element={
              <RequireRole roles={HR_WORKSPACE_ROLES}>
                <HrResourceProfilePage />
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

          <Route
            path={ROUTES.LEAVES}
            element={
              <RequestsPage
                key="leave"
                kind="leave"
                showTeamRequests={
                  demoRole === "team-lead" || hasHrWorkspace(demoRole)
                }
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
                showTeamRequests={
                  demoRole === "team-lead" || hasHrWorkspace(demoRole)
                }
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
                showTeamRequests={
                  demoRole === "team-lead" || hasHrWorkspace(demoRole)
                }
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
              ) : hasHrWorkspace(demoRole) ? (
                <HrPerformanceDashboardPage />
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
              ) : hasHrWorkspace(demoRole) ? (
                <HrPerformanceFeedbackPage />
              ) : (
                <PerformancePage key="perf-feedback" view="performance" />
              )
            }
          />
          <Route
            path={ROUTES.APPRAISALS}
            element={
              hasHrWorkspace(demoRole) ? (
                <HrAppraisalsPage />
              ) : (
                <PerformancePage
                  key="perf-appraisals"
                  view="appraisals"
                  hideSearch={demoRole === "team-lead"}
                />
              )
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
              <RequireRole role="hr-manager">
                <OnboardingRoute mode="onboarding" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.RECRUITMENT_ONBOARDING_PROFILE}
            element={
              <RequireRole role="hr-manager">
                <OnboardingProfilePage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.RECRUITMENT_PROBATION}
            element={
              <RequireRole role="hr-manager">
                <OnboardingRoute mode="probation" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.ANNOUNCEMENTS_DETAIL}
            element={<AnnouncementsRoute />}
          />
          <Route path={ROUTES.ANNOUNCEMENTS} element={<AnnouncementsRoute />} />
          <Route path={ROUTES.PAYROLL} element={<PayrollRoute />} />
          <Route path={ROUTES.POLICIES} element={<PoliciesRoute />} />
          <Route path={ROUTES.HOLIDAYS} element={<HolidaysRoute />} />
          <Route
            path={ROUTES.CONFIGURATIONS}
            element={
              <RequireRole role="hr-manager">
                <ComingSoonPage title="Configurations" moduleNumber={7} />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_ANNOUNCEMENTS}
            element={
              <RequireRole role="hr-manager">
                <AnnouncementsPage canManage />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_SHIFTS}
            element={
              <RequireRole role="hr-manager">
                <ConfigurationRoute tab="shift" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_HOLIDAYS}
            element={
              <RequireRole role="hr-manager">
                <ConfigurationRoute tab="holiday" />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_FINANCE_PAYROLL}
            element={
              <RequireRole role="hr-manager">
                <PayrollRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_POLICIES}
            element={
              <RequireRole role="hr-manager">
                <PoliciesRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_PROFILE_REQUESTS}
            element={
              <RequireRole role="hr-manager">
                <ProfileRequestsRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_PROFILE_REQUEST_DETAIL}
            element={
              <RequireRole role="hr-manager">
                <ProfileRequestDetailRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING}
            element={
              <RequireRole role="hr-manager">
                <ActivityMonitoringRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_MANAGE_FIELDS}
            element={
              <RequireRole role="hr-manager">
                <ManageFieldsRoute />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.CONFIGURATIONS_PROFILE_UPDATE}
            element={
              <RequireRole role="hr-manager">
                <ComingSoonPage title="Profile Update Requests" moduleNumber={7} />
              </RequireRole>
            }
          />
          <Route
            path={ROUTES.OFFBOARDING}
            element={
              hasConfigurationAccess(demoRole) ? (
                <OffboardingPage />
              ) : (
                <OffboardingRequestPage />
              )
            }
          />
          <Route
            path={ROUTES.OFFBOARDING_TEAM_REQUEST}
            element={
              <RequireRole role="hr-manager">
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
