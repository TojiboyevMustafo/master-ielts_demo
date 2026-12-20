import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { DEMO_MODE, REQUIRE_TELEGRAM, BOT_USERNAME } from '../../config/env';
import { getInitData, haptic, isTelegram } from '../../utils/telegram';
import { normalizeName, toE164, validateApplication } from '../../utils/validation';
import { formatPhone } from '../../utils/format';
import { Button, Card, ErrorState, Field, PageTitle, SkeletonList } from '../../components/ui';

const EMPTY = { fullName: '', digits: '', courseId: '', branchId: '' };

export default function Apply() {
  const [params] = useSearchParams();
  const courses = useAsync(() => api.list('courses', { publicOnly: true }), []);
  const branches = useAsync(() => api.list('branches', { publicOnly: true }), []);
  const [v, setV] = useState({ ...EMPTY, courseId: params.get('course') || '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(null);
  const lock = useRef(false); // blocks double taps while a request is in flight

  // Drop a preselected course that is not (or no longer) published.
  useEffect(() => {
    if (courses.data && v.courseId && !courses.data.some((c) => c.id === v.courseId)) setV((p) => ({ ...p, courseId: '' }));
  }, [courses.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, val) => { setV((p) => ({ ...p, [k]: val })); setErrors((p) => ({ ...p, [k]: undefined })); };
  const onPhone = (e) => {
    let d = e.target.value.replace(/\D/g, '');
    if (d.length > 9 && d.startsWith('998')) d = d.slice(3); // pasted full number
    set('digits', d.slice(0, 9));
  };

  const blocked = !DEMO_MODE && REQUIRE_TELEGRAM && !isTelegram;

  async function submit(e) {
    e.preventDefault();
    if (lock.current) return;
    const errs = validateApplication(v);
    setErrors(errs);
    if (Object.keys(errs).length) { haptic.error(); return; }
    lock.current = true; setSubmitting(true); setFormError('');
    try {
      const res = await api.submitApplication({ fullName: normalizeName(v.fullName), phone: toE164(v.digits), courseId: v.courseId, branchId: v.branchId, initData: getInitData() });
      haptic.success();
      setDone({ ...res, phone: toE164(v.digits) });
    } catch (err) {
      haptic.error();
      setFormError(err.message || 'Your application was not saved. Please try again.');
    } finally { lock.current = false; setSubmitting(false); }
  }

  if (done) {
    return (
      <div className="animate-pop-in pt-6">
        <Card className="p-7 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-9 w-9" /></span>
          <h1 className="mt-4 text-2xl font-extrabold">{done.duplicate ? 'You already applied' : 'Application received'}</h1>
          <p className="mt-2 text-sm text-navy-600">
            {done.duplicate ? 'We already have an application with these details from the last 24 hours.' : 'The center will contact you on'} <strong className="whitespace-nowrap">{formatPhone(done.phone)}</strong>.
          </p>
          <div className="mt-5 rounded-xl bg-navy-50 p-3"><p className="text-xs text-navy-500">Application ID</p><p className="font-mono text-lg font-bold tracking-wide">{done.appId}</p></div>
          {done.demo && <p className="mt-4 rounded-xl bg-gold-400/25 p-3 text-xs text-amber-900">Demo mode: this was saved only in your browser and was not sent to the center. You can see it in the demo admin panel.</p>}
          <div className="mt-6 flex gap-2">
            <Link to="/" className="btn btn-secondary flex-1">Home</Link>
            <Button className="flex-1" onClick={() => { setDone(null); setV({ ...EMPTY }); }}>New application</Button>
          </div>
        </Card>
      </div>
    );
  }

  const loading = (courses.loading && !courses.data) || (branches.loading && !branches.data);
  const loadError = courses.error || branches.error;
  const unavailable = courses.data && branches.data && (!courses.data.length || !branches.data.length);

  return (
    <>
      <PageTitle title="Apply for a course" subtitle="Leave your details and the center will get in touch." />
      {loading ? <SkeletonList n={2} />
        : loadError ? <ErrorState message={loadError} onRetry={() => { courses.reload(); branches.reload(); }} />
        : unavailable ? <ErrorState message="Applications are temporarily unavailable: no courses or branches are published right now." onRetry={() => { courses.reload(); branches.reload(); }} />
        : (
          <form onSubmit={submit} noValidate className="space-y-4">
            {blocked && (
              <div className="flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200"><Send className="mt-0.5 h-5 w-5 shrink-0" /><p>Applications can only be sent from inside Telegram. Open <strong>@{BOT_USERNAME}</strong> and tap the Mini App button.</p></div>
            )}
            <Field id="fullName" label="Full name" error={errors.fullName}>
              <input id="fullName" className="input" autoComplete="name" value={v.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="e.g. Aziza Karimova" maxLength={80} />
            </Field>
            <Field id="phone" label="Phone number" error={errors.digits} hint="9 digits after +998">
              <div className="flex overflow-hidden rounded-xl bg-white ring-1 ring-navy-200 focus-within:ring-2 focus-within:ring-navy-600">
                <span className="select-none bg-navy-100 px-4 py-3 text-[15px] font-bold text-navy-800" aria-hidden>+998</span>
                <input id="phone" className="w-full border-0 bg-transparent px-3 py-3 text-[15px] tracking-wide outline-none" inputMode="numeric" autoComplete="tel-national" value={v.digits} onChange={onPhone} placeholder="901234567" maxLength={13} aria-label="Phone number, 9 digits after +998" />
              </div>
            </Field>
            <Field id="course" label="Course" error={errors.courseId}>
              <select id="course" className="input" value={v.courseId} onChange={(e) => set('courseId', e.target.value)}>
                <option value="">Select a course</option>
                {courses.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field id="branch" label="Branch" error={errors.branchId}>
              <select id="branch" className="input" value={v.branchId} onChange={(e) => set('branchId', e.target.value)}>
                <option value="">Select a branch</option>
                {branches.data.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </Field>
            {formError && <div role="alert" className="flex gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><p>{formError}</p></div>}
            <Button type="submit" className="w-full py-3.5" loading={submitting} disabled={blocked}>{submitting ? 'Sending…' : 'Submit application'}</Button>
          </form>
        )}
    </>
  );
}
