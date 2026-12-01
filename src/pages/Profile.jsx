import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { api } from '../api.js';
import { toast } from '../components/Toast.jsx';
import Avatar from '../components/Avatar.jsx';
import PhoneFrame from '../components/PhoneFrame.jsx';
import LinktreeView from '../components/LinktreeView.jsx';
import { LINK_TYPES, linkType } from '../linkTypes.jsx';
import { themeStyle } from '../themes.js';

// Shrinks an uploaded photo to 256px so it can be stored in the database.
function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error('That file is not an image.'));
    img.src = URL.createObjectURL(file);
  });
}

const EMPTY_LINK = { type: 'custom', title: '', value: '', is_featured: false };

export default function Profile() {
  const { user, setUser, owned } = useAuth();
  const [form, setForm] = useState({ name: user.name, username: user.username, bio: user.bio, avatar_url: user.avatar_url, show_enquiry: user.show_enquiry });
  const [links, setLinks] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | link id
  const [draft, setDraft] = useState(EMPTY_LINK);
  const [linkError, setLinkError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { api('/links').then((d) => setLinks(d.links)).catch((e) => toast(e.message, 'error')); }, []);

  const dirty = ['name', 'username', 'bio', 'avatar_url', 'show_enquiry'].some((k) => form[k] !== user[k]);
  const pageUrl = `${window.location.origin}/${user.username}`;

  /* ----- profile ----- */
  const saveProfile = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const d = await api('/me', { method: 'PUT', body: form });
      setUser(d.user);
      toast('Profile saved');
    } catch (err) { toast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setForm({ ...form, avatar_url: await resizeImage(file) }); }
    catch (err) { toast(err.message, 'error'); }
  };

  const applyTheme = async (id) => {
    try {
      const d = await api('/me', { method: 'PUT', body: { theme_id: id } });
      setUser(d.user);
      toast(`${themeStyle(id).name} applied`);
    } catch (err) { toast(err.message, 'error'); }
  };

  /* ----- links ----- */
  const startNew = () => { setDraft(EMPTY_LINK); setEditing('new'); setLinkError(''); };
  const startEdit = (l) => { setDraft({ type: l.type, title: l.title, value: l.value, is_featured: l.is_featured }); setEditing(l.id); setLinkError(''); };

  const saveLink = async (e) => {
    e.preventDefault();
    setLinkError('');
    try {
      if (editing === 'new') {
        const d = await api('/links', { method: 'POST', body: draft });
        setLinks([...links, d.link]);
        toast('Link added');
      } else {
        const d = await api(`/links/${editing}`, { method: 'PUT', body: draft });
        setLinks(links.map((l) => (l.id === editing ? d.link : l)));
        toast('Link updated');
      }
      setEditing(null);
    } catch (err) { setLinkError(err.message); }
  };

  const patchLink = async (l, changes) => {
    setLinks(links.map((x) => (x.id === l.id ? { ...x, ...changes } : x)));
    try { await api(`/links/${l.id}`, { method: 'PUT', body: changes }); }
    catch (err) { toast(err.message, 'error'); setLinks(links); }
  };

  const removeLink = async (l) => {
    if (!window.confirm(`Delete "${l.title}"? Its click count will be deleted too.`)) return;
    try {
      await api(`/links/${l.id}`, { method: 'DELETE' });
      setLinks(links.filter((x) => x.id !== l.id));
      toast('Link deleted');
    } catch (err) { toast(err.message, 'error'); }
  };

  const move = async (index, dir) => {
    const next = [...links];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setLinks(next);
    try { await api('/links/reorder', { method: 'PUT', body: { ids: next.map((l) => l.id) } }); }
    catch (err) { toast(err.message, 'error'); }
  };

  const copyUrl = async () => {
    try { await navigator.clipboard.writeText(pageUrl); toast('Link copied'); }
    catch { toast('Copy failed. Select the link and copy it yourself.', 'error'); }
  };

  const previewProfile = { ...form, username: form.username || user.username };
  const visibleLinks = links.filter((l) => l.is_active);

  const linkForm = (
    <form className="link-form" onSubmit={saveLink}>
      <fieldset>
        <legend>Link type</legend>
        <div className="type-picker">
          {Object.entries(LINK_TYPES).map(([id, t]) => (
            <label key={id} className={`type-chip ${draft.type === id ? 'on' : ''}`}>
              <input type="radio" name="type" value={id} checked={draft.type === id}
                onChange={() => setDraft({ ...draft, type: id, title: draft.title || (id === 'custom' ? '' : t.label) })} />
              {t.icon}<span>{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>Title shown on your page
        <input required maxLength={120} value={draft.title} placeholder="e.g. Order on WhatsApp" onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
      </label>
      <label>{linkType(draft.type).field}
        <input required maxLength={600} value={draft.value} placeholder={linkType(draft.type).placeholder} onChange={(e) => setDraft({ ...draft, value: e.target.value })} />
      </label>
      <label className="check">
        <input type="checkbox" checked={draft.is_featured} onChange={(e) => setDraft({ ...draft, is_featured: e.target.checked })} />
        Highlight this link so it stands out
      </label>
      {linkError && <p className="form-error" role="alert">{linkError}</p>}
      <div className="row-actions">
        <button className="btn btn-dark" type="submit">{editing === 'new' ? 'Add link' : 'Save link'}</button>
        <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>Cancel</button>
      </div>
    </form>
  );

  return (
    <div className="profile-grid">
      <div className="profile-main">
        <div className="page-head">
          <h1>Profile & links</h1>
          <div className="share">
            <a href={pageUrl} target="_blank" rel="noreferrer" className="share-url">{pageUrl.replace(/^https?:\/\//, '')}</a>
            <button className="btn btn-ghost btn-sm" onClick={copyUrl}>Copy link</button>
          </div>
        </div>

        <section className="panel" aria-labelledby="p-page">
          <h2 id="p-page">Your page</h2>
          <form className="form" onSubmit={saveProfile}>
            <div className="photo-row">
              <Avatar src={form.avatar_url} name={form.name} size={72} />
              <div>
                <label className="btn btn-ghost btn-sm file-btn">Upload photo
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhoto} />
                </label>
                {form.avatar_url && <button type="button" className="btn-text" onClick={() => setForm({ ...form, avatar_url: '' })}>Remove</button>}
              </div>
            </div>
            <div className="two-col">
              <label>Display name<input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label>Username
                <div className="input-prefix"><span>linktree/</span>
                  <input required minLength={3} maxLength={30} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '') })} />
                </div>
              </label>
            </div>
            <label>Bio
              <textarea rows={2} maxLength={300} value={form.bio} placeholder="Tell visitors who you are in one or two lines." onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              <small className="hint">{form.bio.length}/300</small>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.show_enquiry} onChange={(e) => setForm({ ...form, show_enquiry: e.target.checked })} />
              Show an enquiry form on my page (messages go to Leads)
            </label>
            <div className="row-actions">
              <button className="btn btn-dark" disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save profile'}</button>
              {dirty && <span className="muted">You have unsaved changes.</span>}
            </div>
          </form>
        </section>

        <section className="panel" aria-labelledby="p-links">
          <div className="panel-head">
            <h2 id="p-links">Links</h2>
            {editing === null && <button className="btn btn-pink" onClick={startNew}>Add link</button>}
          </div>
          {editing === 'new' && linkForm}
          {links.length === 0 && editing === null && (
            <p className="empty">Your page has no links yet. Add your WhatsApp, Instagram or UPI ID to start.</p>
          )}
          <ul className="link-list">
            {links.map((l, i) => (
              <li key={l.id} className={`link-row ${l.is_active ? '' : 'is-hidden'}`}>
                {editing === l.id ? linkForm : (
                  <>
                    <div className="reorder">
                      <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${l.title} up`}>▲</button>
                      <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === links.length - 1} aria-label={`Move ${l.title} down`}>▼</button>
                    </div>
                    <span className="link-row-icon">{linkType(l.type).icon}</span>
                    <div className="link-row-text">
                      <strong>{l.title}{l.is_featured && <span className="tag">Highlighted</span>}</strong>
                      <span className="muted">{linkType(l.type).label}: {l.value}</span>
                    </div>
                    <span className="link-row-clicks" title="Total clicks">{l.clicks} {l.clicks === 1 ? 'click' : 'clicks'}</span>
                    <label className="switch" title={l.is_active ? 'Shown on page' : 'Hidden from page'}>
                      <input type="checkbox" checked={l.is_active} onChange={(e) => patchLink(l, { is_active: e.target.checked })} />
                      <span className="sr-only">Show {l.title} on my page</span>
                      <span className="switch-track" aria-hidden="true" />
                    </label>
                    <div className="link-row-actions">
                      <button className="btn-text" onClick={() => startEdit(l)}>Edit</button>
                      <button className="btn-text danger" onClick={() => removeLink(l)}>Delete</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="p-theme">
          <div className="panel-head">
            <h2 id="p-theme">Theme</h2>
            <Link className="btn btn-ghost btn-sm" to="/dashboard/themes">Browse theme store</Link>
          </div>
          <p className="muted">Themes you own. Pick one to apply it to your page.</p>
          <div className="owned-themes">
            {owned.map((id) => (
              <button key={id} className={`swatch ${user.theme_id === id ? 'on' : ''}`} onClick={() => applyTheme(id)} aria-pressed={user.theme_id === id}>
                <span className="swatch-color" style={{ background: themeStyle(id).bg }} />
                {themeStyle(id).name}
              </button>
            ))}
          </div>
        </section>
      </div>

      <aside className="profile-preview" aria-label="Live preview">
        <p className="muted preview-label">Live preview</p>
        <PhoneFrame label="Preview of your Linktree page">
          <LinktreeView profile={previewProfile} links={visibleLinks} themeId={user.theme_id} preview compact />
        </PhoneFrame>
      </aside>
    </div>
  );
}
