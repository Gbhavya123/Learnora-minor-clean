// Determine user role based on environment configuration
const parseList = (value = '') =>
  value
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

export const determineRoleFromEmail = (email) => {
  if (!email) return 'student';

  const normalizedEmail = email.toLowerCase();
  const [, domain = ''] = normalizedEmail.split('@');

  const adminEmails = parseList(process.env.ADMIN_EMAILS || 'bhavyagupta18561@gmail.com');
  if (adminEmails.includes(normalizedEmail)) {
    return 'admin';
  }

  const adminDomains = parseList(process.env.ADMIN_DOMAINS || '');
  if (adminDomains.includes(domain)) {
    return 'admin';
  }

  const studentDomains = parseList(process.env.STUDENT_DOMAINS || 'mitsgwl.ac.in');
  if (studentDomains.includes(domain)) {
    return 'student';
  }

  return 'student';
};
