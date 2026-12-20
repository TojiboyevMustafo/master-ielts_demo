// Real backend: Firebase Auth + Firestore + Storage + Cloud Functions.
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut as fbSignOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, getDocs, getDoc, query, where, orderBy, doc, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { firebaseConfig, FUNCTIONS_REGION } from '../config/env';
import { FLAGS } from '../config/brand';

const app = getApps()[0] || initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const fns = getFunctions(app, FUNCTIONS_REGION);

const plain = (v) => (v && typeof v.toDate === 'function' ? v.toDate().toISOString() : v);
const row = (d) => Object.fromEntries(Object.entries({ ...d.data(), id: d.id }).map(([k, v]) => [k, plain(v)]));

export async function list(col, { publicOnly } = {}) {
  const q = publicOnly ? query(collection(db, col), where(FLAGS[col], '==', true)) : collection(db, col);
  return (await getDocs(q)).docs.map(row);
}
export async function save(col, id, data) {
  const clean = { ...data }; ['id', 'createdAt', 'updatedAt'].forEach((k) => delete clean[k]);
  if (id) { await setDoc(doc(db, col, id), { ...clean, updatedAt: serverTimestamp() }, { merge: true }); return id; }
  const r = doc(collection(db, col));
  await setDoc(r, { ...clean, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return r.id;
}
export const remove = (col, id) => deleteDoc(doc(db, col, id));

export async function uploadImage(file) {
  if (!file?.type?.startsWith('image/')) throw new Error('Choose an image file (JPG, PNG or WebP).');
  if (file.size > 2 * 1024 * 1024) throw new Error('Image is too large (max 2 MB).');
  const safe = file.name.replace(/[^\w.-]+/g, '_').slice(-60);
  const r = ref(storage, `mentors/${Date.now()}-${safe}`);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}

/** Validation, deduplication, Telegram initData verification and staff notification all happen server-side. */
export async function submitApplication(payload) {
  try {
    const { data } = await httpsCallable(fns, 'submitApplication')(payload);
    return data;
  } catch (e) {
    throw new Error(e?.code === 'functions/unavailable' || e?.code === 'functions/internal' ? 'The server is not reachable. Please try again in a moment.' : e.message || 'Could not send your application.');
  }
}
export async function listApplications() {
  return (await getDocs(query(collection(db, 'applications'), orderBy('createdAt', 'desc')))).docs.map(row);
}
export const updateApplicationStatus = (id, status) =>
  updateDoc(doc(db, 'applications', id), { status, statusUpdatedAt: serverTimestamp(), statusUpdatedBy: auth.currentUser?.uid || null });

// ---- Admin auth: signed in AND listed in admins/{uid} (rules enforce the same) ----
const isAdmin = async (u) => { try { return (await getDoc(doc(db, 'admins', u.uid))).exists(); } catch { return false; } };
export async function signIn(email, password) {
  let cred;
  try { cred = await signInWithEmailAndPassword(auth, email.trim(), password); }
  catch { throw new Error('Wrong email or password.'); }
  if (!(await isAdmin(cred.user))) { await fbSignOut(auth); throw new Error('This account is not authorized for the admin panel.'); }
}
export const signOut = () => fbSignOut(auth);
export function onAuth(cb) {
  return onAuthStateChanged(auth, async (u) => {
    if (!u) return cb(null);
    if (await isAdmin(u)) return cb({ email: u.email, uid: u.uid });
    await fbSignOut(auth); return cb(null);
  });
}
