import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Logo from './Logo.jsx';
import Footer from './Footer.jsx';
import Avatar from './Avatar.jsx';
import { useAuth } from '../auth.jsx';
import { api } from '../api.js';

const NAV = [
  { to: '/dashboard', label: 'Profile & links', end: true },
  { to: '/dashboard/clicks', label: 'Link clicks' },
  { to: '/dashboard/leads', label: 'Leads' },
  { to: '/dashboard/themes', label: 'Themes' },
];

export default function DashboardLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = () => api('/enquiries').then((d) => setPending(d.enquiries.filter((e) => !e.attended).length)).catch(() => {});
    load();
    window.addEventListener('leads-changed', load);
    return () => window.removeEventListener('leads-changed', load);
  }, [user]);

  if (loading) return <div className="page-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="dash">
      <aside className="dash-side">
        <Logo to="/dashboard" />
        <nav className="dash-nav" aria-label="Dashboard">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `dash-link ${isActive ? 'active' : ''}`}>
              {n.label}
              {n.to.endsWith('leads') && pending > 0 && <span className="badge" aria-label={`${pending} not attended`}>{pending}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="dash-user">
          <Avatar src={user.avatar_url} name={user.name} size={36} />
          <div className="dash-user-text">
            <strong>{user.name}</strong>
            <a href={`/${user.username}`} target="_blank" rel="noreferrer">View my Linktree</a>
          </div>
          <button className="btn-text" onClick={() => { logout(); navigate('/'); }}>Log out</button>
        </div>
      </aside>
      <main className="dash-main">
        <Outlet />
        <Footer />
      </main>
    </div>
  );
}
