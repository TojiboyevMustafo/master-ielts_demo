import { Globe, Send, Camera, PlayCircle, ExternalLink } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { DEMO_MODE } from '../../config/env';
import { Card, PageTitle } from '../../components/ui';
import { openExternal } from '../../utils/telegram';

export const LINKS = [
  { icon: Globe, label: 'Website', value: 'masterielts.uz', url: BRAND.website },
  { icon: Send, label: 'Telegram channel', value: '@ielts_masterielts', url: BRAND.telegram },
  { icon: Camera, label: 'Instagram', value: '@ielts_masterielts', url: BRAND.instagram },
  { icon: PlayCircle, label: 'YouTube', value: '@ieltsmasterielts', url: BRAND.youtube },
];
export function LinkList() {
  return (
    <Card className="divide-y divide-navy-100">
      {LINKS.map(({ icon: I, label, value, url }) => (
        <button key={label} type="button" onClick={() => openExternal(url)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-navy-50">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-100 text-navy-700"><I className="h-5 w-5" /></span>
          <span className="flex-1"><span className="block text-xs font-semibold text-navy-500">{label}</span><span className="font-semibold">{value}</span></span>
          <ExternalLink className="h-4 w-4 text-navy-300" />
        </button>
      ))}
    </Card>
  );
}

export default function About() {
  return (
    <>
      <PageTitle title="About the center" />
      <Card className="p-6"><p className="leading-relaxed text-navy-700">{BRAND.about}</p></Card>
      <h2 className="mb-3 mt-6 text-lg font-bold">Official channels</h2>
      <LinkList />
      {DEMO_MODE && <p className="mt-6 rounded-xl bg-gold-400/25 p-3 text-xs text-amber-900">Prototype notice: this Mini App is a demonstration and is not officially affiliated with MASTER IELTS until the center authorizes it.</p>}
    </>
  );
}
