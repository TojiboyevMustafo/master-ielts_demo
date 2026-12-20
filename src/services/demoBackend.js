// Demo backend: everything lives in this browser (localStorage). Nothing is sent anywhere.
import { seeds, demoApplications } from '../data/seed';
import { FLAGS } from '../config/brand';
import { DEMO_ADMIN } from '../config/env';
import { validateApplication, normalizeName, makeAppId, uid } from '../utils/validation';

const mem = {};
const store = {
  // In-memory fallback is used only when localStorage is unavailable (e.g. blocked in a webview).
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return mem[k] ?? null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { mem[k] = v; } },
};
const sleep = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const key = (c) => `mi_demo_v1_${c}`;
const clone = (x) => JSON.parse(JSON.stringify(x));

function read(col) {
  let rows = store.get(key(col));
  if (!rows) {
    const t = new Date().toISOString();
    rows = col === 'applications' ? demoApplications() : clone(seeds[col] || []).map((r) => ({ createdAt: t, ...r }));
    store.set(key(col), rows);
  }
  return rows;
}

export async function list(col, { publicOnly } = {}) {
  await sleep();
  const rows = read(col);
  return clone(publicOnly ? rows.filter((r) => r[FLAGS[col]] === true) : rows);
}
export async function save(col, id, data) {
  await sleep(200);
  const rows = read(col);
  const clean = { ...data }; delete clean.id;
  const now = new Date().toISOString();
  if (id) {
    const i = rows.findIndex((r) => r.id === id);
    if (i < 0) throw new Error('Item not found.');
    rows[i] = { ...rows[i], ...clean, updatedAt: now };
  } else { id = uid(); rows.push({ ...clean, id, createdAt: now, updatedAt: now }); }
  store.set(key(col), rows);
  return id;
}
export async function remove(col, id) {
  await sleep(150);
  store.set(key(col), read(col).filter((r) => r.id !== id));
}
export async function uploadImage(file) {
  if (!file?.type?.startsWith('image/')) throw new Error('Choose an image file (JPG, PNG or WebP).');
  if (file.size > 5 * 1024 * 1024) throw new Error('Image is too large (max 5 MB).');
  // Downscale so it fits in localStorage.
  const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read this image.')); i.src = url; });
  const k = Math.min(1, 480 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}

export async function submitApplication({ fullName, phone, courseId, branchId }) {
  await sleep(500);
  const digits = String(phone || '').replace(/^\+998/, '');
  const errs = validateApplication({ fullName, digits, courseId, branchId });
  if (Object.keys(errs).length) throw new Error(Object.values(errs)[0]);
  const course = read('courses').find((c) => c.id === courseId && c.published);
  const branch = read('branches').find((b) => b.id === branchId && b.active);
  if (!course) throw new Error('This course is no longer available.');
  if (!branch) throw new Error('This branch is no longer available.');
  const apps = read('applications');
  const dup = apps.find((a) => a.phone === phone && a.courseId === courseId && a.branchId === branchId && Date.now() - Date.parse(a.createdAt) < 864e5);
  if (dup) return { id: dup.id, appId: dup.appId, duplicate: true, demo: true };
  const app = { id: uid(), appId: makeAppId(), fullName: normalizeName(fullName), phone, courseId, courseName: course.name, branchId, branchName: branch.name, status: 'New', createdAt: new Date().toISOString(), isDemo: true, source: 'demo' };
  apps.unshift(app);
  store.set(key('applications'), apps);
  return { id: app.id, appId: app.appId, duplicate: false, demo: true };
}
export async function listApplications() { await sleep(); return clone(read('applications')); }
export async function updateApplicationStatus(id, status) {
  await sleep(150);
  const apps = read('applications');
  const a = apps.find((x) => x.id === id);
  if (!a) throw new Error('Application not found.');
  Object.assign(a, { status, statusUpdatedAt: new Date().toISOString(), statusUpdatedBy: 'demo-admin' });
  store.set(key('applications'), apps);
}

// ---- Demo admin sign-in (sessionStorage only; demo data is not sensitive) ----
const AUTH = 'mi_demo_admin';
const listeners = new Set();
const current = () => { try { return sessionStorage.getItem(AUTH) ? { email: DEMO_ADMIN.email, uid: 'demo-admin' } : null; } catch { return mem[AUTH] ? { email: DEMO_ADMIN.email, uid: 'demo-admin' } : null; } };
const emit = () => listeners.forEach((cb) => cb(current()));
export async function signIn(email, password) {
  await sleep(250);
  if (String(email).trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) throw new Error('Invalid demo credentials.');
  try { sessionStorage.setItem(AUTH, '1'); } catch { mem[AUTH] = 1; }
  emit();
}
export async function signOut() { delete mem[AUTH]; try { sessionStorage.removeItem(AUTH); } catch { /* ignore */ } emit(); }
export function onAuth(cb) { listeners.add(cb); Promise.resolve().then(() => cb(current())); return () => listeners.delete(cb); }
