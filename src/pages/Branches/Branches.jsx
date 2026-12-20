import { Phone, MapPin, Clock, Navigation } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { AsyncView, Button, Card, PageTitle, Val } from '../../components/ui';
import { formatPhone } from '../../utils/format';
import { openExternal } from '../../utils/telegram';

export default function Branches() {
  const state = useAsync(() => api.list('branches', { publicOnly: true }), []);
  return (
    <>
      <PageTitle title="Branches" subtitle="Addresses and opening hours are shown once the center confirms them." />
      <AsyncView state={state} emptyTitle="No branches are available yet">
        {(rows) => (
          <div className="space-y-4">
            {rows.map((b) => (
              <Card key={b.id} className="p-5">
                <h3 className="text-lg font-bold">{b.name}</h3>
                <dl className="mt-3 space-y-2 text-sm text-navy-700">
                  <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-navy-400" /><dt className="sr-only">Phone</dt><dd className="font-semibold">{formatPhone(b.phone)}</dd></div>
                  <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-navy-400" /><dt className="sr-only">Address</dt><dd><Val v={b.address} /></dd></div>
                  <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-navy-400" /><dt className="sr-only">Opening hours</dt><dd><Val v={b.hours} /></dd></div>
                </dl>
                <div className="mt-4 flex gap-2">
                  <a href={`tel:${b.phone}`} className="btn btn-primary flex-1"><Phone className="h-4 w-4" />Call</a>
                  <Button variant="secondary" className="flex-1" disabled={!b.mapUrl} onClick={() => openExternal(b.mapUrl)}><Navigation className="h-4 w-4" />{b.mapUrl ? 'Open map' : 'Map: to be confirmed'}</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </AsyncView>
    </>
  );
}
