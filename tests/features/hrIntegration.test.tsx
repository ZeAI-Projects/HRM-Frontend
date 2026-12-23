// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRouter } from "@/app/router";
import { store } from "@/app/store";
import { ROUTES, teamOffboardingRequestPath } from "@/constants/routes";
import {
  signInWithSso,
  signOutSession,
} from "@/features/authentication/authSlice";
import { type DemoRoleId } from "@/features/authentication/roles";
import { authService } from "@/features/authentication/services/authService";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import { resetOnboardingRecordsStore } from "@/features/hrManager/recruitment/onboarding/services/onboardingRecordsStore";
import { API_ENDPOINTS } from "@/services/api/endpoints";

describe("HR Executive and HR Manager integration", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    resetOnboardingRecordsStore();
    vi.spyOn(authService, "signIn").mockImplementation(async (payload) =>
      API_ENDPOINTS.auth.signIn.mockResponse(payload ?? { provider: "sso" }),
    );
    vi.spyOn(authService, "signOut").mockImplementation(async () => {
      API_ENDPOINTS.auth.signOut.mockResponse();
    });
    vi.spyOn(dashboardService, "getDashboard").mockImplementation(async () =>
      API_ENDPOINTS.dashboard.getSnapshot.mockResponse(),
    );

    await store.dispatch(signOutSession());
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  async function signInAs(roleId: DemoRoleId, pathname: string) {
    await store.dispatch(signInWithSso(roleId));
    act(() => root.unmount());
    root = createRoot(container);
    window.history.replaceState({}, "", pathname);
    await act(async () => {
      root.render(
        <Provider store={store}>
          <AppRouter />
        </Provider>,
      );
      await new Promise((r) => setTimeout(r, 20));
    });
  }

  it("renders HR Executive Dashboard reusing personal Dashboard and Team Dashboard", async () => {
    await signInAs("hr-executive", ROUTES.HR_EXECUTIVE_DASHBOARD);

    expect(container.textContent).toContain("My Dashboard");
    expect(container.textContent).toContain("Team Dashboard");
    expect(container.textContent).toContain("Attendance summary");

    const teamTab = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ).find((button) => button.textContent?.includes("Team Dashboard"));
    expect(teamTab).toBeTruthy();

    await act(async () => {
      teamTab?.click();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(container.textContent).toContain("TOTAL RESOURCES");

    const trigger = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__trigger",
    );
    expect(trigger?.textContent).toContain("All Employees");
    await act(async () => {
      trigger?.click();
      await Promise.resolve();
    });

    const groupTitles = Array.from(
      container.querySelectorAll(".hr-emp-selector__group-meta strong"),
    ).map((el) => el.textContent?.trim());
    expect(groupTitles).toEqual([
      "Maya Chen",
      "Aravind Krishnan",
      "Sneha Iyer",
      "Vikram Nair",
      "Kavitha Menon",
    ]);
    expect(container.textContent).toContain("All team leads (5)");

    const clearBtn = container.querySelector<HTMLButtonElement>(
      ".hr-emp-selector__clear",
    );
    await act(async () => {
      clearBtn?.click();
      await Promise.resolve();
    });
    const firstMemberRow = container.querySelector<HTMLDivElement>(
      ".hr-emp-selector__member",
    );
    await act(async () => {
      firstMemberRow?.click();
      await Promise.resolve();
    });
    const applyBtn = container.querySelector<HTMLButtonElement>(
      ".hr-emp-selector__btn--apply",
    );
    await act(async () => {
      applyBtn?.click();
      await Promise.resolve();
    });
    expect(
      container.querySelector(".tl-emp-selector__trigger")?.textContent,
    ).toContain("1 Selected");
    expect(
      container.querySelector(".tl-kpi-value")?.textContent?.trim(),
    ).toBe("1");
  });

  it("renders HR Manager Team Dashboard filter with HR Executives group always first", async () => {
    await signInAs("hr-manager", ROUTES.HR_MANAGER_DASHBOARD);

    const teamTab = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ).find((button) => button.textContent?.includes("Team Dashboard"));
    await act(async () => {
      teamTab?.click();
      await new Promise((r) => setTimeout(r, 20));
    });

    const trigger = container.querySelector<HTMLButtonElement>(
      ".tl-emp-selector__trigger",
    );
    await act(async () => {
      trigger?.click();
      await Promise.resolve();
    });

    const groupTitles = Array.from(
      container.querySelectorAll(".hr-emp-selector__group-meta strong"),
    ).map((el) => el.textContent?.trim());
    expect(groupTitles[0]).toBe("Gray Williams (My Team)");
    expect(groupTitles.slice(1)).toEqual([
      "Maya Chen",
      "Aravind Krishnan",
      "Sneha Iyer",
      "Vikram Nair",
      "Kavitha Menon",
    ]);

    const firstGroupMembers = Array.from(
      container
        .querySelector(".hr-emp-selector__group.is-manager-team")
        ?.querySelectorAll(".hr-emp-selector__member-info strong") ?? [],
    ).map((el) => el.textContent?.trim());
    expect(firstGroupMembers).toContain("Priya Nair");
  });

  it("allows HR roles to access /team-directory while blocking Employee and Team Lead", async () => {
    await signInAs("hr-executive", ROUTES.TEAM_DIRECTORY);
    expect(window.location.pathname).toBe(ROUTES.TEAM_DIRECTORY);
    expect(container.textContent).toContain("Team Directory");

    await signInAs("employee", ROUTES.TEAM_DIRECTORY);
    expect(window.location.pathname).toBe(ROUTES.DASHBOARD);

    await signInAs("team-lead", ROUTES.TEAM_DIRECTORY);
    expect(window.location.pathname).toBe(ROUTES.TEAM_LEAD_DASHBOARD);
  });

  it("gates HR Manager exclusive routes (Onboarding, Configurations) from HR Executive", async () => {
    await signInAs("hr-executive", ROUTES.RECRUITMENT_ONBOARDING);
    expect(window.location.pathname).toBe(ROUTES.HR_EXECUTIVE_DASHBOARD);

    await signInAs("hr-executive", ROUTES.CONFIGURATIONS_SHIFTS);
    expect(window.location.pathname).toBe(ROUTES.HR_EXECUTIVE_DASHBOARD);

    await signInAs("hr-manager", ROUTES.RECRUITMENT_ONBOARDING);
    expect(window.location.pathname).toBe(ROUTES.RECRUITMENT_ONBOARDING);
    expect(container.textContent).toContain("Onboarding");

    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_SHIFTS);
    expect(window.location.pathname).toBe(ROUTES.CONFIGURATIONS_SHIFTS);
    expect(container.textContent).toContain("Shift Configuration");

    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING);
    expect(window.location.pathname).toBe(
      ROUTES.CONFIGURATIONS_ACTIVITY_MONITORING,
    );
    expect(container.textContent).toContain("Activity Monitoring");

    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_MANAGE_FIELDS);
    expect(window.location.pathname).toBe(ROUTES.CONFIGURATIONS_MANAGE_FIELDS);
    expect(container.textContent).toContain("Manage Fields");
  });

  it("exposes Team Payroll, Manage Policies, and Team Offboarding tabs only for HR Manager", async () => {
    await signInAs("hr-executive", ROUTES.PAYROLL);
    expect(container.textContent).not.toContain("Team Payroll");

    await signInAs("hr-manager", ROUTES.PAYROLL);
    expect(container.textContent).toContain("Team Payroll");

    await signInAs("hr-manager", ROUTES.POLICIES);
    expect(container.textContent).toContain("Add Policy");

    await signInAs("hr-manager", ROUTES.OFFBOARDING);
    expect(container.textContent).toContain("Team Offboarding");
  });

  it("scopes Application Management to HR Manager/Super Admin while keeping HR Performance for HR Executive and preserving IJP for Employee", async () => {
    await signInAs("employee", ROUTES.RECRUITMENT_IJP);
    expect(container.textContent).not.toContain("Application Management");

    await signInAs("hr-executive", ROUTES.RECRUITMENT_IJP);
    expect(container.textContent).not.toContain("Application Management");

    await signInAs("super-admin", ROUTES.RECRUITMENT_IJP);
    expect(container.textContent).toContain("Application Management");
    expect(container.textContent).not.toContain("Create IJP");
    expect(container.textContent).not.toContain("Apply Now");

    await signInAs("hr-executive", ROUTES.PERFORMANCE_DASHBOARD);
    expect(container.textContent).toContain("Performance Dashboard");
  });

  it("renders HR Manager IJP with Create IJP button, Application Management tab, and View Details / Apply actions", async () => {
    await signInAs("hr-manager", ROUTES.RECRUITMENT_IJP);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 300));
    });

    expect(container.textContent).toContain("Create IJP");
    expect(container.textContent).toContain("Available Job Postings");
    expect(container.textContent).toContain("My Applications");
    expect(container.textContent).toContain("Application Management");
    expect(container.textContent).toContain("Available Open Job Postings");
    expect(container.textContent).toContain("View Details");
    expect(container.textContent).toContain("Apply");

    // 1. Clicking View Details (or row) opens Role details modal with header Delete/Edit and footer Back/Apply Now
    const viewDetailsBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "View Details");
    await act(async () => {
      viewDetailsBtn?.click();
      await new Promise((r) => setTimeout(r, 250));
    });
    const modal = container.querySelector('[role="dialog"]');
    expect(modal?.textContent).toContain("Internal Job Posting · Role details");
    expect(modal?.querySelector(".ijp-modal__head-actions")?.textContent).toContain("Delete");
    expect(modal?.querySelector(".ijp-modal__head-actions")?.textContent).toContain("Edit");
    expect(modal?.querySelector(".ijp-modal__footer")?.textContent).toContain("Apply Now");

    // 2. Clicking Apply Now inside Role details opens ApplyModal (form 2)
    const applyNowBtn = Array.from(
      modal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Apply Now");
    await act(async () => {
      applyNowBtn?.click();
      await new Promise((r) => setTimeout(r, 250));
    });
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Apply for an internal role",
    );

    // Close and click Apply directly from the grid row -> opens ApplyModal (form 2)
    const cancelBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'),
    ).find((b) => b.textContent?.trim() === "Cancel");
    await act(async () => {
      cancelBtn?.click();
      await Promise.resolve();
    });
    const applyGridBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "Apply");
    await act(async () => {
      applyGridBtn?.click();
      await new Promise((r) => setTimeout(r, 250));
    });
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Apply for an internal role",
    );
  });

  it("renders HR Manager Referrals with Create Referral, View Details / Refer actions, header Delete/Edit, and Refer Now", async () => {
    await signInAs("hr-manager", ROUTES.RECRUITMENT_REFERRALS);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 150));
    });

    expect(container.textContent).toContain("Create Referral");
    expect(container.textContent).toContain("Jobs Available");
    expect(container.textContent).toContain("My Referrals");
    expect(container.textContent).toContain("Referral Management");
    expect(container.textContent).toContain("View Details");
    expect(container.textContent).toContain("Refer");

    const viewDetailsBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "View Details");
    await act(async () => {
      viewDetailsBtn?.click();
      await Promise.resolve();
    });
    const modal = container.querySelector('[role="dialog"]');
    expect(modal?.querySelector(".ijp-modal__head-actions")?.textContent).toContain("Delete");
    expect(modal?.querySelector(".ijp-modal__head-actions")?.textContent).toContain("Edit");
    expect(modal?.querySelector(".ijp-modal__footer")?.textContent).toContain("Refer Now");

    const referNowBtn = Array.from(
      modal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Refer Now");
    await act(async () => {
      referNowBtn?.click();
      await Promise.resolve();
    });
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Refer a candidate",
    );

    const closeBtn = container.querySelector<HTMLButtonElement>(
      '[role="dialog"] button[aria-label="Close"]',
    );
    await act(async () => {
      closeBtn?.click();
      await Promise.resolve();
    });
    const referGridBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "Refer");
    await act(async () => {
      referGridBtn?.click();
      await Promise.resolve();
    });
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Refer a candidate",
    );
  });

  it("shows Create Program for HR Manager in Training, opens prefilled Edit on View More -> Edit, and uses default publish confirmation layout", async () => {
    await signInAs("employee", ROUTES.RECRUITMENT_TRAINING);
    const empCardTitle = container.querySelector<HTMLElement>(".training-program h3");
    await act(async () => {
      empCardTitle?.click();
      await Promise.resolve();
    });
    const empModal = container.querySelector('[role="dialog"]');
    expect(empModal?.querySelector(".training-summary__status")).toBeTruthy();
    expect(empModal?.querySelector(".training-task-status")).toBeTruthy();
    expect(empModal?.textContent).toContain("View Feedback");

    await signInAs("hr-executive", ROUTES.RECRUITMENT_TRAINING);
    expect(container.textContent).not.toContain("Create Program");

    await signInAs("hr-manager", ROUTES.RECRUITMENT_TRAINING);

    // 1. Clicking anywhere on the training box opens the TrainingDetailsModal without employee progress badges/feedback buttons
    const programCardTitle = container.querySelector<HTMLElement>(
      ".training-program h3",
    );
    expect(programCardTitle).toBeTruthy();
    await act(async () => {
      programCardTitle?.click();
      await Promise.resolve();
    });
    const modal = container.querySelector('[role="dialog"]');
    expect(modal?.textContent).toContain("Training programme · Programme details");
    expect(modal?.querySelector(".ijp-modal__head-actions")?.textContent).toContain("Delete");
    expect(modal?.querySelector(".ijp-modal__head-actions")?.textContent).toContain("Edit");
    expect(modal?.querySelector(".training-summary__status")).toBeNull();
    expect(modal?.querySelector(".training-task-status")).toBeNull();
    expect(modal?.textContent).not.toContain("View Feedback");

    // 2. Clicking Delete opens ConfirmModal in the centered default confirmation layout (no header bar)
    const deleteBtn = Array.from(
      modal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Delete");
    await act(async () => {
      deleteBtn?.click();
      await Promise.resolve();
    });
    const deleteDialog = container.querySelector('.ijpm-confirm-modal[role="dialog"]');
    expect(deleteDialog?.textContent).toContain("Delete training programme?");
    expect(deleteDialog?.querySelector(".ijp-modal__header")).toBeNull();
    expect(deleteDialog?.querySelector(".ijpm-confirm__icon--danger")).toBeTruthy();

    const cancelDeleteBtn = Array.from(
      deleteDialog?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Cancel");
    await act(async () => {
      cancelDeleteBtn?.click();
      await Promise.resolve();
    });

    // Re-open card and click Edit -> Save Changes to verify primary ConfirmModal layout
    await act(async () => {
      container.querySelector<HTMLElement>(".training-program h3")?.click();
      await Promise.resolve();
    });
    const reopenedModal = container.querySelector('[role="dialog"]');
    const editBtn = Array.from(
      reopenedModal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Edit");
    await act(async () => {
      editBtn?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("Edit Training Programme");
    const prefilledTitle = container.querySelector<HTMLInputElement>(
      'input[placeholder="e.g. REST API Automation with Postman"]',
    );
    expect(prefilledTitle?.value).toBe("API Testing Essentials");

    const saveChangesBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "Save Changes");
    await act(async () => {
      saveChangesBtn?.click();
      await Promise.resolve();
    });
    const saveDialog = container.querySelector('.ijpm-confirm-modal[role="dialog"]');
    expect(saveDialog?.textContent).toContain("Save programme changes?");
    expect(saveDialog?.querySelector(".ijp-modal__header")).toBeNull();
    expect(saveDialog?.querySelector(".ijpm-confirm__icon--primary")).toBeTruthy();

    const cancelSaveBtn = Array.from(
      saveDialog?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Cancel");
    await act(async () => {
      cancelSaveBtn?.click();
      await Promise.resolve();
    });

    // Go back and test Create Program -> Publish confirmation popup
    const backBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Go back"]',
    );
    await act(async () => {
      backBtn?.click();
      await Promise.resolve();
    });

    const createBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.includes("Create Program"));
    expect(createBtn).toBeTruthy();
    await act(async () => {
      createBtn?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("Create Training Programme");
  });

  it("places Add/Upload/Export in Onboarding header and opens onboarding-specific profiles with pending or partial details", async () => {
    await signInAs("hr-manager", ROUTES.RECRUITMENT_ONBOARDING);

    const pageHeader = container.querySelector(".onboarding-page__header");
    expect(pageHeader?.textContent).toContain("Add");
    expect(pageHeader?.textContent).toContain("Upload");
    expect(pageHeader?.textContent).toContain("Export");

    const cardHead = container.querySelector(".onboarding-card .ijp-card__head");
    expect(cardHead?.querySelector('input[type="search"]')).toBeTruthy();
    expect(cardHead?.querySelector(".ijp-filter-btn")).toBeTruthy();

    // 1. Clicking Employee Name opens their onboarding profile with basic details & incomplete placeholders
    const aaravNameBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="View profile for Aarav Sharma"]',
    );
    expect(aaravNameBtn).toBeTruthy();
    await act(async () => {
      aaravNameBtn?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe("/recruitment/onboarding/ZeAI1032");
    expect(container.textContent).toContain("Aarav Sharma - Profile");
    expect(container.textContent).toContain("Onboarding Pending");
    expect(container.textContent).toContain("aarav.sharma@zeaisoft.com");
    expect(container.textContent).toContain("Incomplete · Yet to be filled");

    // Back to Onboarding and click an Onboarded Employee Name with partial missing fields/sections (ZeAI1033)
    const backBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Back to Onboarding"]',
    );
    await act(async () => {
      backBtn?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe(ROUTES.RECRUITMENT_ONBOARDING);

    const mayaNameBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="View profile for Maya Patel"]',
    );
    await act(async () => {
      mayaNameBtn?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe("/recruitment/onboarding/ZeAI1033");
    expect(container.textContent).toContain("Maya Patel - Profile");
    expect(container.textContent).toContain("Onboarded");
    expect(container.textContent).toContain("BrightCore Systems Pvt. Ltd.");
    expect(container.textContent).toContain("Incomplete · Yet to be filled");

    // 2. Normal Team Directory profile remains unaffected (no onboarding incomplete placeholders)
    await signInAs("hr-manager", `${ROUTES.TEAM_DIRECTORY}/ZeAI005`);
    expect(container.textContent).toContain("Arjun Nair - Profile");
    expect(container.textContent).not.toContain("Incomplete · Yet to be filled");

    // 3. Clicking grid row / cells selects rows without navigating, and bulk updates Pending -> Onboarded
    await signInAs("hr-manager", ROUTES.RECRUITMENT_ONBOARDING);
    const aaravIdCell = Array.from(
      container.querySelectorAll<HTMLTableCellElement>("tbody td.onboarding-id"),
    ).find((td) => td.textContent?.trim() === "ZeAI1032");
    const preityRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr.row-clickable"),
    ).find((tr) => tr.textContent?.includes("ZeAI1034"));
    expect(aaravIdCell).toBeTruthy();
    expect(preityRow).toBeTruthy();

    await act(async () => {
      aaravIdCell?.click();
      preityRow?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe(ROUTES.RECRUITMENT_ONBOARDING);
    expect(container.textContent).toContain("2 selected");

    const bulkUpdateBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "Update Status");
    await act(async () => {
      bulkUpdateBtn?.click();
      await Promise.resolve();
    });

    const confirmBulk = container.querySelector('.ijpm-confirm-modal[role="dialog"]');
    expect(confirmBulk?.textContent).toContain("Update onboarding status?");
    const confirmBulkBtn = Array.from(
      confirmBulk?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Update Status");

    vi.useFakeTimers();
    await act(async () => {
      confirmBulkBtn?.click();
      await Promise.resolve();
    });

    const toast = container.querySelector(".onboarding-toast");
    expect(toast?.textContent).toContain("Updated 2 employee records to Onboarded.");
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await Promise.resolve();
    });
    expect(container.querySelector(".onboarding-toast")).toBeNull();
    vi.useRealTimers();

    const updatedRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr.row-clickable"),
    ).find((tr) => tr.textContent?.includes("ZeAI1032"));
    expect(updatedRow?.textContent).toContain("Onboarded");

    // 4. Add Employee modal omits status field and adds new employees with Pending status
    const addBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".onboarding-actions button"),
    ).find((b) => b.textContent?.includes("Add"));
    await act(async () => {
      addBtn?.click();
      await Promise.resolve();
    });
    const addDialog = container.querySelector('.onboarding-modal[role="dialog"]');
    expect(addDialog?.textContent).toContain("Add Employee");
    expect(addDialog?.textContent).not.toContain("Onboarding Status");
    expect(addDialog?.querySelector("select")).toBeNull();

    const inputs = addDialog?.querySelectorAll<HTMLInputElement>("input") ?? [];
    const setNativeInput = (input: HTMLInputElement, value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    await act(async () => {
      setNativeInput(inputs[1], "Riya Nair");
      setNativeInput(inputs[2], "QA Analyst");
      setNativeInput(inputs[3], "2026-08-01");
      await Promise.resolve();
    });
    const addForm = addDialog?.querySelector<HTMLFormElement>("#onboarding-add-form");
    await act(async () => {
      addForm?.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      await Promise.resolve();
    });

    const addedRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr.row-clickable"),
    ).find((tr) => tr.textContent?.includes("Riya Nair"));
    expect(addedRow?.textContent).toContain("Pending");
  });

  it("shows 6-month PACE-20 Score column in Probation, omits status in Add modal, and supports multi-select status update with 3s toast", async () => {
    await signInAs("hr-manager", ROUTES.RECRUITMENT_PROBATION);

    expect(container.textContent).toContain("PACE-20 Score (6 Months)");
    expect(container.textContent).toContain("/ 20");
    expect(container.textContent).not.toContain("Pending");

    // 1. Add Employee modal omits Status field and creates new probation record as Yet to Start
    const addBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".onboarding-actions button"),
    ).find((b) => b.textContent?.includes("Add"));
    await act(async () => {
      addBtn?.click();
      await Promise.resolve();
    });
    const addDialog = container.querySelector('.onboarding-modal[role="dialog"]');
    expect(addDialog?.querySelector("select")).toBeNull();

    const inputs = addDialog?.querySelectorAll<HTMLInputElement>("input") ?? [];
    const setNativeInput = (input: HTMLInputElement, value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    await act(async () => {
      setNativeInput(inputs[1], "Kiran Rao");
      setNativeInput(inputs[2], "Backend Engineer");
      await Promise.resolve();
    });
    const addForm = addDialog?.querySelector<HTMLFormElement>("#onboarding-add-form");
    await act(async () => {
      addForm?.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      await Promise.resolve();
    });
    const addedRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr.row-clickable"),
    ).find((tr) => tr.textContent?.includes("Kiran Rao"));
    expect(addedRow?.textContent).toContain("Yet to Start");

    // 2. Multi-select rows and update status to Confirmed with 3-second toast; Pending is not in target statuses
    const kiranBox = container.querySelector<HTMLInputElement>(
      'input[aria-label="Select Kiran Rao"]',
    );
    const sarahBox = container.querySelector<HTMLInputElement>(
      'input[aria-label="Select Sarah Wilson"]',
    );
    await act(async () => {
      kiranBox?.click();
      sarahBox?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("2 selected");
    const statusOptions = Array.from(
      container.querySelectorAll<HTMLOptionElement>(
        'select[aria-label="Target probation status"] option',
      ),
    ).map((o) => o.value);
    expect(statusOptions).not.toContain("Pending");

    const updateBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>("button"),
    ).find((b) => b.textContent?.trim() === "Update Status");
    await act(async () => {
      updateBtn?.click();
      await Promise.resolve();
    });

    const confirmModal = container.querySelector('.ijpm-confirm-modal[role="dialog"]');
    expect(confirmModal?.textContent).toContain("Update probation status?");
    const confirmBtn = Array.from(
      confirmModal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Update Status");

    vi.useFakeTimers();
    await act(async () => {
      confirmBtn?.click();
      await Promise.resolve();
    });

    const toast = container.querySelector(".onboarding-toast");
    expect(toast?.textContent).toContain("Updated 2 probation records to Confirmed.");
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await Promise.resolve();
    });
    expect(container.querySelector(".onboarding-toast")).toBeNull();
    vi.useRealTimers();

    const sarahRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>("tbody tr.row-clickable"),
    ).find((tr) => tr.textContent?.includes("Sarah Wilson"));
    expect(sarahRow?.textContent).toContain("Confirmed");
  });

  it("updates General > Configurations menu to Configure Holidays, Profile Requests, Activity Monitoring, and Manage Fields", async () => {
    await signInAs("hr-manager", ROUTES.HR_MANAGER_DASHBOARD);

    const generalBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".app-nav__trigger"),
    ).find((b) => b.textContent?.includes("General"));
    await act(async () => {
      generalBtn?.click();
      await Promise.resolve();
    });

    const configBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".app-nav__sub .app-nav__dropdown-btn"),
    ).find((b) => b.textContent?.includes("Configurations"));
    await act(async () => {
      configBtn?.click();
      await Promise.resolve();
    });

    const subMenuText =
      container.querySelector(".app-nav__flyout-panel")?.textContent ?? "";
    expect(subMenuText).toContain("Configure Holidays");
    expect(subMenuText).toContain("Profile Requests");
    expect(subMenuText).toContain("Activity Monitoring");
    expect(subMenuText).toContain("Manage Fields");
    expect(subMenuText).not.toContain("Announcements");
    expect(subMenuText).not.toContain("Finance & Payroll");
    expect(subMenuText).not.toContain("Policies");

    const profileRequestsItem = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".app-nav__flyout-panel .app-nav__dropdown-btn"),
    ).find((b) => b.textContent?.trim() === "Profile Requests");
    await act(async () => {
      profileRequestsItem?.click();
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe(ROUTES.CONFIGURATIONS_PROFILE_REQUESTS);
    expect(container.textContent).toContain("Profile Update Requests");
  });

  it("enforces Pending-only Approve/Delete, row click opening slip with top Edit + Approve/Delete, and multi-select Pay with confirmation, submission modal, and toast in HR Manager Finance", async () => {
    await signInAs("hr-manager", ROUTES.PAYROLL);

    const teamTab = container.querySelector<HTMLButtonElement>("#payroll-tab-team");
    expect(teamTab).toBeTruthy();
    await act(async () => {
      teamTab?.click();
      await Promise.resolve();
    });

    // 1. Only Pending rows have Approve/Delete enabled; Paid rows (e.g. Noah Patel) are disabled
    const johnApprove = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Approve John Doe salary slip"]',
    );
    const johnDelete = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Delete John Doe salary slip"]',
    );
    const noahApprove = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Approve Noah Patel salary slip"]',
    );
    const noahDelete = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Delete Noah Patel salary slip"]',
    );
    expect(johnApprove?.disabled).toBe(false);
    expect(johnDelete?.disabled).toBe(false);
    expect(noahApprove?.disabled).toBe(true);
    expect(noahDelete?.disabled).toBe(true);

    // 2. Clicking a row opens Salary Slip form with Edit on top and Approve/Delete at bottom
    const johnRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>(".payroll-table--team tbody tr"),
    ).find((tr) => tr.textContent?.includes("John Doe"));
    await act(async () => {
      johnRow?.click();
      await Promise.resolve();
    });
    expect(container.querySelector(".payroll-slip-page")).toBeTruthy();
    expect(container.textContent).toContain("₹45,000.00");
    expect(container.textContent).not.toContain("â‚¹");
    const topEditBtn = container.querySelector<HTMLButtonElement>(
      ".payroll-slip-page__top-actions button",
    );
    expect(topEditBtn?.textContent?.trim()).toBe("Edit");
    const bottomButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".payroll-form-actions button"),
    ).map((b) => b.textContent?.trim());
    expect(bottomButtons).toEqual(["Delete", "Approve"]);

    await act(async () => {
      topEditBtn?.click();
      await Promise.resolve();
    });
    expect(container.querySelector("h1")?.textContent).toBe("Edit Salary Slip");

    const cancelEditBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".payroll-form-actions button"),
    ).find((b) => b.textContent?.trim() === "Cancel");
    await act(async () => {
      cancelEditBtn?.click();
      await Promise.resolve();
    });

    const backToPayrollBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Back to salary slips"]',
    );
    await act(async () => {
      backToPayrollBtn?.click();
      await Promise.resolve();
    });

    // 3. Multi-select Pending rows -> Pay -> Confirm -> Submission popup + Toast
    const johnBox = container.querySelector<HTMLInputElement>(
      'input[aria-label="Select John Doe for payment"]',
    );
    const mayaBox = container.querySelector<HTMLInputElement>(
      'input[aria-label="Select Maya Chen for payment"]',
    );
    await act(async () => {
      johnBox?.click();
      mayaBox?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("2 selected");

    const payBtn = container.querySelector<HTMLButtonElement>(".payroll-bulk-bar__pay");
    expect(payBtn?.textContent?.trim()).toBe("Pay");
    await act(async () => {
      payBtn?.click();
      await Promise.resolve();
    });

    const confirmPay = container.querySelector('.ijpm-confirm-modal[role="dialog"]');
    expect(confirmPay?.textContent).toContain("Confirm payroll payment?");
    const confirmPayBtn = Array.from(
      confirmPay?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Pay");

    vi.useFakeTimers();
    await act(async () => {
      confirmPayBtn?.click();
      await Promise.resolve();
    });

    const submitModal = container.querySelector('.request-modal[role="dialog"]');
    expect(submitModal?.textContent).toContain("Payroll Payment Completed");
    expect(container.querySelector(".payroll-toast")?.textContent).toContain(
      "Paid 2 salary slips successfully.",
    );

    await act(async () => {
      vi.advanceTimersByTime(3000);
      await Promise.resolve();
    });
    expect(container.querySelector(".payroll-toast")).toBeNull();
    vi.useRealTimers();

    const gotItBtn = Array.from(
      submitModal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((b) => b.textContent?.trim() === "Got it");
    await act(async () => {
      gotItBtn?.click();
      await Promise.resolve();
    });
    const updatedJohnApprove = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Approve John Doe salary slip"]',
    );
    expect(updatedJohnApprove?.disabled).toBe(true);
  });

  it("supports Shift status toggle without Upload/Export, prefilled Shift/Holiday row forms, Approve-only Team Offboarding, and Gray Williams HR details", async () => {
    // 1. Shift Configuration: no Upload/Export buttons, interactive status switch, row click opens prefilled form
    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_SHIFTS);
    const configTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".config-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(configTabs).toEqual(["Holiday Configuration", "Shift Configuration"]);
    const shiftActionsText =
      container.querySelector(".config-actions")?.textContent ?? "";
    expect(shiftActionsText).toContain("Add");
    expect(shiftActionsText).not.toContain("Upload");
    expect(shiftActionsText).not.toContain("Export");

    const morningSwitch = container.querySelector<HTMLButtonElement>(
      'button[role="switch"][aria-label*="Morning Shift"]',
    );
    expect(morningSwitch?.getAttribute("aria-checked")).toBe("true");
    vi.useFakeTimers();
    await act(async () => {
      morningSwitch?.click();
      await Promise.resolve();
    });
    expect(
      container
        .querySelector<HTMLButtonElement>(
          'button[role="switch"][aria-label*="Morning Shift"]',
        )
        ?.getAttribute("aria-checked"),
    ).toBe("false");
    expect(container.querySelector(".config-toast")?.textContent).toContain(
      'Shift "Morning Shift" status changed to Inactive.',
    );

    await act(async () => {
      vi.advanceTimersByTime(3000);
      await Promise.resolve();
    });
    expect(container.querySelector(".config-toast")).toBeNull();
    vi.useRealTimers();

    const morningRow = Array.from(
      container.querySelectorAll<HTMLTableRowElement>(".config-table--shift tbody tr"),
    ).find((tr) => tr.textContent?.includes("Morning Shift"));
    await act(async () => {
      morningRow?.click();
      await Promise.resolve();
    });
    expect(container.querySelector("h1")?.textContent).toBe("Edit Shift");
    expect(
      container.querySelector<HTMLInputElement>("#shift-name")?.value,
    ).toBe("Morning Shift");
    expect(
      container.querySelector<HTMLInputElement>("#shift-code")?.value,
    ).toBe("MRN-01");

    // 2. Holiday Configuration: Upload/Export stay available and clicking a holiday row opens prefilled form
    await signInAs("hr-manager", ROUTES.CONFIGURATIONS_HOLIDAYS);
    const holidayActionsText =
      container.querySelector(".config-actions")?.textContent ?? "";
    expect(holidayActionsText).toContain("Upload");
    expect(holidayActionsText).toContain("Export");

    const firstHolidayRow = container.querySelector<HTMLTableRowElement>(
      ".config-table--holiday tbody tr",
    );
    const expectedHolidayName =
      firstHolidayRow?.querySelector("th")?.textContent?.trim() ?? "";
    await act(async () => {
      firstHolidayRow?.click();
      await Promise.resolve();
    });
    expect(container.querySelector("h1")?.textContent).toBe("Edit Holiday");
    expect(
      container.querySelector<HTMLInputElement>("#holiday-name")?.value,
    ).toBe(expectedHolidayName);

    // 3. Offboarding: My Offboarding tab comes first, Team Offboarding has Notice Period/Offboarded/Revoked statuses and no Approve/Reject
    await signInAs("hr-manager", ROUTES.OFFBOARDING);
    const offboardingTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".offboarding-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(offboardingTabs).toEqual(["My Offboarding", "Team Offboarding"]);
    expect(
      container.querySelector(".offboarding-tabs button.is-active")?.textContent?.trim(),
    ).toBe("My Offboarding");
    expect(container.textContent).toContain("Alex Martin");

    const teamTabBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".offboarding-tabs button"),
    ).find((btn) => btn.textContent?.trim() === "Team Offboarding");
    await act(async () => {
      teamTabBtn?.click();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(container.textContent).toContain("Notice Period");
    expect(container.textContent).toContain("Offboarded");
    expect(container.textContent).toContain("Revoked");
    const statusHeader = Array.from(
      container.querySelectorAll<HTMLTableCellElement>(".team-offboarding__table th"),
    ).find((th) => th.textContent?.trim() === "Status");
    expect(statusHeader?.classList.contains("is-center")).toBe(true);
    expect(
      container.querySelector(".team-offboarding-delete-btn"),
    ).toBeTruthy();

    await signInAs("hr-manager", teamOffboardingRequestPath("off-001"));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(container.querySelector(".team-offboarding-decision")).toBeNull();
    expect(container.textContent).toContain("Notice Period");
    expect(container.textContent).toContain("Gray Williams - ZeAI004");

    // 4. HR Manager Reports To is Alex Martin across Request Form and Profile
    await signInAs("hr-manager", ROUTES.LEAVES_REQUEST);
    expect(
      container.querySelector<HTMLInputElement>("#request-manager")?.value,
    ).toBe("Alex Martin");
    await signInAs("hr-manager", ROUTES.PROFILE);
    expect(container.textContent).toContain("Alex Martin");

    // 5. HR Executive details inside HR Manager show Gray Williams as manager
    await signInAs("hr-manager", `${ROUTES.TEAM_DIRECTORY}/ZeAI003`);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(container.textContent).toContain("Priya Nair");
    expect(container.textContent).toContain("Gray Williams");

    // 6. Revoke offboarding returns to a fresh blank form for Employee, Team Lead, HR Executive, and HR Manager
    for (const roleId of ["employee", "team-lead", "hr-executive", "hr-manager"] as const) {
      await signInAs(roleId, ROUTES.OFFBOARDING);
      const dateInputs = container.querySelectorAll<HTMLInputElement>(
        ".offboarding-date-input input",
      );
      const setNative = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      const selectEl = container.querySelector<HTMLSelectElement>(".offboarding-field select");
      const textareaEl = container.querySelector<HTMLTextAreaElement>(".offboarding-field textarea");
      const checkboxEl = container.querySelector<HTMLInputElement>(".offboarding-confirmation input");
      const selectSet = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
      const textSet = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
      await act(async () => {
        setNative?.call(dateInputs[0], "2026-12-15");
        dateInputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        selectSet?.call(selectEl, "Career Growth");
        selectEl?.dispatchEvent(new Event("change", { bubbles: true }));
        textSet?.call(textareaEl, "Personal career plan.");
        textareaEl?.dispatchEvent(new Event("input", { bubbles: true }));
        checkboxEl?.click();
      });
      expect(dateInputs[1].value).toBe("2027-02-15");

      const submitBtn = Array.from(container.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Submit",
      );
      await act(async () => {
        submitBtn?.click();
      });
      const confirmSubmit = Array.from(container.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Confirm",
      );
      await act(async () => {
        confirmSubmit?.click();
        await new Promise((r) => setTimeout(r, 400));
      });
      const gotItSubmit = Array.from(container.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Got it",
      );
      await act(async () => {
        gotItSubmit?.click();
      });
      const revokeBtn = container.querySelector<HTMLButtonElement>(".offboarding-review-revoke");
      expect(revokeBtn).toBeTruthy();
      await act(async () => {
        revokeBtn?.click();
      });
      const confirmRevoke = Array.from(container.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Confirm",
      );
      await act(async () => {
        confirmRevoke?.click();
        await new Promise((r) => setTimeout(r, 400));
      });
      expect(container.textContent).toContain("Offboarding Revoked");
      const gotItRevoke = Array.from(container.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Got it",
      );
      await act(async () => {
        gotItRevoke?.click();
      });
      expect(container.textContent).toContain("Initiate Off-boarding Request");
      const resetDates = container.querySelectorAll<HTMLInputElement>(
        ".offboarding-date-input input",
      );
      expect(resetDates[0]?.value).toBe("");
      expect(resetDates[1]?.value).toBe("");
    }
  });

  it("exposes all HR Manager screens to Super Admin in read-only mode, keeps My Dashboard only on home, and limits feedback/appraisal creation to HR Manager", async () => {
    // 1. Main dashboard has My Dashboard and Team Dashboard, and nav removes Configurations
    await signInAs("super-admin", ROUTES.SUPER_ADMIN_DASHBOARD);
    expect(container.textContent).toContain("My Dashboard");
    expect(container.textContent).toContain("Team Dashboard");
    expect(container.textContent).not.toContain("Configurations");

    // 2. Performance Dashboard has NO My Dashboard tab
    await signInAs("super-admin", ROUTES.PERFORMANCE_DASHBOARD);
    const perfDashTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".tl-perf-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(perfDashTabs).not.toContain("My Dashboard");
    expect(perfDashTabs).toEqual([
      "HR Manager Dashboard",
      "HR Executive Dashboard",
      "TL Dashboard",
      "Employee Dashboard",
    ]);

    // 3. Performances: Admin can create feedback for HR Manager, read-only on HR Exec / TL / Team
    await signInAs("super-admin", ROUTES.PERFORMANCE);
    const feedbackTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".tl-perf-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(feedbackTabs).not.toContain("My Performance");
    expect(feedbackTabs[0]).toBe("HR Manager Performance");

    const createFeedbackBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".performance-heading button"),
    ).find((btn) => btn.textContent?.trim() === "Create Feedback");
    expect(createFeedbackBtn).toBeTruthy();
    await act(async () => {
      createFeedbackBtn?.click();
      await Promise.resolve();
    });
    expect(container.textContent).toContain("Admin Feedback Entry");
    const submitBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".hr-modal-footer button"),
    ).find((btn) => btn.textContent?.trim() === "Submit");
    expect(submitBtn).toBeTruthy();

    await signInAs("super-admin", `${ROUTES.PERFORMANCE}?tab=tl`);
    const firstTlViewBtn = container.querySelector<HTMLButtonElement>(
      "tbody .performance-view-details",
    );
    await act(async () => {
      firstTlViewBtn?.click();
      await Promise.resolve();
    });
    expect(
      container.querySelector<HTMLButtonElement>(".hr-modal-footer .btn-primary"),
    ).toBeNull();

    // 4. Appraisals: Create Appraisal targets HR Manager (Gray Williams) alone
    await signInAs("super-admin", ROUTES.APPRAISALS);
    const createAppraisalBtn = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".performance-heading button"),
    ).find((btn) => btn.textContent?.trim() === "Create Appraisal");
    expect(createAppraisalBtn).toBeTruthy();
    await act(async () => {
      createAppraisalBtn?.click();
      await Promise.resolve();
    });
    const appraisalEmployeeOptions = Array.from(
      container.querySelectorAll<HTMLOptionElement>(
        ".hr-appraisal-modal select option",
      ),
    ).map((opt) => opt.textContent?.trim());
    expect(appraisalEmployeeOptions).toContain("Gray Williams");
    expect(appraisalEmployeeOptions).not.toContain("Maya Chen");

    // 5. Leaves, Permissions, WFH replace "My" with "HR Manager" and use TL/HR KPI summary cards
    await signInAs("super-admin", ROUTES.LEAVES);
    const leaveTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".request-view-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(leaveTabs).toEqual(["HR Manager Leaves", "HR/TL Leaves", "Employee Leaves"]);
    expect(container.querySelector(".team-request-summary-grid")?.textContent).toContain(
      "HR Manager leave requests",
    );
    expect(container.textContent).toContain("HR Manager Leave Requests");
    expect(container.textContent).not.toContain("Casual Leave");
    expect(container.textContent).not.toContain("My Leaves");
    expect(container.textContent).not.toContain("Request Leave");
    await signInAs("super-admin", ROUTES.LEAVES_REQUEST);
    expect(window.location.pathname).toBe(ROUTES.LEAVES);

    await signInAs("super-admin", ROUTES.PERMISSIONS);
    const permTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".request-view-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(permTabs).toEqual([
      "HR Manager Permissions",
      "HR/TL Permissions",
      "Employee Permissions",
    ]);
    expect(container.querySelector(".team-request-summary-grid")?.textContent).toContain(
      "HR Manager permission requests",
    );
    expect(container.textContent).toContain("HR Manager Permission Requests");
    expect(container.textContent).not.toContain("Available Permission Hours");
    expect(container.textContent).not.toContain("My Permissions");

    await signInAs("super-admin", ROUTES.WFH);
    const wfhTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".request-view-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(wfhTabs).toEqual(["HR Manager WFH", "HR/TL WFH", "Employee WFH"]);
    expect(container.querySelector(".team-request-summary-grid")?.textContent).toContain(
      "HR Manager WFH requests",
    );
    expect(container.textContent).toContain("HR Manager WFH Requests");
    expect(container.textContent).not.toContain("My WFH");

    await signInAs("super-admin", ROUTES.TEAM_DIRECTORY);
    expect(container.querySelector(".tl-role-legend")?.textContent).toContain(
      "HR Manager",
    );
    expect(container.querySelector(".tl-role-dot--hr-manager")).toBeTruthy();
    const searchInput = container.querySelector<HTMLInputElement>(
      '.tl-search-box input[type="search"]',
    );
    expect(searchInput).toBeTruthy();
    if (searchInput) {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      await act(async () => {
        setter?.call(searchInput, "Gray Williams");
        searchInput.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    expect(container.textContent).toContain("Gray Williams");
    expect(container.textContent).toContain("Human Resource");

    await signInAs("super-admin", ROUTES.CONFIGURATIONS_HOLIDAYS);
    expect(window.location.pathname).toBe(ROUTES.SUPER_ADMIN_DASHBOARD);

    await signInAs("super-admin", ROUTES.RECRUITMENT_ONBOARDING);
    expect(container.querySelector(".onboarding-actions")).toBeNull();
    expect(container.querySelector(".onboarding-col-check")).toBeNull();

    await signInAs("super-admin", ROUTES.RECRUITMENT_IJP);
    const ijpTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".ijp-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(ijpTabs).toEqual(["Available Job Postings", "Application Management"]);

    await signInAs("super-admin", ROUTES.RECRUITMENT_REFERRALS);
    const referralTabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".ijp-tabs button"),
    ).map((btn) => btn.textContent?.trim());
    expect(referralTabs).toEqual(["Jobs Available", "Referral Management"]);
    expect(container.textContent).not.toContain("Create Referral");
    expect(container.textContent).not.toContain("Refer Now");

    await signInAs("super-admin", ROUTES.PAYROLL);
    expect(container.textContent).toContain("Payroll Review Records");
    expect(container.textContent).toContain("Gray Williams");
    expect(container.textContent).toContain("John Doe");
    expect(container.textContent).not.toContain("My Payroll");
    expect(container.querySelector(".payroll-tabs")).toBeNull();
    expect(container.querySelector(".payroll-tabs-row__create")).toBeNull();
    expect(container.querySelector(".payroll-col-check")).toBeNull();

    await signInAs("super-admin", ROUTES.CONFIGURATIONS_MANAGE_FIELDS);
    expect(window.location.pathname).toBe(ROUTES.SUPER_ADMIN_DASHBOARD);

    await signInAs("super-admin", ROUTES.CONFIGURATIONS_PROFILE_REQUESTS);
    expect(window.location.pathname).toBe(ROUTES.SUPER_ADMIN_DASHBOARD);

    await signInAs("super-admin", ROUTES.OFFBOARDING);
    expect(container.querySelector(".offboarding-tabs")).toBeNull();
    expect(container.querySelector(".team-offboarding-delete-btn")).toBeNull();
  });
});
