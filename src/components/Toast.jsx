import { useEffect, useState } from 'react';

// Call toast('Saved') from anywhere to show a short message.
export function toast(message, kind = 'ok') {
  window.dispatchEvent(new CustomEvent('toast', { detail: { message, kind } }));
}

export default function Toast() {
  const [t, setT] = useState(null);
  useEffect(() => {
    let timer;
    const on = (e) => {
      setT(e.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setT(null), 3200);
    };
    window.addEventListener('toast', on);
    return () => { window.removeEventListener('toast', on); clearTimeout(timer); };
  }, []);
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {t && <div className={`toast toast-${t.kind}`}>{t.message}</div>}
    </div>
  );
}
