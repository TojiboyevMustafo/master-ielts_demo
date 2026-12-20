import { GraduationCap } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import CourseCard from '../../components/CourseCard';
import { AsyncView, PageTitle } from '../../components/ui';

export default function Courses() {
  const state = useAsync(() => api.list('courses', { publicOnly: true }), []);
  return (
    <>
      <PageTitle title="Courses" subtitle="Durations and formats are the center’s advertised descriptions, not guaranteed schedules." />
      <AsyncView state={state} emptyTitle="No courses are published yet" emptyText="Check back soon or contact the center.">
        {(rows) => <div className="space-y-4">{rows.map((c) => <CourseCard key={c.id} course={c} />)}</div>}
      </AsyncView>
    </>
  );
}
export { GraduationCap };
