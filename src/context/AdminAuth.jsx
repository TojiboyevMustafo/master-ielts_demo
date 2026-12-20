import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/db';

const Ctx = createContext({ user: null, ready: false });
export const useAdmin = () => useContext(Ctx);

/** The UI only reflects the backend's verdict; real authorization is enforced by Firestore/Storage rules. */
export function AdminAuthProvider({ children }) {
  const [state, setState] = useState({ user: null, ready: false });
  useEffect(() => api.onAuth((user) => setState({ user, ready: true })), []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}
