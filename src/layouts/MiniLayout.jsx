import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, Menu, Home, GraduationCap, Users, MapPin, FileText } from 'lucide-react';
import Logo from '../components/Logo';
import useTelegramBackButton from '../hooks/useTelegramBackButton';
import { DEMO_MODE } from '../config/env';
import { isTelegram, haptic } from '../utils/telegram';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/courses', label: 'Courses', icon: GraduationCap },
  { to: '/mentors', label: 'Mentors', icon: Users },
  { to: '/branches', label: 'Branches', icon: MapPin },
  { to: '/apply', label: 'Apply', icon: FileText },
];

export default function MiniLayout() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  useTelegramBackButton();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const root = pathname === '/';
  return (
    <div className="mx-auto min-h-screen max-w-xl pb-28">
      {DEMO_MODE && <div className="bg-gold-400 py-1 text-center text-[11px] font-bold text-navy-950">Demo mode: sample data, nothing is sent to the center</div>}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-50/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-1">
          {!root && !isTelegram && <button type="button" aria-label="Back" onClick={() => nav(-1)} className="-ml-2 rounded-full p-2 text-navy-700 hover:bg-navy-100"><ChevronLeft className="h-5 w-5" /></button>}
          <Link to="/" aria-label="MASTER IELTS home"><Logo /></Link>
        </div>
        <Link to="/more" aria-label="More" className="rounded-full p-2 text-navy-700 hover:bg-navy-100"><Menu className="h-5 w-5" /></Link>
      </header>
      <main className="px-4"><Outlet /></main>
      <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-navy-100 bg-white/95 backdrop-blur">
        <ul className="mx-auto flex max-w-xl justify-around px-2 pt-1.5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} onClick={haptic.tap}
                className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${isActive ? 'text-navy-900' : 'text-navy-400 hover:text-navy-700'}`}>
                {({ isActive }) => (<><span className={`grid h-7 w-12 place-items-center rounded-full transition ${isActive ? 'bg-navy-900 text-white' : ''}`}><Icon className="h-[18px] w-[18px]" /></span>{label}</>)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
