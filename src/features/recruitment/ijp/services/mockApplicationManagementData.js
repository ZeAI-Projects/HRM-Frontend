/**
 * Mock data for the HR Executive "Application Management" tab: applications submitted by
 * every employee. Held in memory so Approve / Reject is reflected until the page reloads.
 */
const JOBS = [
  { title: 'Senior Product Designer', role: 'Lead UX/UI Designer', experience: '2-3 Years' },
  { title: 'Backend Engineer', role: 'API & Services Developer', experience: '0-2 Years' },
  { title: 'HR Business Partner', role: 'Strategic HR Advisor', experience: '0-3 Years' },
  { title: 'Finance Analyst', role: 'Budget & Forecast Analyst', experience: '5+ Years' },
  { title: 'Product Operations Specialist', role: 'Product Coordinator', experience: '4+ Years' },
  { title: 'AI ML Engineer', role: 'ML Model Developer', experience: '0-1 Year' },
  { title: 'Full stack developer', role: 'Front-end Developer', experience: '2-3 Years' },
  { title: 'Product Manager', role: 'Product Strategy Owner', experience: '0-2 Years' },
  { title: 'Data Science Engineer', role: 'Analytics & Modeling Engineer', experience: '0-4 Years' },
  { title: 'AI ML Engineer', role: 'Gen AI Analyst', experience: '0-1 Year' },
];

const APPLICANTS = [
  { name: 'John Doe', employeeId: 'ZeAI001', email: 'john.doe@zeaisoft.com' },
  { name: 'Maya Chen', employeeId: 'ZeAI002', email: 'maya.chen@zeaisoft.com' },
  { name: 'Sofia Williams', employeeId: 'ZeAI1032', email: 'sofia.williams@zeaisoft.com' },
  { name: 'Ravi Patel', employeeId: 'ZeAI1054', email: 'ravi.patel@zeaisoft.com' },
  { name: 'Kanishka Sharma', employeeId: 'ZeAI0111', email: 'kanishka.sharma@zeaisoft.com' },
  { name: 'Edward Marques', employeeId: 'ZeAI0123', email: 'edward.marques@zeaisoft.com' },
  { name: 'Alex Johnson', employeeId: 'ZeAI1042', email: 'alex.johnson@zeaisoft.com' },
];

// Applicant index per row on the first page, so it reads like the approved design.
const FIRST_PAGE_APPLICANTS = [0, 1, 2, 2, 3, 1, 4, 2, 5, 6];
const STATUS_CYCLE = ['Pending', 'Approved', 'Pending', 'Approved', 'Rejected', 'Pending', 'Rejected', 'Pending', 'Approved', 'Approved'];

const FIT_STATEMENT =
  'I have experience building clear financial workflows and collaborating across product, design, and operations teams. I am excited to bring that perspective to this role.';

/** Mock "Applied On" dates: spread over the last ~2 months, newest first. */
function appliedOn(i) {
  const d = new Date(Date.UTC(2026, 11, 15)); // 15 Dec 2026
  d.setUTCDate(d.getUTCDate() - Math.floor(i * 0.7) - (i % 3));
  return d.toISOString().slice(0, 10);
}

function build(count) {
  return Array.from({ length: count }, (_, i) => {
    const job = JOBS[i % JOBS.length];
    const applicant = APPLICANTS[i < 10 ? FIRST_PAGE_APPLICANTS[i] : (i * 3 + Math.floor(i / 10)) % APPLICANTS.length];
    return {
      id: `hr-application-${i + 1}`,
      employeeName: applicant.name,
      employeeId: applicant.employeeId,
      workEmail: applicant.email,
      applicant,
      ...job,
      location: 'Chennai',
      employmentType: 'Full-time',
      expiresAt: '2026-12-30',
      submittedAt: appliedOn(i),
      status: STATUS_CYCLE[i % STATUS_CYCLE.length],
      fitStatement: FIT_STATEMENT,
      resumeFileName: `${applicant.name.replace(/\s+/g, '_')}_Resume.pdf`,
    };
  });
}

export const MOCK_APPLICATION_MANAGEMENT = build(90);
