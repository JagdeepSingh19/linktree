import { useState } from 'react';
import Avatar from './Avatar.jsx';
import { themeVars } from '../themes.js';
import { linkType } from '../linkTypes.jsx';
import { api } from '../api.js';

// Renders a Linktree page. Used by the public page, the phone preview and the theme store.
// preview = true: links don't navigate and the enquiry form can't be sent.
export default function LinktreeView({ profile, links, themeId, preview = false, compact = false }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [status, setStatus] = useState({ state: 'idle', msg: '' });

  const send = async (e) => {
    e.preventDefault();
    if (preview) return;
    setStatus({ state: 'sending', msg: '' });
    try {
      await api(`/public/${profile.username}/enquiry`, { method: 'POST', body: form });
      setStatus({ state: 'sent', msg: 'Sent. You will hear back soon.' });
      setForm({ name: '', contact: '', message: '' });
    } catch (err) {
      setStatus({ state: 'error', msg: err.message });
    }
  };

  return (
    <div className={`lt-page ${compact ? 'lt-compact' : ''}`} style={themeVars(themeId)}>
      <div className="lt-inner">
        <Avatar src={profile.avatar_url} name={profile.name} size={compact ? 64 : 96} className="lt-avatar" />
        <h1 className="lt-name">{profile.name || 'Your name'}</h1>
        <p className="lt-handle">@{profile.username || 'username'}</p>
        {profile.bio && <p className="lt-bio">{profile.bio}</p>}

        <ul className="lt-links">
          {links.length === 0 && <li className="lt-empty">Links you add will show here.</li>}
          {links.map((l) => (
            <li key={l.id}>
              <a
                className={`lt-link ${l.is_featured ? 'is-featured' : ''}`}
                href={preview ? undefined : `/api/r/${l.id}`}
                target={preview ? undefined : '_blank'}
                rel="noopener noreferrer"
                onClick={preview ? (e) => e.preventDefault() : undefined}
                tabIndex={preview ? -1 : undefined}
              >
                <span className="lt-link-icon">{linkType(l.type).icon}</span>
                <span className="lt-link-title">{l.title}</span>
              </a>
            </li>
          ))}
        </ul>

        {profile.show_enquiry && (
          <div className="lt-enquiry">
            {!open ? (
              <button type="button" className="lt-enquiry-toggle" onClick={() => setOpen(true)} tabIndex={preview ? -1 : undefined}>
                Send an enquiry
              </button>
            ) : status.state === 'sent' ? (
              <p className="lt-sent" role="status">{status.msg}</p>
            ) : (
              <form onSubmit={send} className="lt-form">
                <label>Your name<input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label>Phone or email<input required maxLength={150} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></label>
                <label>Message<textarea required rows={3} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
                {status.state === 'error' && <p className="lt-error" role="alert">{status.msg}</p>}
                <button type="submit" className="lt-link is-featured" disabled={status.state === 'sending'}>
                  {status.state === 'sending' ? 'Sending…' : 'Send enquiry'}
                </button>
              </form>
            )}
          </div>
        )}

        <footer className="lt-footer">
          <span className="lt-brand">Linktree</span>
          <span>Made by Neha Dhawan</span>
        </footer>
      </div>
    </div>
  );
}
