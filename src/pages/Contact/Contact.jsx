import { Phone } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { AsyncView, Card, PageTitle } from '../../components/ui';
import { LinkList } from '../About/About';
import { formatPhone } from '../../utils/format';

export default function Contact() {
  const state = useAsync(() => api.list('branches', { publicOnly: true }), []);
  return (
    <>
      <PageTitle title="Contact" subtitle="Call the branch closest to you." />
      <AsyncView state={state} emptyTitle="No branch phone numbers yet" skeleton={2}>
        {(rows) => (
          <Card className="divide-y divide-navy-100">
            {rows.map((b) => (
              <a key={b.id} href={`tel:${b.phone}`} className="flex items-center gap-3 p-4 hover:bg-navy-50">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-900 text-white"><Phone className="h-5 w-5" /></span>
                <span><span className="block text-xs font-semibold text-navy-500">{b.name}</span><span className="font-bold">{formatPhone(b.phone)}</span></span>
              </a>
            ))}
          </Card>
        )}
      </AsyncView>
      <h2 className="mb-3 mt-6 text-lg font-bold">Online</h2>
      <LinkList />
    </>
  );
}
