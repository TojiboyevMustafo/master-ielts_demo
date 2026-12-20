import { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Inbox, GraduationCap, Users, MapPin, Megaphone, LogOut, Menu, ExternalLink } from 'lucide-react';
import { useAdmin } from '../context/AdminAuth';
import { api } from '../services/db';
import { DEMO_MODE } from '../config/env';
import Logo from '../components/Logo';
import { SkeletonList } from '../components/ui';

const ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }, { to: '/admin/applications', label: 'Applications', icon: Inbox },
  { to: '/admin/courses', label: 'Courses', icon: GraduationCap }, { to: '/admin/mentors', label: 'Mentors', icon: Users },
  { to: '/admin/branches', label: 'Branches', icon: MapPin }, { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
];

export default function AdminLayout() {
  const { user, ready } = useAdmin();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  if (!ready) return <div className="mx-auto max-w-xl p-6"><SkeletonList n={2} /></div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  return (
    <div className="min-h-screen lg:pl-64">
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 p-4 text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-2 py-3"><Logo light /></div>
        <nav aria-label="Admin" className="mt-4 flex-1 space-y-1">
          {ITEMS.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-white text-navy-900' : 'text-navy-200 hover:bg-white/10'}`}><I className="h-[18px] w-[18px]" />{label}</NavLink>
          ))}
        </nav>
        <a href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-navy-300 hover:bg-white/10"><ExternalLink className="h-4 w-4" />Open Mini App</a>
        <button type="button" onClick={async () => { await api.signOut(); nav('/admin/login'); }} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-navy-300 hover:bg-white/10"><LogOut className="h-4 w-4" /><span className="truncate">Sign out · {user.email}</span></button>
      </aside>
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-navy-50/90 px-4 py-3 backdrop-blur lg:hidden">
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-full p-2 hover:bg-navy-100"><Menu className="h-5 w-5" /></button><Logo />
      </header>
      {DEMO_MODE && <div className="bg-gold-400 py-1 text-center text-[11px] font-bold text-navy-950">Demo mode: data is stored only in this browser</div>}
      <main className="mx-auto max-w-5xl p-4 lg:p-8"><Outlet /></main>
    </div>
  );
}
