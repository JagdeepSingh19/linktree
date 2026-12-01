import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { toast } from '../components/Toast.jsx';
import LinktreeView from '../components/LinktreeView.jsx';
import { themeStyle } from '../themes.js';
import { SAMPLE_LINKS } from './Home.jsx';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('Could not load the payment window.'));
    document.body.appendChild(s);
  });
}

// Demo checkout: used when no payment keys are configured. No money moves.
function DemoCheckout({ theme, onPay, onClose, busy }) {
  const [method, setMethod] = useState('upi');
  const [upi, setUpi] = useState('');
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pay-h" onClick={(e) => e.stopPropagation()}>
        <h2 id="pay-h">Buy {theme.name}</h2>
        <p className="pay-amount">₹{theme.price}<span className="muted"> one-time, yours forever</span></p>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={method === 'upi'} className={`tab ${method === 'upi' ? 'on' : ''}`} onClick={() => setMethod('upi')}>UPI</button>
          <button role="tab" aria-selected={method === 'card'} className={`tab ${method === 'card' ? 'on' : ''}`} onClick={() => setMethod('card')}>Card</button>
        </div>
        <form className="form" onSubmit={(e) => { e.preventDefault(); onPay(); }}>
          {method === 'upi' ? (
            <label>UPI ID<input required placeholder="yourname@okbank" value={upi} onChange={(e) => setUpi(e.target.value)} pattern="[\w.\-]{2,}@[A-Za-z]{2,}" title="Like yourname@okbank" /></label>
          ) : (
            <>
              <label>Card number<input required inputMode="numeric" placeholder="4111 1111 1111 1111" minLength={12} maxLength={19} /></label>
              <div className="two-col">
                <label>Expiry<input required placeholder="MM/YY" maxLength={5} /></label>
                <label>CVV<input required inputMode="numeric" placeholder="123" maxLength={4} /></label>
              </div>
            </>
          )}
          <p className="demo-note">Demo payment for this project. No money is charged.</p>
          <div className="row-actions">
            <button className="btn btn-pink" disabled={busy}>{busy ? 'Paying…' : `Pay ₹${theme.price}`}</button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Themes() {
  const { user, setUser, owned, setOwned } = useAuth();
  const [catalog, setCatalog] = useState([]);
  const [paying, setPaying] = useState(null); // theme in demo checkout
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState([]);

  useEffect(() => {
    api('/themes').then((d) => { setCatalog(d.themes); setOwned(d.owned); }).catch((e) => toast(e.message, 'error'));
    api('/links').then((d) => setLinks(d.links.filter((l) => l.is_active))).catch(() => {});
  }, [setOwned]);

  const previewLinks = (links.length ? links : SAMPLE_LINKS).slice(0, 3);

  const apply = async (id) => {
    try {
      const d = await api('/me', { method: 'PUT', body: { theme_id: id } });
      setUser(d.user);
      toast(`${themeStyle(id).name} applied to your page`);
    } catch (err) { toast(err.message, 'error'); }
  };

  const finish = async (theme, body) => {
    const d = await api(`/themes/${theme.id}/verify`, { method: 'POST', body });
    setOwned(d.owned);
    setUser({ ...user, theme_id: theme.id });
    toast(`Payment done. ${theme.name} is now on your page.`);
  };

  const buy = async (theme) => {
    try {
      const order = await api(`/themes/${theme.id}/order`, { method: 'POST' });
      if (order.mode === 'demo') { setPaying(theme); return; }
      await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      const rzp = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount * 100,
        currency: 'INR',
        name: 'Linktree',
        description: `${theme.name} theme`,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#1B1F4B' },
        handler: (resp) => finish(theme, resp).catch((e) => toast(e.message, 'error')),
      });
      rzp.open();
    } catch (err) { toast(err.message, 'error'); }
  };

  const payDemo = async () => {
    setBusy(true);
    try { await finish(paying, { mode: 'demo' }); setPaying(null); }
    catch (err) { toast(err.message, 'error'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="page-head">
        <h1>Theme store</h1>
      </div>
      <p className="muted lead-intro">Each preview shows your own page. Buy a theme once and switch to it any time.</p>

      <div className="theme-grid">
        {catalog.map((t) => {
          const isOwned = owned.includes(t.id);
          const isOn = user.theme_id === t.id;
          const style = themeStyle(t.id);
          return (
            <article key={t.id} className={`theme-card ${isOn ? 'is-on' : ''}`}>
              <div className="mini mini-lg">
                <LinktreeView profile={{ ...user, show_enquiry: false }} links={previewLinks} themeId={t.id} preview compact />
              </div>
              <div className="theme-meta">
                <div>
                  <h2>{t.name}</h2>
                  <p className="muted">{style.story}</p>
                </div>
                <span className="price">{t.price === 0 ? 'Free' : isOwned ? 'Owned' : `₹${t.price}`}</span>
              </div>
              {isOn ? (
                <button className="btn btn-ghost btn-block" disabled>Applied</button>
              ) : isOwned ? (
                <button className="btn btn-dark btn-block" onClick={() => apply(t.id)}>Apply</button>
              ) : (
                <button className="btn btn-pink btn-block" onClick={() => buy(t)}>Buy for ₹{t.price}</button>
              )}
            </article>
          );
        })}
      </div>

      {paying && <DemoCheckout theme={paying} busy={busy} onPay={payDemo} onClose={() => !busy && setPaying(null)} />}
    </div>
  );
}
