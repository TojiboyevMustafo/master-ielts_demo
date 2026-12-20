import { useMemo, useState } from 'react';
import { Search, Phone } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { STATUSES } from '../../config/brand';
import { AsyncView, Badge, Button, Card, Modal } from '../../components/ui';
import { fmtDate, formatPhone } from '../../utils/format';

export const STATUS_TONE = { New: 'blue', Contacted: 'gold', Accepted: 'green', Rejected: 'red' };

export default function Applications() {
  const apps = useAsync(() => api.listApplications(), []);
  const courses = useAsync(() => api.list('courses'), []);
  const branches = useAsync(() => api.list('branches'), []);
  const [q, setQ] = useState(''); const [fc, setFc] = useState(''); const [fb, setFb] = useState(''); const [fs, setFs] = useState('');
  const [sel, setSel] = useState(null); const [busy, setBusy] = useState(''); const [err, setErr] = useState('');

  const rows = useMemo(() => {
    const text = q.trim().toLowerCase(); const digits = q.replace(/\D/g, '');
    return (apps.data || []).filter((a) =>
      (!text || a.fullName.toLowerCase().includes(text) || (digits.length > 1 && a.phone.replace(/\D/g, '').includes(digits))) &&
      (!fc || a.courseId === fc) && (!fb || a.branchId === fb) && (!fs || a.status === fs));
  }, [apps.data, q, fc, fb, fs]);

  async function setStatus(a, status) {
    setBusy(status); setErr('');
    try { await api.updateApplicationStatus(a.id, status); setSel({ ...a, status }); apps.reload(); }
    catch (e) { setErr(e.message || 'Could not change the status.'); } finally { setBusy(''); }
  }
  const sel_ = 'input !w-auto min-w-[9rem] flex-1 !py-2.5 text-sm';
  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold">Applications</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-[14rem] flex-[2]"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-navy-400" /><input aria-label="Search by name or phone" className="input !py-2.5 !pl-9 text-sm" placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select aria-label="Filter by course" className={sel_} value={fc} onChange={(e) => setFc(e.target.value)}><option value="">All courses</option>{(courses.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select aria-label="Filter by branch" className={sel_} value={fb} onChange={(e) => setFb(e.target.value)}><option value="">All branches</option>{(branches.data || []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
        <select aria-label="Filter by status" className={sel_} value={fs} onChange={(e) => setFs(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <AsyncView state={apps} emptyTitle="No applications yet" emptyText="They appear here as soon as someone submits the form.">
        {() => rows.length === 0 ? (
          <Card className="p-8 text-center text-sm text-navy-600">No applications match these filters.</Card>
        ) : (
          <Card className="divide-y divide-navy-100 overflow-hidden">
            <p className="px-4 py-2 text-xs text-navy-500" aria-live="polite">{rows.length} application{rows.length === 1 ? '' : 's'}</p>
            {rows.map((a) => (
              <button key={a.id} type="button" onClick={() => { setSel(a); setErr(''); }} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-left hover:bg-navy-50 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
                <span className="font-semibold">{a.fullName}{a.isDemo && <span className="ml-2 align-middle"><Badge tone="gold">Demo</Badge></span>}</span>
                <span className="order-3 col-span-2 text-sm text-navy-600 md:order-none md:col-span-1">{formatPhone(a.phone)}</span>
                <span className="order-4 col-span-2 text-sm text-navy-600 md:order-none md:col-span-1">{a.courseName} · {a.branchName}</span>
                <span className="order-5 col-span-2 text-xs text-navy-400 md:order-none md:col-span-1">{fmtDate(a.createdAt, true)}</span>
                <Badge tone={STATUS_TONE[a.status]}>{a.status}</Badge>
              </button>
            ))}
          </Card>
        )}
      </AsyncView>

      <Modal open={!!sel} title="Application details" onClose={() => setSel(null)}>
        {sel && (
          <div className="space-y-4">
            <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 text-sm">
              {[['Application ID', sel.appId], ['Full name', sel.fullName], ['Phone', formatPhone(sel.phone)], ['Course', sel.courseName], ['Branch', sel.branchName], ['Submitted', fmtDate(sel.createdAt, true)], ['Source', sel.isDemo ? 'Demo (browser only)' : 'Telegram Mini App']].map(([k, v]) => (
                <div key={k} className="contents"><dt className="font-semibold text-navy-500">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>
              ))}
            </dl>
            <a href={`tel:${sel.phone}`} className="btn btn-secondary w-full"><Phone className="h-4 w-4" />Call applicant</a>
            <div>
              <p className="label">Status</p>
              <div className="grid grid-cols-2 gap-2">
                {STATUSES.map((s) => <Button key={s} variant={sel.status === s ? 'primary' : 'secondary'} size="sm" loading={busy === s} disabled={!!busy || sel.status === s} onClick={() => setStatus(sel, s)} aria-pressed={sel.status === s}>{s}</Button>)}
              </div>
              {err && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{err}</p>}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
