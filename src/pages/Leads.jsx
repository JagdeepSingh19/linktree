import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { toast } from '../components/Toast.jsx';

const when = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// Make the contact clickable: email, or phone/WhatsApp
function contactHref(c) {
  if (/@/.test(c)) return `mailto:${c}`;
  const digits = c.replace(/\D/g, '');
  return digits.length >= 10 ? `tel:${c.replace(/[^\d+]/g, '')}` : null;
}

export default function Leads() {
  const [leads, setLeads] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');

  useEffect(() => { api('/enquiries').then((d) => setLeads(d.enquiries)).catch((e) => toast(e.message, 'error')); }, []);

  const counts = useMemo(() => {
    const all = leads || [];
    return { all: all.length, pending: all.filter((l) => !l.attended).length, done: all.filter((l) => l.attended).length };
  }, [leads]);

  const shown = useMemo(() => (leads || [])
    .filter((l) => (filter === 'all' ? true : filter === 'done' ? l.attended : !l.attended))
    .filter((l) => !search || `${l.name} ${l.contact} ${l.message}`.toLowerCase().includes(search.toLowerCase())), [leads, filter, search]);

  const update = async (lead, changes) => {
    setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, ...changes } : l)));
    try {
      const d = await api(`/enquiries/${lead.id}`, { method: 'PATCH', body: changes });
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? d.enquiry : l)));
      window.dispatchEvent(new Event('leads-changed'));
      if ('attended' in changes) toast(changes.attended ? `${lead.name} marked as attended` : `${lead.name} moved back to not attended`);
    } catch (err) { toast(err.message, 'error'); }
  };

  const remove = async (lead) => {
    if (!window.confirm(`Delete the enquiry from ${lead.name}?`)) return;
    try {
      await api(`/enquiries/${lead.id}`, { method: 'DELETE' });
      setLeads((ls) => ls.filter((l) => l.id !== lead.id));
      window.dispatchEvent(new Event('leads-changed'));
    } catch (err) { toast(err.message, 'error'); }
  };

  const downloadCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Name', 'Contact', 'Message', 'Received', 'Attended', 'Note']]
      .concat((leads || []).map((l) => [l.name, l.contact, l.message, when(l.created_at), l.attended ? 'Yes' : 'No', l.note]));
    const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'linktree-leads.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (!leads) return <div className="page-loading">Loading…</div>;

  return (
    <div className="narrow">
      <div className="page-head">
        <h1>Leads</h1>
        {leads.length > 0 && <button className="btn btn-ghost btn-sm" onClick={downloadCsv}>Download CSV</button>}
      </div>
      <p className="muted lead-intro">People who sent an enquiry from your page. Tick a lead once you have replied to them.</p>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter leads">
          {[['pending', 'Not attended', counts.pending], ['done', 'Attended', counts.done], ['all', 'All', counts.all]].map(([id, label, n]) => (
            <button key={id} role="tab" aria-selected={filter === id} className={`tab ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id)}>
              {label} <span className="tab-count">{n}</span>
            </button>
          ))}
        </div>
        <input className="search" type="search" placeholder="Search name, contact or message" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search leads" />
      </div>

      {shown.length === 0 ? (
        <p className="empty panel">
          {leads.length === 0
            ? 'No enquiries yet. Make sure "Show an enquiry form" is on in your profile, then share your page.'
            : filter === 'pending' ? 'Everyone has been attended to. Nice work.' : 'No leads match this view.'}
        </p>
      ) : (
        <ul className="leads">
          {shown.map((l) => {
            const href = contactHref(l.contact);
            return (
              <li key={l.id} className={`lead ${l.attended ? 'is-done' : ''}`}>
                <label className="tick">
                  <input type="checkbox" checked={l.attended} onChange={(e) => update(l, { attended: e.target.checked })} />
                  <span className="tick-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  <span className="sr-only">Mark {l.name} as attended</span>
                </label>
                <div className="lead-body">
                  <div className="lead-top">
                    <strong>{l.name}</strong>
                    {href ? <a href={href}>{l.contact}</a> : <span>{l.contact}</span>}
                    <time className="muted" dateTime={l.created_at}>{when(l.created_at)}</time>
                  </div>
                  <p className="lead-msg">{l.message}</p>
                  <div className="lead-foot">
                    <input className="note" placeholder="Add a note, e.g. called on Monday" defaultValue={l.note} maxLength={300}
                      onBlur={(e) => e.target.value !== l.note && update(l, { note: e.target.value })} aria-label={`Note for ${l.name}`} />
                    <span className={`status ${l.attended ? 'status-done' : 'status-pending'}`}>
                      {l.attended ? `Attended ${l.attended_at ? when(l.attended_at) : ''}` : 'Not attended'}
                    </span>
                    <button className="btn-text danger" onClick={() => remove(l)}>Delete</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
