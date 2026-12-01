import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import LinktreeView from '../components/LinktreeView.jsx';
import Logo from '../components/Logo.jsx';
import Footer from '../components/Footer.jsx';
import { api } from '../api.js';

export default function PublicPage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // track=1 counts this as a page view
    api(`/public/${encodeURIComponent(username)}?track=1`)
      .then((d) => { setData(d); document.title = `${d.profile.name} | Linktree`; })
      .catch((e) => setError(e.message));
  }, [username]);

  if (error) {
    return (
      <div className="auth">
        <header className="auth-top"><Logo /></header>
        <main className="auth-card">
          <h1>linktree/{username} is free</h1>
          <p className="muted">{error} Want this name?</p>
          <Link className="btn btn-dark btn-block" to={`/signup?username=${encodeURIComponent(username)}`}>Claim it now</Link>
        </main>
        <Footer />
      </div>
    );
  }
  if (!data) return <div className="page-loading">Loading…</div>;
  return <LinktreeView profile={data.profile} links={data.links} themeId={data.profile.theme_id} />;
}
