import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithCustomToken, signInAnonymously } from 'firebase/auth'
import { auth } from '../firebase/config'
import { tg, inTelegram, devMock, mockUser, initTelegram } from '../utils/telegram'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, user: null, profile: null, isAdmin: false, error: null })
  useEffect(() => {
    initTelegram()
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) return
      const t = await u.getIdTokenResult()
      const profile = inTelegram ? tg.initDataUnsafe.user : mockUser // display only; identity is verified server-side
      setState({ loading: false, user: u, profile, isAdmin: t.claims.admin === true, error: null })
    })
    ;(async () => {
      try {
        if (inTelegram) {
          const r = await fetch(import.meta.env.VITE_VERIFY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData: tg.initData }) })
          if (!r.ok) throw new Error('Telegram verification failed')
          await signInWithCustomToken(auth, (await r.json()).token)
        } else if (devMock) await signInAnonymously(auth)
        else throw new Error('Open this app from Telegram.')
      } catch (e) { setState((s) => ({ ...s, loading: false, error: e.message })) }
    })()
    return unsub
  }, [])
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}
