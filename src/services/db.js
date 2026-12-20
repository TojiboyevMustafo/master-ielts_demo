import { DEMO_MODE } from '../config/env';

let loaded;
/** Backend is chosen once, lazily. Demo mode never loads the Firebase SDK. */
const backend = () => (loaded ||= DEMO_MODE ? import('./demoBackend') : import('./firebaseBackend'));
const call = (name) => async (...args) => (await backend())[name](...args);

const ts = (r) => Date.parse(r.createdAt || 0) || 0;
const sortRows = (rows) => [...rows].sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || ts(b) - ts(a));

export const api = {
  /** list(col, { publicOnly }) — publicOnly returns only published/active rows. */
  list: async (col, opts = {}) => sortRows(await (await backend()).list(col, opts)),
  save: call('save'),
  remove: call('remove'),
  uploadImage: call('uploadImage'),
  submitApplication: call('submitApplication'),
  listApplications: async () => [...(await (await backend()).listApplications())].sort((a, b) => ts(b) - ts(a)),
  updateApplicationStatus: call('updateApplicationStatus'),
  signIn: call('signIn'),
  signOut: call('signOut'),
  onAuth(cb) {
    let un = () => {}, dead = false;
    backend().then((b) => { if (!dead) un = b.onAuth(cb); });
    return () => { dead = true; un(); };
  },
};
