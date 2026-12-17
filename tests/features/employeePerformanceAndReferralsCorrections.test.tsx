// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerformancePage } from "@/features/performance/pages/PerformancePage";
import {
  buildAppraisalPdfBlob,
  buildAppraisalPdfSource,
} from "@/features/performance/utils/appraisalPdf";
import { JobReferralsPage } from "@/features/recruitment/referrals";

describe("employee performance and referrals corrections", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
  });

  it("opens the matching feedback view form when clicking a row title in the Performance grid", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <PerformancePage view="performance" />
        </MemoryRouter>,
      );
    });

    const titleButtons = container.querySelectorAll<HTMLButtonElement>(
      ".performance-table__title-link",
    );
    expect(titleButtons.length).toBeGreaterThan(0);
    expect(titleButtons[2].textContent).toBe("October 2026");

    act(() => titleButtons[2].click());
    const modal = container.querySelector('[role="dialog"]');
    expect(modal?.textContent).toContain("October 2026");
    expect(modal?.textContent).toContain("Gray Williams");
    expect(modal?.textContent).toContain("PACE-20 Percentage");
  });

  it("uses Gray Williams for Appraisals and opens record-specific mock PDFs on View Details", async () => {
    const createdUrls: string[] = [];
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    const createObjectUrlMock = vi.fn((blob: Blob) => {
      const nextUrl = `blob:appraisal-${createdUrls.length + 1}`;
      createdUrls.push(nextUrl);
      expect(blob.type).toBe("application/pdf");
      return nextUrl;
    });
    const revokeObjectUrlMock = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectUrlMock,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectUrlMock,
    });
    const windowOpenSpy = vi
      .spyOn(window, "open")
      .mockImplementation(() => null);

    try {
      act(() => {
        root.render(
          <MemoryRouter>
            <PerformancePage view="appraisals" />
          </MemoryRouter>,
        );
      });

      const firstRow = container.querySelectorAll<HTMLTableRowElement>("tbody tr")[0];
      const firstRowCells = firstRow.cells;
      expect(firstRowCells[2]?.textContent).toBe("Gray Williams");

      const filterButton = container.querySelector<HTMLButtonElement>(
        'button[aria-label="Open appraisals filter"]',
      );
      act(() => filterButton?.click());
      const filterSelect =
        document.body.querySelectorAll<HTMLSelectElement>(
          '[aria-label="Appraisals filters"] select',
        )[1];
      expect(filterSelect?.textContent).toContain("Gray Williams");

      const rows = container.querySelectorAll<HTMLTableRowElement>("tbody tr");
      act(() => rows[0].click());
      expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
      expect(windowOpenSpy).toHaveBeenNthCalledWith(
        1,
        "blob:appraisal-1",
        "_blank",
        "noopener,noreferrer",
      );
      expect(container.querySelector('[role="dialog"]')).toBeNull();

      const viewButtons = container.querySelectorAll<HTMLButtonElement>(
        ".performance-view-details",
      );
      act(() => viewButtons[1].click());

      expect(createObjectUrlMock).toHaveBeenCalledTimes(2);
      expect(windowOpenSpy).toHaveBeenNthCalledWith(
        2,
        "blob:appraisal-2",
        "_blank",
        "noopener,noreferrer",
      );
      expect(container.querySelector('[role="dialog"]')).toBeNull();

      const pdfRecord = {
        type: "Promotion" as const,
        appraisal: "Senior Manager",
        by: "Gray Williams",
        created: "12 May 2026",
      };
      const pdfBlob = buildAppraisalPdfBlob(pdfRecord);
      expect(pdfBlob.type).toBe("application/pdf");
      expect(pdfBlob.size).toBeGreaterThan(0);
      const pdfBytes = buildAppraisalPdfSource(pdfRecord);
      expect(pdfBytes.startsWith("%PDF-1.4")).toBe(true);
      expect(pdfBytes).toContain("Senior Manager");
      expect(pdfBytes).toContain("Gray Williams");
    } finally {
      Object.defineProperty(URL, "createObjectURL", {
        configurable: true,
        value: originalCreateObjectURL,
      });
      Object.defineProperty(URL, "revokeObjectURL", {
        configurable: true,
        value: originalRevokeObjectURL,
      });
    }
  });

  it("shows Email instead of Referral ID in My Referrals grid and omits Referral ID from View Referral popup", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <JobReferralsPage onBack={() => {}} />
        </MemoryRouter>,
      );
    });

    const myReferralsTab = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ).find((tab) => tab.textContent?.includes("My Referrals"));
    act(() => myReferralsTab?.click());

    const headers = Array.from(container.querySelectorAll("thead th")).map(
      (th) => th.textContent?.trim(),
    );
    expect(headers).toEqual([
      "Candidate",
      "Email",
      "Job Title",
      "Role",
      "Applied On",
      "Action",
    ]);
    expect(headers).not.toContain("Referral ID");

    const rows = container.querySelectorAll<HTMLTableRowElement>("tbody tr");
    expect(rows[0].cells[1]?.textContent).toBe("aarav.sharma@email.com");
    expect(rows[1].cells[1]?.textContent).toBe("maya.patel@email.com");

    const viewButton = rows[0].querySelector<HTMLButtonElement>("button");
    act(() => viewButton?.click());

    const modal = document.body.querySelector('[role="dialog"]');
    expect(modal?.textContent).not.toContain("Referral ID");
    expect(modal?.textContent).not.toContain("REF-2026-0182");
    expect(modal?.textContent).toContain("Referred role");
    expect(modal?.textContent).toContain("Submitted referral");
    expect(modal?.textContent).toContain("aarav.sharma@email.com");

    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    const createObjectUrlMock = vi.fn((_blob: Blob | MediaSource) => "blob:referral-resume");
    const revokeObjectUrlMock = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const windowOpenSpy = vi
      .spyOn(window, "open")
      .mockImplementation(() => null);
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectUrlMock,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectUrlMock,
    });
    try {
      const resumeBtn = Array.from(
        modal?.querySelectorAll<HTMLButtonElement>("button") ?? [],
      ).find((button) =>
        button.textContent?.includes("Resume: aarav-sharma-resume.pdf"),
      );
      expect(resumeBtn).toBeTruthy();
      act(() => resumeBtn!.click());
      expect(windowOpenSpy).not.toHaveBeenCalled();
      expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
      const createdBlob = createObjectUrlMock.mock.calls[0]?.[0] as Blob;
      expect(createdBlob.type).toBe("application/pdf");
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeObjectUrlMock).toHaveBeenCalledWith("blob:referral-resume");
    } finally {
      Object.defineProperty(URL, "createObjectURL", {
        configurable: true,
        value: originalCreateObjectURL,
      });
      Object.defineProperty(URL, "revokeObjectURL", {
        configurable: true,
        value: originalRevokeObjectURL,
      });
    }
  });
});
