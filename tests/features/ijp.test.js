import { describe, expect, it } from "vitest";
import {
  fetchEmployeeProfile,
  fetchFilterOptions,
  fetchMyApplication,
  fetchJobPostings,
  fetchMyApplications,
} from "../../src/features/recruitment/ijp/services/ijpApi.js";
import {
  MOCK_REFERRAL_JOBS,
  MOCK_REFERRALS,
} from "../../src/features/recruitment/referrals/services/mockReferralData.js";

describe("IJP mock grid data", () => {
  it("returns the visual job postings and supports search and pagination", async () => {
    const firstPage = await fetchJobPostings({ page: 1, pageSize: 1 });
    const secondPage = await fetchJobPostings({ page: 2, pageSize: 1 });
    const searchResult = await fetchJobPostings({ search: "Backend" });

    expect(firstPage.total).toBe(10);
    expect(firstPage.items[0].title).toBe("Senior Product Designer");
    expect(secondPage.items[0].title).toBe("Backend Engineer");
    expect(searchResult.items.map((posting) => posting.title)).toEqual([
      "Backend Engineer",
    ]);
  });

  it("filters postings by location and role", async () => {
    const result = await fetchJobPostings({
      location: "Chennai",
      role: "Lead UX/UI Designer",
    });

    expect(result.items.map((posting) => posting.title)).toEqual([
      "Senior Product Designer",
    ]);
  });

  it("returns mock applications and matching filter options", async () => {
    const [applications, options] = await Promise.all([
      fetchMyApplications({ page: 1, pageSize: 10 }),
      fetchFilterOptions(),
    ]);

    expect(applications.total).toBe(10);
    expect(applications.items).toHaveLength(10);
    expect(applications.items[0].submittedAt).toBeTruthy();
    const applicationDetails = await fetchMyApplication(
      applications.items[0].id,
    );
    expect(applicationDetails.applicant.employeeId).toBe("ZeAI001");
    expect(applicationDetails.applicant.name).toBe("John Doe");
    expect(options.locations).toContain("Chennai");
    expect(options.roles).toContain("Lead UX/UI Designer");
  });

  it("prefills the application form with the employee values shown in the recruitment visual", async () => {
    await expect(fetchEmployeeProfile()).resolves.toMatchObject({
      name: "John Doe",
      employeeId: "ZeAI001",
      referralId: "EMP-REF-00842",
      email: "john.doe@zeaisoft.com",
    });
  });

  describe("Recruitment referral grid mock data", () => {
    it("matches the jobs and referral rows shown in the recruitment visuals", () => {
      expect(MOCK_REFERRAL_JOBS.map(({ title }) => title)).toEqual([
        "Senior Product Designer",
        "Backend Engineer",
        "HR Business Partner",
        "Finance Analyst",
        "Product Operations Specialist",
        "AI ML Engineer",
        "Full stack developer",
        "Product Manager",
        "Data Science Engineer",
        "AI ML Engineer",
      ]);
      expect(
        MOCK_REFERRAL_JOBS.every(
          (job) => job.location === "Chennai" && job.expiresAt === "2026-07-20",
        ),
      ).toBe(true);

      expect(
        MOCK_REFERRALS.map(({ referralId, candidateName }) => [
          referralId,
          candidateName,
        ]),
      ).toEqual([
        ["REF-2026-0182", "Aarav Sharma"],
        ["REF-2026-0174", "Maya Patel"],
        ["REF-2026-0135", "Preity Kapoor"],
        ["REF-2026-0123", "Alex Martin"],
        ["REF-2026-0102", "Rohan Mehtha"],
        ["REF-2026-0090", "Kanishka Sharma"],
        ["REF-2026-0076", "Paul Harris"],
        ["REF-2026-0064", "John Doe"],
        ["REF-2026-0035", "Eleesa Fedrick"],
        ["REF-2026-0015", "Diwan Sharma"],
      ]);
      expect(MOCK_REFERRALS[0]).toMatchObject({
        referralId: "REF-2026-0182",
        candidateName: "Aarav Sharma",
        candidateEmail: "aarav.sharma@email.com",
        phone: "+91 98765 43210",
        relationship: "Former colleague",
        jobId: "ref-job-1",
        lastUpdated: "08 July 2026",
        updateNote: "The candidate is in the interview stage.",
      });
    });
  });
});
