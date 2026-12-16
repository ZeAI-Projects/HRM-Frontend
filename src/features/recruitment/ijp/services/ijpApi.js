/**
 * IJP & Job Referral – API service.
 */
import { MOCK_JOB_POSTINGS, MOCK_MY_APPLICATIONS } from "./mockIjpData";
import { MOCK_EMPLOYEE_PROFILE } from "../../mockEmployeeProfile";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

/**
 * Endpoint paths are relative to the client's base URL (never hardcode hosts).
 * STATUS: all of these are PENDING BACKEND CONFIRMATION. Change them here only.
 */
export const IJP_ENDPOINTS = {
  postings: "/recruitment/ijp/postings",
  posting: (id) => `/recruitment/ijp/postings/${id}`,
  filterOptions: "/recruitment/ijp/filter-options",
  apply: (id) => `/recruitment/ijp/postings/${id}/applications`,
  myApplications: "/recruitment/ijp/my-applications",
  myApplication: (id) => `/recruitment/ijp/my-applications/${id}`,
  myApplicationResume: (id) => `/recruitment/ijp/my-applications/${id}/resume`,
  profile: "/employees/me",
};

/** Accepts { items|data|results, total|totalCount|count } and returns { items, total }. */
export function normalizePaged(body) {
  const items =
    body?.items ??
    body?.data ??
    body?.results ??
    (Array.isArray(body) ? body : []);
  const total = body?.total ?? body?.totalCount ?? body?.count ?? items.length;
  return { items, total };
}

export function getErrorMessage(
  err,
  fallback = "Something went wrong. Please try again.",
) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}

export async function fetchJobPostings(params, { signal } = {}) {
  return getMockPage(MOCK_JOB_POSTINGS, params);
}

export async function fetchJobPosting(id, { signal } = {}) {
  const mockPosting = MOCK_JOB_POSTINGS.find((posting) => posting.id === id);
  if (mockPosting) return mockPosting;
  const res = await request(IJP_ENDPOINTS.posting(id), { signal });
  return res.data?.data ?? res.data;
}

export async function fetchFilterOptions({ signal } = {}) {
  return {
    locations: [
      ...new Set(MOCK_JOB_POSTINGS.map((posting) => posting.location)),
    ],
    roles: [...new Set(MOCK_JOB_POSTINGS.map((posting) => posting.role))],
  };
}

export async function fetchMyApplications(params, { signal } = {}) {
  return getMockPage(MOCK_MY_APPLICATIONS, params);
}

export async function fetchMyApplication(id, { signal } = {}) {
  const mockApplication = MOCK_MY_APPLICATIONS.find(
    (application) => application.id === id,
  );
  if (mockApplication) return mockApplication;
  const res = await request(IJP_ENDPOINTS.myApplication(id), { signal });
  return res.data?.data ?? res.data;
}

export async function fetchEmployeeProfile({ signal } = {}) {
  return MOCK_EMPLOYEE_PROFILE;
}

/** Demo submission result; applications are not persisted until the backend endpoint is available. */
export async function submitApplication(
  jobId,
  { fitStatement, resume, confirmed },
) {
  return {
    id: `demo-application-${Date.now()}`,
    jobId,
    fitStatement: fitStatement.trim(),
    resumeName: resume?.name,
    confirmed: !!confirmed,
    confirmationEmail: MOCK_EMPLOYEE_PROFILE.email,
    submittedAt: new Date().toISOString(),
    demo: true,
  };
}

export async function downloadResume(applicationId, fileName = "resume") {
  const res = await request(IJP_ENDPOINTS.myApplicationResume(applicationId), {
    responseType: "blob",
  });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function request(
  path,
  { method = "GET", params, body, signal, responseType } = {},
) {
  const query = new URLSearchParams(clean(params)).toString();
  const url = `${API_BASE_URL}${path}${query ? `?${query}` : ""}`;
  const isFormData = body instanceof FormData;
  const response = await fetch(url, {
    method,
    headers:
      body !== undefined && !isFormData
        ? { "Content-Type": "application/json" }
        : undefined,
    body: body === undefined || isFormData ? body : JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    const errorBody = await readResponse(response);
    throw new Error(
      errorBody?.message ||
        errorBody?.error ||
        `Request failed (${response.status})`,
    );
  }

  return {
    data:
      responseType === "blob"
        ? await response.blob()
        : await readResponse(response),
  };
}

async function readResponse(response) {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function clean(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== null && v !== undefined,
    ),
  );
}

function getMockPage(records, params = {}) {
  const search = String(params.search || "")
    .trim()
    .toLowerCase();
  const filtered = records.filter((record) => {
    const matchesSearch =
      !search ||
      [record.title, record.role, record.location].some((value) =>
        value.toLowerCase().includes(search),
      );
    const date = record.submittedAt || record.expiresAt || "";
    const matchesStart = !params.startDate || date >= params.startDate;
    const matchesEnd = !params.endDate || date <= params.endDate;
    return (
      matchesSearch &&
      matchesStart &&
      matchesEnd &&
      (!params.location || record.location === params.location) &&
      (!params.role || record.role === params.role)
    );
  });

  if (params.sortBy) {
    const direction = params.sortOrder === "desc" ? -1 : 1;
    filtered.sort(
      (a, b) =>
        String(a[params.sortBy] ?? "").localeCompare(
          String(b[params.sortBy] ?? ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        ) * direction,
    );
  }

  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Number(params.pageSize) || 10);
  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
  };
}
