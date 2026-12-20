import { Link } from 'react-router-dom';
import { Inbox, Sparkles, PhoneCall, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { AsyncView, Card, Badge, EmptyState } from '../../components/ui';
import { fmtDate, formatPhone } from '../../utils/format';
import { STATUS_TONE } from './Applications';

export default function Dashboard() {
  const state = useAsync(() => api.listApplications(), []);
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">Dashboard</h1>
      <AsyncView state={{ ...state, data: state.data }} emptyTitle="No applications yet" emptyText="New applications appear here as soon as someone submits the form." >
        {(apps) => {
          const n = (s) => apps.filter((a) => a.status === s).length;
          const cards = [
            ['Total applications', apps.length, Inbox, 'bg-navy-900 text-white'], ['New', n('New'), Sparkles, 'bg-sky-100 text-sky-800'],
            ['Contacted', n('Contacted'), PhoneCall, 'bg-gold-400/30 text-amber-900'], ['Accepted', n('Accepted'), CheckCircle2, 'bg-emerald-100 text-emerald-800'], ['Rejected', n('Rejected'), XCircle, 'bg-red-100 text-red-700'],
          ];
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                {cards.map(([label, val, I, tone], i) => (
                  <Card key={label} className={`p-4 ${i === 0 ? 'col-span-2 lg:col-span-1' : ''}`}>
                    <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><I className="h-5 w-5" /></span>
                    <p className="mt-3 font-display text-3xl font-extrabold">{val}</p><p className="text-sm text-navy-600">{label}</p>
                  </Card>
                ))}
              </div>
              <Card className="p-5">
                <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Latest applications</h2><Link to="/admin/applications" className="text-sm font-semibold text-navy-600">View all</Link></div>
                <ul className="divide-y divide-navy-100">
                  {apps.slice(0, 5).map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <div className="min-w-0"><p className="truncate font-semibold">{a.fullName}</p><p className="truncate text-xs text-navy-500">{a.courseName} · {a.branchName} · {formatPhone(a.phone)}</p></div>
                      <div className="shrink-0 text-right"><Badge tone={STATUS_TONE[a.status]}>{a.status}</Badge><p className="mt-1 text-[11px] text-navy-400">{fmtDate(a.createdAt)}</p></div>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          );
        }}
      </AsyncView>
    </>
  );
}
export { EmptyState };
