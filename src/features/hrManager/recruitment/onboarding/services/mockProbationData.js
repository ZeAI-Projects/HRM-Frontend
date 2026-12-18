/**
 * Mock data for the HR Manager "Probation Records" tab (records shown in the design).
 *
 * Record: { id, employeeId, employeeName, role, status }
 * status: 'Yet to Start' | 'Under Probation' | 'Pending' | 'Confirmed' | 'Completed'
 */
export const MOCK_PROBATION = [
  ['ZeAI002', 'Maya Chen', 'Software Engineer', 'Confirmed'],
  ['ZeAI1044', 'Sarah Wilson', 'UI/UX Designer', 'Pending'],
  ['ZeAI1046', 'Priya Sharma', 'QA Engineer', 'Under Probation'],
  ['ZeAI1048', 'Ananya Rao', 'ML Engineer', 'Yet to Start'],
  ['ZeAI1049', 'Michael Lee', 'Data Engineer', 'Completed'],
  ['ZeAI1050', 'Kavya Nair', 'Product Analyst', 'Under Probation'],
  ['ZeAI1051', 'Daniel Thomas', 'AI Engineer', 'Completed'],
].map(([employeeId, employeeName, role, status]) => ({
  id: employeeId,
  employeeId,
  employeeName,
  role,
  status,
}));
