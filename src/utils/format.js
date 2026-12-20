export function formatPhone(p = '') {
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(p.replace(/\s/g, ''));
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}
export const fmtDate = (iso, time = false) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return time ? `${date}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : date;
};
export const initials = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
export const splitList = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean);
