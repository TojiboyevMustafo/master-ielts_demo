import { Link } from 'react-router-dom';
import { Info, Phone, Megaphone, ShieldCheck, ChevronRight } from 'lucide-react';
import { Card, PageTitle } from '../../components/ui';
import { DEMO_MODE, BOT_USERNAME } from '../../config/env';

export default function More() {
  const items = [
    { to: '/about', icon: Info, label: 'About the center' }, { to: '/contact', icon: Phone, label: 'Contact information' }, { to: '/announcements', icon: Megaphone, label: 'Announcements' },
    ...(DEMO_MODE ? [{ to: '/admin', icon: ShieldCheck, label: 'Admin panel (demo)' }] : []),
  ];
  return (
    <>
      <PageTitle title="More" />
      <Card className="divide-y divide-navy-100">
        {items.map(({ to, icon: I, label }) => (
          <Link key={to} to={to} className="flex items-center gap-3 p-4 hover:bg-navy-50"><I className="h-5 w-5 text-navy-500" /><span className="flex-1 font-semibold">{label}</span><ChevronRight className="h-4 w-4 text-navy-300" /></Link>
        ))}
      </Card>
      <p className="mt-6 text-center text-xs text-navy-400">Telegram bot: @{BOT_USERNAME}</p>
    </>
  );
}
