export const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’‘`.\- ]{1,79}$/u;
export const normalizeName = (s) => String(s || '').trim().replace(/\s+/g, ' ');
export const toE164 = (digits) => `+998${digits}`;

/** Validates the application form. `digits` = the 9 digits after the fixed +998 prefix. */
export function validateApplication({ fullName, digits, courseId, branchId }) {
  const e = {};
  if (!NAME_RE.test(normalizeName(fullName))) e.fullName = 'Enter your full name (letters only, at least 2 characters).';
  if (!/^\d{9}$/.test(digits || '')) e.digits = 'Enter exactly 9 digits after +998.';
  if (!courseId) e.courseId = 'Choose a course.';
  if (!branchId) e.branchId = 'Choose a branch.';
  return e;
}

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function makeAppId(date = new Date()) {
  const yymmdd = date.toISOString().slice(2, 10).replace(/-/g, '');
  const bytes = new Uint8Array(5);
  (globalThis.crypto || { getRandomValues: (a) => a.map(() => Math.floor(Math.random() * 256)) }).getRandomValues(bytes);
  return `MI-${yymmdd}-${Array.from(bytes, (b) => ALPHA[b % ALPHA.length]).join('')}`;
}
export const uid = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
