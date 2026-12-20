import { Link } from 'react-router-dom';
import { BookOpen, Zap, Rocket, Award, Briefcase, GraduationCap, Clock, CalendarClock, BarChart3 } from 'lucide-react';
import { Badge, Button, Card, Val } from './ui';

const ICONS = { 'ielts-standard': BookOpen, 'ielts-intensive': Zap, 'ielts-pro': Rocket, 'cefr-c1': Award, 'business-speaking': Briefcase };
export const CourseIcon = ({ id, className = 'h-5 w-5' }) => { const I = ICONS[id] || GraduationCap; return <I className={className} />; };

export default function CourseCard({ course: c }) {
  return (
    <Card className="p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-white"><CourseIcon id={c.id} /></span>
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-navy-900">{c.name}</h3>
          <p className="mt-1 text-sm text-navy-600">{c.description}</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-2 text-sm text-navy-700">
        <div className="flex items-center gap-2"><BarChart3 className="h-4 w-4 shrink-0 text-navy-400" /><dt className="sr-only">Level</dt><dd><Val v={c.level} /></dd></div>
        <div className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-navy-400" /><dt className="sr-only">Advertised duration</dt><dd><Val v={c.duration} /></dd></div>
        <div className="flex items-center gap-2"><CalendarClock className="h-4 w-4 shrink-0 text-navy-400" /><dt className="sr-only">Lesson format</dt><dd><Val v={c.format} /></dd></div>
      </dl>
      <div className="mt-4 flex gap-2">
        <Link to={`/courses/${c.id}`} className="flex-1"><Button variant="secondary" className="w-full">Details</Button></Link>
        <Link to={`/apply?course=${c.id}`} className="flex-1"><Button className="w-full">Apply</Button></Link>
      </div>
    </Card>
  );
}
export { Badge };
