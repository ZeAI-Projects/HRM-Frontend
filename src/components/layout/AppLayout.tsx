import { useEffect, useRef, useState } from "react";

import { useModalScrollAssist } from "@/hooks/useModalScrollAssist";
import { hasHrWorkspace } from "@/features/authentication/utils/roleAccess";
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
import { getDashboardRouteForRole } from "@/features/authentication/config/roleWorkspaces";
import { ROUTES } from "@/constants/routes";
import { signOutSession } from "@/features/authentication/authSlice";
import {
  markAllNotifsRead,
  markNotifRead,
} from "@/features/dashboard/dashboardSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "./AppLayout.css";
import "@/styles/row-popup.css";
import "@/styles/grid-consistency.css";

interface NavMenuItem {
  label: string;
  route: string;
  /** Opens a side menu (to the left) instead of navigating. */
  children?: { label: string; route: string; matches?: string[] }[];
}

interface NavMenuGroup {
  id: string;
  label: string;
  items: NavMenuItem[];
}

/** HR Manager: General > Configurations side menu. */
const CONFIGURATION_ITEMS = [
  { label: "Announcements", route: ROUTES.CONFIGURATIONS_ANNOUNCEMENTS },
  { label: "Finance & Payroll", route: ROUTES.CONFIGURATIONS_FINANCE_PAYROLL },
  { label: "Policies", route: ROUTES.CONFIGURATIONS_POLICIES },
  // Shift configuration is reached from the Shift tab on this page, so it has no menu entry.
  {
    label: "Holidays",
    route: ROUTES.CONFIGURATIONS_HOLIDAYS,
    matches: [ROUTES.CONFIGURATIONS_SHIFTS],
  },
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
  const notifications = useAppSelector(
    (s) => s.dashboard.snapshot?.notifications ?? [],
  );

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  // Route of the dropdown item whose side menu is open (Configurations).
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useModalScrollAssist();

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

  const dashboardRoute = getDashboardRouteForRole(user.role);
  const isDashboardActive =
    location.pathname === dashboardRoute || location.pathname === ROUTES.ROOT;
  const navGroups = NAV_GROUPS.map((group) => {
    if (user.role !== "hr_manager") {
      return group;
    }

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
    group.items.some((item) => location.pathname.startsWith(item.route));

  function handleNavigate(route: string) {
    setOpenMenu(null);
    setOpenSub(null);
    setNotifOpen(false);
    setUserMenuOpen(false);
    navigate(route);
  }

  async function handleLogout() {
    setUserMenuOpen(false);
    await dispatch(signOutSession());
    navigate(ROUTES.LOGIN);
  }

  return (
    <div className="app-shell">
      <header className="app-header" ref={headerRef}>
        <div className="app-header__inner">
          <button
            type="button"
            className="app-header__brand"
            onClick={() => handleNavigate(dashboardRoute)}
            aria-label="ZeKA HR Management — Go to Dashboard"
          >
            <img src={logoHeader} alt="ZeKA HR Management" />
          </button>

          <nav className="app-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`app-nav__trigger ${isDashboardActive ? "is-active" : ""}`}
              aria-current={isDashboardActive ? "page" : undefined}
              onClick={() => handleNavigate(dashboardRoute)}
            >
              Dashboard
            </button>

            {hasHrWorkspace(user.role) && (
              <button
                type="button"
                className={`app-nav__trigger ${location.pathname === ROUTES.TEAM_DIRECTORY ? "is-active" : ""}`}
                aria-current={
                  location.pathname === ROUTES.TEAM_DIRECTORY
                    ? "page"
                    : undefined
                }
                onClick={() => handleNavigate(ROUTES.TEAM_DIRECTORY)}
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
                    <div
                      className="app-nav__dropdown"
                      role="menu"
                      aria-label={group.label}
                    >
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
              aria-label={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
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
              {unreadCount > 0 && (
                <span className="header-notif-dot" aria-hidden="true" />
              )}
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
              <div
                className="header-popover notif-popover"
                role="region"
                aria-label="Notifications"
              >
                <div className="notif-popover__head">
                  <h4>Notifications ({unreadCount})</h4>
                  <button
                    type="button"
                    className="notif-popover__mark"
                    onClick={() => dispatch(markAllNotifsRead())}
                  >
                    Mark all read
                  </button>
                </div>
                <div className="notif-popover__list">
                  {notifications.length === 0 ? (
                    <div className="empty-state">
                      No notifications right now.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        className={`notif-popover__item ${n.read ? "" : "is-unread"}`}
                        onClick={() => {
                          dispatch(markNotifRead(n.id));
                          handleNavigate(n.route);
                        }}
                      >
                        <span
                          className="notif-popover__dot"
                          aria-hidden="true"
                        />
                        <div>
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: 600,
                              color: "var(--color-heading)",
                            }}
                          >
                            {n.title}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "var(--color-text-muted)",
                              marginTop: 2,
                            }}
                          >
                            {n.description}
                          </div>
                          <div
                            style={{
                              fontSize: "11px",
                              color: "var(--color-text-light)",
                              marginTop: 4,
                            }}
                          >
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
              <div
                className="header-popover user-popover"
                role="menu"
                aria-label="User menu"
              >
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
