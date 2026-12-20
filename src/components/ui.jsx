import { useEffect } from 'react';
import { Loader2, AlertTriangle, Inbox, X, RefreshCw } from 'lucide-react';

export const cx = (...a) => a.filter(Boolean).join(' ');

export function Button({ variant = 'primary', size, loading, disabled, className, children, ...rest }) {
  return (
    <button type="button" {...rest} disabled={disabled || loading} className={cx('btn', `btn-${variant}`, size === 'sm' && 'btn-sm', className)}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

const TONES = {
  navy: 'bg-navy-100 text-navy-800', gold: 'bg-gold-400/30 text-amber-900', green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-red-100 text-red-700', blue: 'bg-sky-100 text-sky-800', slate: 'bg-slate-100 text-slate-600',
};
export const Badge = ({ tone = 'navy', className, children }) => (
  <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold', TONES[tone], className)}>{children}</span>
);
export const DemoBadge = () => <Badge tone="gold">Demo content</Badge>;

/** Shows the value, or an explicit "To be confirmed" marker when it is missing/unconfirmed. */
export function Val({ v }) {
  return v && v !== 'To be confirmed' ? <>{v}</> : <span className="italic text-navy-400">To be confirmed</span>;
}

export const Card = ({ className, children, ...p }) => <div {...p} className={cx('card', className)}>{children}</div>;

export function PageTitle({ title, subtitle }) {
  return (
    <div className="pb-4 pt-2">
      <h1 className="text-2xl font-extrabold text-navy-900">{title}</h1>
      {subtitle && <p className="mt-1 max-w-md text-sm text-navy-600">{subtitle}</p>}
    </div>
  );
}

export function SkeletonList({ n = 3 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="card animate-pulse p-5">
          <div className="h-4 w-1/3 rounded bg-navy-100" /><div className="mt-3 h-3 w-full rounded bg-navy-100" /><div className="mt-2 h-3 w-2/3 rounded bg-navy-100" />
        </div>
      ))}
    </div>
  );
}
export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-navy-100 text-navy-600"><Icon className="h-6 w-6" /></span>
      <p className="font-display font-bold text-navy-900">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-navy-600">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="card flex flex-col items-center px-6 py-10 text-center">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-red-100 text-red-600"><AlertTriangle className="h-6 w-6" /></span>
      <p className="font-display font-bold text-navy-900">Could not load this page</p>
      <p className="mt-1 max-w-xs text-sm text-navy-600">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}><RefreshCw className="h-4 w-4" />Try again</Button>}
    </div>
  );
}
/** Handles loading / error / empty for a useAsync() state; renders children(data) otherwise. */
export function AsyncView({ state, emptyTitle = 'Nothing here yet', emptyText, emptyAction, skeleton = 3, children }) {
  const { data, loading, error, reload } = state;
  if (loading && !data) return <SkeletonList n={skeleton} />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (Array.isArray(data) && data.length === 0) return <EmptyState title={emptyTitle} text={emptyText} action={emptyAction} />;
  return children(data);
}

export function Modal({ open, title, onClose, children, wide }) {
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className={cx('relative max-h-[92vh] w-full animate-pop-in overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift sm:rounded-3xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-navy-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-navy-600 hover:bg-navy-100"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-navy-500">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
