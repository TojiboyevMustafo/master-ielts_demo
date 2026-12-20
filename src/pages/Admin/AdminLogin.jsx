import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { api } from '../../services/db';
import { useAdmin } from '../../context/AdminAuth';
import { DEMO_MODE, DEMO_ADMIN } from '../../config/env';
import Logo from '../../components/Logo';
import { Button, Field } from '../../components/ui';

export default function AdminLogin() {
  const { user, ready } = useAdmin();
  const nav = useNavigate();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  if (ready && user) return <Navigate to="/admin" replace />;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api.signIn(email, password); nav('/admin', { replace: true }); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-navy-900 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-7 shadow-lift">
        <Logo />
        <div><h1 className="text-xl font-extrabold">Staff sign in</h1><p className="text-sm text-navy-600">Admin panel for MASTER IELTS staff.</p></div>
        {DEMO_MODE && <div className="rounded-xl bg-gold-400/25 p-3 text-xs text-amber-900">Demo mode. Sign in with <strong>{DEMO_ADMIN.email}</strong> / <strong>{DEMO_ADMIN.password}</strong>. These credentials only work in demo mode.</div>}
        <Field id="email" label="Email"><input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></Field>
        <Field id="password" label="Password"><input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></Field>
        {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
        <Button type="submit" className="w-full" loading={busy}><Lock className="h-4 w-4" />Sign in</Button>
      </form>
    </div>
  );
}
