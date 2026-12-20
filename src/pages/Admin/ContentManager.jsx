import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload } from 'lucide-react';
import { api } from '../../services/db';
import { useAsync } from '../../hooks/useAsync';
import { AsyncView, Badge, Button, Card, Field, Modal } from '../../components/ui';
import { initials } from '../../utils/format';

function ItemForm({ cfg, row, onClose, onSaved }) {
  const [v, setV] = useState(() => ({ [cfg.flag]: true, ...(row || {}) }));
  const [errors, setErrors] = useState({}); const [busy, setBusy] = useState(false); const [up, setUp] = useState(false); const [err, setErr] = useState('');
  const set = (k, val) => { setV((p) => ({ ...p, [k]: val })); setErrors((p) => ({ ...p, [k]: undefined })); };

  function validate() {
    const e = {};
    for (const f of cfg.fields) {
      const val = String(v[f.key] ?? '').trim();
      if (f.required && !val) e[f.key] = 'This field is required.';
      else if (f.type === 'url' && val && !/^https?:\/\/\S+$/i.test(val)) e[f.key] = 'Enter a full link starting with https://';
      else if (f.type === 'tel' && val && !/^\+?[\d\s()-]{7,20}$/.test(val)) e[f.key] = 'Enter a valid phone number.';
      else if (f.type === 'number' && val && Number.isNaN(Number(val))) e[f.key] = 'Enter a number.';
    }
    return e;
  }
  async function submit(ev) {
    ev.preventDefault();
    const e = validate(); setErrors(e); if (Object.keys(e).length) return;
    setBusy(true); setErr('');
    const data = {};
    cfg.fields.forEach((f) => {
      const x = v[f.key];
      data[f.key] = f.type === 'boolean' ? !!x : f.type === 'number' ? (x === '' || x == null ? null : Number(x)) : f.type === 'tel' ? String(x ?? '').replace(/[\s()-]/g, '') : String(x ?? '').trim();
    });
    data[cfg.flag] = !!v[cfg.flag];
    if (data.order == null) delete data.order;
    try { await api.save(cfg.col, row?.id || null, data); onSaved(); } catch (x) { setErr(x.message || 'Could not save.'); } finally { setBusy(false); }
  }
  async function pick(f, file) {
    if (!file) return;
    setUp(true); setErr('');
    try { set(f.key, await api.uploadImage(file)); } catch (x) { setErr(x.message); } finally { setUp(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {cfg.fields.map((f) => {
        const id = `f-${f.key}`;
        if (f.type === 'boolean') return <label key={f.key} className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 rounded accent-navy-900" checked={!!v[f.key]} onChange={(e) => set(f.key, e.target.checked)} />{f.label}</label>;
        return (
          <Field key={f.key} id={id} label={f.label + (f.required ? ' *' : '')} error={errors[f.key]} hint={f.hint}>
            {f.type === 'textarea' ? <textarea id={id} rows={4} className="input" value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              : f.type === 'image' ? (
                <div className="flex items-center gap-3">
                  {v[f.key] ? <img src={v[f.key]} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-xl bg-navy-100 text-navy-400"><Upload className="h-5 w-5" /></span>}
                  <input id={id} type="file" accept="image/*" className="text-sm" onChange={(e) => pick(f, e.target.files?.[0])} />
                  {up && <span className="text-xs text-navy-500">Uploading…</span>}
                  {v[f.key] && !up && <button type="button" className="text-xs font-semibold text-red-600" onClick={() => set(f.key, '')}>Remove</button>}
                </div>
              ) : <input id={id} className="input" type={f.type === 'number' ? 'number' : f.type || 'text'} value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />}
          </Field>
        );
      })}
      <label className="flex items-center gap-3 rounded-xl bg-navy-50 p-3 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-navy-900" checked={!!v[cfg.flag]} onChange={(e) => set(cfg.flag, e.target.checked)} />{cfg.onLabel} (visible in the Mini App)</label>
      {err && <p role="alert" className="text-sm font-semibold text-red-600">{err}</p>}
      <div className="flex gap-2"><Button variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button><Button type="submit" className="flex-1" loading={busy} disabled={up}>Save</Button></div>
    </form>
  );
}

export default function ContentManager({ cfg }) {
  const state = useAsync(() => api.list(cfg.col), [cfg.col]);
  const [editing, setEditing] = useState(null); // null | {} (new) | row
  const [del, setDel] = useState(null); const [busy, setBusy] = useState(''); const [err, setErr] = useState('');
  const done = () => { setEditing(null); state.reload(); };
  async function toggle(r) { setBusy(r.id); setErr(''); try { await api.save(cfg.col, r.id, { [cfg.flag]: !r[cfg.flag] }); state.reload(); } catch (e) { setErr(e.message); } finally { setBusy(''); } }
  async function confirmDelete() { setBusy('del'); setErr(''); try { await api.remove(cfg.col, del.id); setDel(null); state.reload(); } catch (e) { setErr(e.message || 'Could not delete.'); } finally { setBusy(''); } }

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{cfg.title}</h1>
        <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" />Add {cfg.singular}</Button>
      </div>
      {err && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{err}</p>}
      <AsyncView state={state} emptyTitle={`No ${cfg.title.toLowerCase()} yet`} emptyText={`Add your first ${cfg.singular} to show it in the Mini App.`}>
        {(rows) => (
          <div className="space-y-3">
            {rows.map((r) => {
              const d = cfg.row(r); const on = r[cfg.flag] === true;
              return (
                <Card key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                  {'image' in d && (d.image ? <img src={d.image} alt="" className="h-12 w-12 rounded-xl object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy-900 text-sm font-bold text-white">{initials(d.title)}</span>)}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{d.title}</p>
                    {d.sub && <p className="truncate text-sm text-navy-600">{d.sub}</p>}
                    <div className="mt-1 flex gap-1.5"><Badge tone={on ? 'green' : 'slate'}>{on ? cfg.onLabel : cfg.offLabel}</Badge>{d.demo && <Badge tone="gold">Demo</Badge>}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <Button variant="secondary" size="sm" loading={busy === r.id} onClick={() => toggle(r)} aria-label={`${on ? 'Hide' : 'Show'} ${d.title}`}>{on ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}{on ? 'Hide' : 'Show'}</Button>
                    <Button variant="secondary" size="sm" onClick={() => setEditing(r)} aria-label={`Edit ${d.title}`}><Pencil className="h-4 w-4" />Edit</Button>
                    <Button variant="ghost" size="sm" className="!text-red-600" onClick={() => setDel(r)} aria-label={`Delete ${d.title}`}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </AsyncView>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${cfg.singular}` : `Add ${cfg.singular}`} wide>
        {editing && <ItemForm cfg={cfg} row={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={done} />}
      </Modal>
      <Modal open={!!del} onClose={() => setDel(null)} title={`Delete ${cfg.singular}?`}>
        <p className="text-sm text-navy-700">“{del && cfg.row(del).title}” will be removed permanently. To keep it but hide it from the Mini App, use Hide instead.</p>
        <div className="mt-5 flex gap-2"><Button variant="secondary" className="flex-1" onClick={() => setDel(null)}>Cancel</Button><Button variant="danger" className="flex-1" loading={busy === 'del'} onClick={confirmDelete}>Delete</Button></div>
      </Modal>
    </>
  );
}
