export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const MAX_FIT_LENGTH = 1000;
const ALLOWED_EXT = ['pdf', 'docx'];

export function validateResume(file) {
  if (!file) return 'Please attach your resume.';
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) return 'Only PDF or DOCX files are allowed.';
  if (file.size > MAX_RESUME_BYTES) return 'File size must be 5 MB or less.';
  return '';
}

export function validateApplication({ fitStatement, resume, confirmed }) {
  const errors = {};
  const text = (fitStatement || '').trim();
  if (!text) errors.fitStatement = 'Please tell us why you are a good fit.';
  else if (text.length > MAX_FIT_LENGTH) errors.fitStatement = `Keep it under ${MAX_FIT_LENGTH} characters.`;
  const resumeError = validateResume(resume);
  if (resumeError) errors.resume = resumeError;
  if (!confirmed) errors.confirmed = 'Please confirm your details are current.';
  return errors;
}

export function validateDateRange({ startDate, endDate }) {
  if (startDate && endDate && startDate > endDate) return 'End date must be on or after start date.';
  return '';
}
