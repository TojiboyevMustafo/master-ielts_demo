import { Megaphone } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { AsyncView, Card, DemoBadge, PageTitle } from '../../components/ui';
import { fmtDate } from '../../utils/format';

export default function Announcements() {
  const state = useAsync(async () => (await api.list('announcements', { publicOnly: true })).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)), []);
  return (
    <>
      <PageTitle title="Announcements" />
      <AsyncView state={state} emptyTitle="No announcements right now" emptyText="New announcements from the center will appear here.">
        {(rows) => (
          <div className="space-y-3">
            {rows.map((a) => (
              <Card key={a.id} className="p-5">
                <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold text-navy-500"><Megaphone className="h-4 w-4" />{fmtDate(a.createdAt)}</span>{a.demo && <DemoBadge />}</div>
                <h3 className="mt-2 text-lg font-bold">{a.title}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-navy-700">{a.body}</p>
              </Card>
            ))}
          </div>
        )}
      </AsyncView>
    </>
  );
}
