import { useEffect, useRef, useState } from "react";
import { useModalScrollAssist } from "@/hooks/useModalScrollAssist";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BellIcon,
  ChevronDownIcon,
  LogOutIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
} from "@/assets/icons";
import logoHeader from "@/assets/images/zeka-logo-header.png";
import { dismissBanner, toggleTheme } from "@/app/uiSlice";
import { StatusBanner } from "@/components/common/StatusBanner";
import { COPYRIGHT_TEXT } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { signOutSession } from "@/features/authentication/authSlice";
import {
  getDashboardRouteForRole,
  hasConfigurationAccess,
  hasHrWorkspace,
} from "@/features/authentication/roles";
import {
  fetchNotifications,
  markAllNotifsRead,
  markNotifRead,
} from "@/features/dashboard/dashboardSlice";
import { getTeamLeadOwnRequestHrApproval } from "@/features/requests/approvalUtils";
import { requestService } from "@/features/requests/services/requestService";
import { markAllTlNotifsRead, markTlNotifRead } from "@/features/teamLead/teamLeadSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "./AppLayout.css";
import "@/styles/employee-ui.css";

interface NavMenuItem {
  label: string;
  route: string;
  children?: { label: string; route: string; matches?: string[] }[];
}

interface NavMenuGroup {
  id: string;
  label: string;
  items: NavMenuItem[];
}

const CONFIGURATION_ITEMS = [
  { label: "Announcements", route: ROUTES.CONFIGURATIONS_ANNOUNCEMENTS },
  { label: "Finance & Payroll", route: ROUTES.CONFIGURATIONS_FINANCE_PAYROLL },
  { label: "Policies", route: ROUTES.CONFIGURATIONS_POLICIES },
  {
    label: "Holidays",
    route: ROUTES.CONFIGURATIONS_HOLIDAYS,
    matches: [ROUTES.CONFIGURATIONS_SHIFTS],
  },
  { label: "Profile Requests", route: ROUTES.CONFIGURATIONS_PROFILE_REQUESTS },
  { label: "Activity Monitoring", route: ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING },
  { label: "Manage Fields", route: ROUTES.CONFIGURATIONS_MANAGE_FIELDS },
];

const NAV_GROUPS: NavMenuGroup[] = [
  {
    id: "leave",
    label: "Leave & Permission",
    items: [
      { label: "Leaves", route: ROUTES.LEAVES },
      { label: "Permissions", route: ROUTES.PERMISSIONS },
      { label: "WFH", route: ROUTES.WFH },
    ],
  },
  {
    id: "performance",
    label: "Performance",
    items: [
      { label: "Performance Dashboard", route: ROUTES.PERFORMANCE_DASHBOARD },
      { label: "Performances", route: ROUTES.PERFORMANCE },
      { label: "Appraisals", route: ROUTES.APPRAISALS },
    ],
  },
  {
    id: "recruitment",
    label: "Recruitment",
    items: [
      { label: "IJP", route: ROUTES.RECRUITMENT_IJP },
      { label: "Job Referrals", route: ROUTES.RECRUITMENT_REFERRALS },
      { label: "Training", route: ROUTES.RECRUITMENT_TRAINING },
    ],
  },
  {
    id: "general",
    label: "General",
    items: [
      { label: "Announcements", route: ROUTES.ANNOUNCEMENTS },
      { label: "Finance & Payroll", route: ROUTES.PAYROLL },
      { label: "Policies", route: ROUTES.POLICIES },
      { label: "Holidays", route: ROUTES.HOLIDAYS },
      { label: "Off-boarding", route: ROUTES.OFFBOARDING },
    ],
  },
];

