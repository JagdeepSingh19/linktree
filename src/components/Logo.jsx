import { Link } from 'react-router-dom';

// The Linktree mark: a small tree of three dots joined to one stem.
export function Mark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1B1F4B" />
      <circle cx="16" cy="9" r="3.2" fill="#F4A300" />
      <circle cx="9.5" cy="18" r="3.2" fill="#D1246B" />
      <circle cx="22.5" cy="18" r="3.2" fill="#2F8F6B" />
      <path d="M16 12v14M16 20l-5-1.5M16 20l5-1.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="Linktree home">
      <Mark />
      <span>Linktree</span>
    </Link>
  );
}
