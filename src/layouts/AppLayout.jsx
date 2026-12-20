import { NavLink, Outlet } from 'react-router-dom'
import { Home, BookOpen, Users, MapPin, FileText, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { haptic } from '../utils/telegram'
const tabs = [['/', Home, 'Home'], ['/courses', BookOpen, 'Courses'], ['/mentors', Users, 'Mentors'], ['/branches', MapPin, 'Branches'], ['/apply', FileText, 'Apply']]
export default function AppLayout() {
  const { isAdmin } = useAuth()
  return (<div className="mx-auto min-h-screen max-w-xl px-4 pb-28 pt-4">
    <p className="mb-3 text-xs text-navy-700">Unofficial demo prototype, not affiliated with MASTER IELTS until authorized.</p>
    <Outlet />
    <nav className="fixed inset-x-0 bottom-0 border-t border-navy-100 bg-white/95 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto flex max-w-xl justify-around py-2">
        {[...tabs, ...(isAdmin ? [['/admin', Shield, 'Admin']] : [])].map(([to, Icon, label]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => haptic()} className={({ isActive }) => `flex flex-col items-center gap-0.5 px-2 text-xs font-semibold ${isActive ? 'text-navy-900' : 'text-navy-700/60'}`}>
            <Icon size={20} />{label}</NavLink>))}
      </div></nav></div>)
}
