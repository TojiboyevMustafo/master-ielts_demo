import { Link, useParams } from 'react-router-dom';
import { Clock, CalendarClock, BarChart3, Wallet } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { CourseIcon } from '../../components/CourseCard';
import { AsyncView, Card, EmptyState, Val } from '../../components/ui';

export default function CourseDetail() {
  const { id } = useParams();
  const state = useAsync(() => api.list('courses', { publicOnly: true }), []);
  return (
    <AsyncView state={state} emptyTitle="No courses are published yet">
      {(rows) => {
        const c = rows.find((r) => r.id === id);
        if (!c) return <EmptyState title="Course not found" text="It may have been unpublished." action={<Link to="/courses" className="btn btn-secondary">All courses</Link>} />;
        const rowsInfo = [
          [BarChart3, 'Target level', c.level], [Clock, 'Advertised duration', c.duration], [CalendarClock, 'Lesson format', c.format], [Wallet, 'Price', ''],
        ];
        return (
          <div className="space-y-4 pt-2">
            <Card className="p-6">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-900 text-white"><CourseIcon id={c.id} className="h-7 w-7" /></span>
              <h1 className="mt-4 text-2xl font-extrabold">{c.name}</h1>
              <p className="mt-2 text-navy-600">{c.description}</p>
            </Card>
            <Card className="divide-y divide-navy-100">
              {rowsInfo.map(([I, k, v]) => (
                <div key={k} className="flex items-start gap-3 p-4"><I className="mt-0.5 h-5 w-5 text-navy-400" /><div><p className="text-xs font-semibold text-navy-500">{k}</p><p className="font-semibold"><Val v={v} /></p></div></div>
              ))}
            </Card>
            <p className="text-xs text-navy-500">Durations are advertised by the center and may change. Ask the branch for the current schedule and price.</p>
            <Link to={`/apply?course=${c.id}`} className="btn btn-primary w-full">Apply for {c.name}</Link>
          </div>
        );
      }}
    </AsyncView>
  );
}