export function AppLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const theme = useAppSelector((s) => s.ui.theme);
  const banner = useAppSelector((s) => s.ui.banner);
  const user = useAppSelector((s) => s.auth.session.user);
  const employeeNotifications = useAppSelector(
    (s) => s.dashboard.notifications,
  );
  const tlNotifications = useAppSelector((s) => s.teamLead.notifications);
  const isTeamLead = user.demoRole === "team-lead";
  const isEmployee = (user.demoRole ?? "employee") === "employee";
  const isHrRole = hasHrWorkspace(user.demoRole);
  const canConfigure = hasConfigurationAccess(user.demoRole);
  const notifications = isTeamLead ? tlNotifications : employeeNotifications;

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationError, setNotificationError] = useState<string | null>(
    null,
  );
  const headerRef = useRef<HTMLElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (isEmployee || isHrRole) {
      void dispatch(fetchNotifications());
    }
  }, [dispatch, isEmployee, isHrRole]);

  useModalScrollAssist(isEmployee || isTeamLead || isHrRole);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setOpenSub(null);
        setNotifOpen(false);
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const homeDashboardRoute = getDashboardRouteForRole(user.demoRole);
  const isTeamDirectoryActive =
    (isTeamLead && location.pathname.startsWith(ROUTES.TEAM_LEAD_DIRECTORY)) ||
    (isHrRole && location.pathname.startsWith(ROUTES.TEAM_DIRECTORY));
  const isDashboardActive =
    location.pathname === homeDashboardRoute ||
    location.pathname === ROUTES.DASHBOARD ||
    location.pathname === ROUTES.ROOT;

  const navGroups = NAV_GROUPS.map((group) => {
    if (!canConfigure) return group;

    if (group.id === "recruitment") {
      return {
        ...group,
        items: [
          ...group.items,
          { label: "Onboarding", route: ROUTES.RECRUITMENT_ONBOARDING },
          { label: "Probation", route: ROUTES.RECRUITMENT_PROBATION },
        ],
      };
    }

    if (group.id === "general") {
      return {
        ...group,
        items: [
          ...group.items.slice(0, 4),
          {
            label: "Configurations",
            route: ROUTES.CONFIGURATIONS,
            children: CONFIGURATION_ITEMS,
          },
          ...group.items.slice(4),
        ],
      };
    }

    return group;
  });

  const isGroupActive = (group: NavMenuGroup) =>
    group.items.some(
      (item) =>
        location.pathname.startsWith(item.route) ||
        item.children?.some((child) => location.pathname.startsWith(child.route)),
    );

  function handleNavigate(route: string, isTeamRequest = false) {
    setOpenMenu(null);
    setOpenSub(null);
    setNotifOpen(false);
    setUserMenuOpen(false);
    navigate(
      route,
      isTeamRequest
        ? {
            state: {
              backgroundLocation: location,
              requestView: "team",
              teamRequest: true,
            },
          }
        : undefined,
    );
  }

  async function handleNotificationNavigate(
    notification: (typeof notifications)[number],
  ) {
    const target = /^\/(leaves|permissions|wfh)(?:\/([^/?#]+))?$/.exec(
      notification.route.split(/[?#]/, 1)[0],
    );
    const isApprovedRequest =
      /\b(?:approved|accepted)\b/i.test(
        `${notification.title} ${notification.description}`,
      );

    setNotificationError(null);
    if (
      (!isEmployee && !(isTeamLead && !notification.isTeamRequest)) ||
      !target ||
      !isApprovedRequest
    ) {
      handleNavigate(notification.route, notification.isTeamRequest === true);
      return;
    }

    const kind =
      target[1] === "leaves"
        ? "leave"
        : target[1] === "permissions"
          ? "permission"
          : "wfh";
    try {
      const requests = await requestService.getRequests();
      const requestId = target[2] ? decodeURIComponent(target[2]) : undefined;
      const isFullyApproved = (item: (typeof requests)[number]) => {
        if (item.kind !== kind) return false;
        if (isTeamLead && !notification.isTeamRequest) {
          return (
            getTeamLeadOwnRequestHrApproval(item) === "Approved" ||
            item.status === "Approved"
          );
        }
        return (
          item.status === "Approved" &&
          item.teamLeadApproval === "Approved" &&
          (kind === "permission" || item.hrApproval === "Approved")
        );
      };
      const titleMatches = requests.filter(
        (item) =>
          isFullyApproved(item) &&
          notification.description.includes(item.title),
      );
      const request =
        requests.find(
          (item) =>
            isFullyApproved(item) &&
            requestId &&
            item.id === requestId,
        ) ??
        (titleMatches.length === 1 ? titleMatches[0] : undefined) ??
        requests.find(isFullyApproved);

      if (!request) {
        setNotificationError(
          `Could not find a ${kind} request for this notification.`,
        );
        return;
      }

      const route =
        kind === "leave"
          ? ROUTES.LEAVES
          : kind === "permission"
            ? ROUTES.PERMISSIONS
            : ROUTES.WFH;
      handleNavigate(`${route}/${encodeURIComponent(request.id)}`);
    } catch (loadError) {
      setNotificationError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load the request for this notification.",
      );
    }
  }

  async function handleLogout() {
    setUserMenuOpen(false);
    await dispatch(signOutSession());
    navigate(ROUTES.LOGIN);
  }

  return (
    <div
      className={`app-shell ${
        isEmployee
          ? "app-shell--employee"
          : isTeamLead
            ? "app-shell--team-lead"
            : isHrRole
              ? "app-shell--hr"
              : ""
      }`}
    >
      <header className="app-header" ref={headerRef}>
        <div className="app-header__inner">
          <button
            type="button"
            className="app-header__brand"
            onClick={() => handleNavigate(homeDashboardRoute)}
            aria-label="ZeKA HR Management — Go to Dashboard"
          >
            <img src={logoHeader} alt="ZeKA HR Management" />
          </button>

          <nav className="app-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`app-nav__trigger ${isDashboardActive ? "is-active" : ""}`}
              aria-current={isDashboardActive ? "page" : undefined}
              onClick={() => handleNavigate(homeDashboardRoute)}
            >
              Dashboard
            </button>

            {(isTeamLead || isHrRole) && (
              <button
                type="button"
                className={`app-nav__trigger ${isTeamDirectoryActive ? "is-active" : ""}`}
                aria-current={isTeamDirectoryActive ? "page" : undefined}
                onClick={() =>
                  handleNavigate(
                    isTeamLead ? ROUTES.TEAM_LEAD_DIRECTORY : ROUTES.TEAM_DIRECTORY,
                  )
                }
              >
                Team Directory
              </button>
            )}

            {navGroups.map((group) => {
              const isOpen = openMenu === group.id;
              const active = isGroupActive(group);
              return (
                <div key={group.id} className="app-nav__item">
                  <button
                    type="button"
                    className={`app-nav__trigger ${active ? "is-active" : ""}`}
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      setNotifOpen(false);
                      setUserMenuOpen(false);
                      setOpenSub(null);
                      setOpenMenu(isOpen ? null : group.id);
                    }}
                  >
                    <span>{group.label}</span>
                    <ChevronDownIcon className="app-nav__chevron" />
                  </button>

                  {isOpen && (
                    <div className="app-nav__dropdown" role="menu" aria-label={group.label}>
                      {group.items.map((item) =>
                        item.children ? (
                          <div
                            key={item.route}
                            className="app-nav__sub"
                            onMouseEnter={() => setOpenSub(item.route)}
                            onMouseLeave={() => setOpenSub(null)}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              aria-haspopup="menu"
                              aria-expanded={openSub === item.route}
                              className={`app-nav__dropdown-btn ${
                                openSub === item.route ||
                                location.pathname.startsWith(item.route)
                                  ? "is-active"
                                  : ""
                              }`}
                              onClick={() => setOpenSub(item.route)}
                              onKeyDown={(e) => {
                                if (e.key === "Escape") setOpenSub(null);
                              }}
                            >
                              <span>{item.label}</span>
                            </button>

                            {openSub === item.route && (
                              <div className="app-nav__flyout">
                                <div
                                  className="app-nav__flyout-panel"
                                  role="menu"
                                  aria-label={item.label}
                                >
                                  {item.children.map((child) => (
                                    <button
                                      key={child.route}
                                      type="button"
                                      role="menuitem"
                                      className={`app-nav__dropdown-btn ${
                                        location.pathname === child.route ||
                                        location.pathname.startsWith(`${child.route}/`) ||
                                        child.matches?.includes(location.pathname)
                                          ? "is-active"
                                          : ""
                                      }`}
                                      onClick={() => handleNavigate(child.route)}
                                    >
                                      <span>{child.label}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <button
                            key={item.route}
                            type="button"
                            role="menuitem"
                            className={`app-nav__dropdown-btn ${
                              location.pathname === item.route ? "is-active" : ""
                            }`}
                            onClick={() => handleNavigate(item.route)}
                          >
                            <span>{item.label}</span>
                          </button>
                        ),
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="app-header__actions">
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => dispatch(toggleTheme())}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              aria-pressed={theme === "dark"}
            >
              {theme === "light" ? <MoonIcon /> : <SunIcon />}
            </button>

            <button
              type="button"
              className={`header-icon-btn ${notifOpen ? "is-open" : ""}`}
              onClick={() => {
                setOpenMenu(null);
                setUserMenuOpen(false);
                setNotifOpen((prev) => !prev);
              }}
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <BellIcon />
              {unreadCount > 0 && <span className="header-notif-dot" aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="header-avatar-btn"
              onClick={() => {
                setOpenMenu(null);
                setNotifOpen(false);
                setUserMenuOpen((prev) => !prev);
              }}
              aria-label={`Account menu for ${user.name}`}
              aria-expanded={userMenuOpen}
            >
              {user.initials}
            </button>

            {notifOpen && (
              <div className="header-popover notif-popover" role="region" aria-label="Notifications">
                <div className="notif-popover__head">
                  <h4>Notifications ({unreadCount})</h4>
                  <button
                    type="button"
                    className="notif-popover__mark"
                    onClick={() =>
                      dispatch(isTeamLead ? markAllTlNotifsRead() : markAllNotifsRead())
                    }
                  >
                    Mark all read
                  </button>
                </div>
                <div className="notif-popover__list">
                  {notificationError && (
                    <div className="notif-popover__error" role="alert">
                      {notificationError}
                    </div>
                  )}
                  {notifications.length === 0 ? (
                    <div className="empty-state">No notifications right now.</div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        className={`notif-popover__item ${n.read ? "" : "is-unread"}`}
                        onClick={() => {
                          dispatch(isTeamLead ? markTlNotifRead(n.id) : markNotifRead(n.id));
                          void handleNotificationNavigate(n);
                        }}
                      >
                        <span className="notif-popover__dot" aria-hidden="true" />
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-heading)" }}>
                            {n.title}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: 2 }}>
                            {n.description}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--color-text-light)", marginTop: 4 }}>
                            {n.time}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {userMenuOpen && (
              <div className="header-popover user-popover" role="menu" aria-label="User menu">
                <div className="user-popover__head">
                  <div className="user-popover__avatar">{user.initials}</div>
                  <div>
                    <div className="user-popover__name">{user.name}</div>
                    <div className="user-popover__email">{user.email}</div>
                    <div className="user-popover__role">{user.role}</div>
                  </div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="user-popover__profile-btn"
                  onClick={() => handleNavigate(ROUTES.PROFILE)}
                >
                  <UserIcon />
                  <span>My Profile</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="user-popover__logout-btn"
                  onClick={handleLogout}
                >
                  <LogOutIcon />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        {banner && (
          <StatusBanner
            tone={banner.tone}
            message={banner.message}
            onDismiss={() => dispatch(dismissBanner())}
          />
        )}
        <Outlet />
      </main>

      <footer className="app-footer">
        <div className="app-footer__inner">{COPYRIGHT_TEXT}</div>
      </footer>
    </div>
  );
}
 