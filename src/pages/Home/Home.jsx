import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Users, MapPin, Info, Phone, Megaphone, ChevronRight } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { tgUser } from '../../utils/telegram';
import { CourseIcon } from '../../components/CourseCard';
import { Card, DemoBadge, Val } from '../../components/ui';
import { fmtDate } from '../../utils/format';

const TILES = [
  { to: '/courses', icon: GraduationCap, label: 'Courses' }, { to: '/mentors', icon: Users, label: 'Mentors' },
  { to: '/branches', icon: MapPin, label: 'Branches' }, { to: '/about', icon: Info, label: 'About' },
  { to: '/contact', icon: Phone, label: 'Contact' }, { to: '/announcements', icon: Megaphone, label: 'News' },
];

export default function Home() {
  const courses = useAsync(() => api.list('courses', { publicOnly: true }), []);
  const news = useAsync(() => api.list('announcements', { publicOnly: true }), []);
  const first = tgUser()?.first_name; // display only, unverified
  const latest = (news.data || []).slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  return (
    <div className="space-y-6 pb-4">
      <section className="relative overflow-hidden rounded-3xl bg-navy-900 p-6 text-white shadow-lift">
        <p className="text-sm text-navy-200">{first ? `Hello, ${first}` : 'Welcome'}</p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-tight">Reach your IELTS band score with MASTER IELTS</h1>
        <p className="mt-3 max-w-sm text-sm text-navy-200">English and IELTS preparation in Tashkent. Pick a course and leave a request; the center will contact you.</p>
        <div className="mt-5 flex gap-2">
          <Link to="/apply" className="btn btn-light">Apply for a course</Link>
          <Link to="/courses" className="btn text-white ring-1 ring-white/30 hover:bg-white/10">View courses</Link>
        </div>
        <div className="mt-7 flex items-end gap-1.5" aria-hidden>
          {[4, 5, 6, 7, 8, 9].map((b) => (
            <div key={b} className="flex flex-1 flex-col items-center gap-1">
              <div className={`w-full rounded-t-md ${b === 9 ? 'bg-gold-400' : 'bg-white/20'}`} style={{ height: `${b * 5}px` }} />
              <span className={`text-[10px] font-bold ${b === 9 ? 'text-gold-400' : 'text-navy-300'}`}>{b}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        {TILES.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="card flex flex-col items-center gap-2 px-2 py-4 text-sm font-semibold text-navy-800 transition active:scale-95">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-100 text-navy-700"><Icon className="h-5 w-5" /></span>{label}
          </Link>
        ))}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Courses</h2><Link to="/courses" className="flex items-center text-sm font-semibold text-navy-600">All<ChevronRight className="h-4 w-4" /></Link></div>
        {courses.loading && !courses.data ? <div className="card h-24 animate-pulse" /> : courses.error ? <p className="text-sm text-red-600">{courses.error}</p> : (
          <div className="space-y-2">
            {(courses.data || []).slice(0, 3).map((c) => (
              <Link key={c.id} to={`/courses/${c.id}`}>
                <Card className="flex items-center gap-3 p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-900 text-white"><CourseIcon id={c.id} /></span>
                  <div className="min-w-0 flex-1"><p className="font-bold">{c.name}</p><p className="truncate text-xs text-navy-600"><Val v={c.duration} /></p></div>
                  <ArrowRight className="h-4 w-4 text-navy-400" />
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {latest && (
        <Link to="/announcements" className="block">
          <Card className="p-5">
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-bold text-navy-700"><Megaphone className="h-4 w-4" />Latest announcement</span>{latest.demo && <DemoBadge />}</div>
            <p className="mt-2 font-bold">{latest.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-navy-600">{latest.body}</p>
            <p className="mt-2 text-xs text-navy-400">{fmtDate(latest.createdAt)}</p>
          </Card>
        </Link>
      )}
    </div>
  );
}
