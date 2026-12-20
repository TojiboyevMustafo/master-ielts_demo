import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { AsyncView, Card, DemoBadge, PageTitle, Val } from '../../components/ui';
import { initials, splitList } from '../../utils/format';

export default function Mentors() {
  const state = useAsync(() => api.list('mentors', { publicOnly: true }), []);
  return (
    <>
      <PageTitle title="Mentors" subtitle="The teachers listed on the official MASTER IELTS website." />
      <AsyncView state={state} emptyTitle="No mentors are published yet">
        {(rows) => (
          <div className="space-y-4">
            {rows.map((m) => {
              const subjects = splitList(m.subjects).filter((s) => s !== 'To be confirmed');
              return (
                <Card key={m.id} className="p-5">
                  <div className="flex items-center gap-4">
                    {m.photoUrl
                      ? <img src={m.photoUrl} alt={m.name} className="h-16 w-16 rounded-2xl object-cover" loading="lazy" />
                      : <span className="grid h-16 w-16 place-items-center rounded-2xl bg-navy-900 font-display text-lg font-bold text-white" aria-hidden>{initials(m.name)}</span>}
                    <div className="min-w-0"><h3 className="text-lg font-bold leading-tight">{m.name}</h3><p className="text-sm text-navy-600">{m.role || 'Mentor'}</p></div>
                  </div>
                  {m.bio && <p className="mt-4 text-sm text-navy-700">{m.bio}</p>}
                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex gap-2"><dt className="w-24 shrink-0 font-semibold text-navy-500">Subjects</dt><dd>{subjects.length ? subjects.join(', ') : <Val v="" />}</dd></div>
                    <div className="flex gap-2"><dt className="w-24 shrink-0 font-semibold text-navy-500">Experience</dt><dd><Val v={m.experience} /></dd></div>
                  </dl>
                  {m.demo && <div className="mt-3"><DemoBadge /></div>}
                </Card>
              );
            })}
          </div>
        )}
      </AsyncView>
    </>
  );
}
