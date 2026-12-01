import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { linkType } from '../linkTypes.jsx';

const dayName = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });

export default function Clicks() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/analytics').then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <div className="page-loading">Loading…</div>;

  const { totals, links, daily } = data;
  const maxLink = Math.max(1, ...links.map((l) => l.clicks));
  const maxDay = Math.max(1, ...daily.map((d) => Math.max(d.clicks, d.views)));

  return (
    <div className="narrow">
      <div className="page-head"><h1>Link clicks</h1></div>

      <dl className="stats">
        <div><dt>Page views</dt><dd>{totals.views}</dd></div>
        <div><dt>Link clicks</dt><dd>{totals.clicks}</dd></div>
        <div><dt>Click rate</dt><dd>{totals.ctr}%</dd><small>clicks per page view</small></div>
      </dl>

      <section className="panel" aria-labelledby="c-links">
        <h2 id="c-links">Clicks per link</h2>
        {links.length === 0 ? (
          <p className="empty">Add links on your profile and share your page. Clicks will be counted here.</p>
        ) : (
          <ol className="hbars">
            {links.map((l) => {
              const share = totals.clicks ? Math.round((l.clicks / totals.clicks) * 100) : 0;
              return (
                <li key={l.id} className="hbar" title={`${l.title}: ${l.clicks} clicks (${share}%)`}>
                  <span className="hbar-label">
                    <span className="hbar-icon">{linkType(l.type).icon}</span>
                    {l.title}
                    {!l.is_active && <span className="tag">Hidden</span>}
                  </span>
                  <span className="hbar-track">
                    <span className="hbar-fill" style={{ width: `${(l.clicks / maxLink) * 100}%` }} />
                  </span>
                  <span className="hbar-value"><strong>{l.clicks}</strong> <span className="muted">{share}%</span></span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="panel" aria-labelledby="c-week">
        <div className="panel-head">
          <h2 id="c-week">Last 7 days</h2>
          <div className="legend" aria-hidden="true">
            <span><i className="key key-views" />Page views</span>
            <span><i className="key key-clicks" />Link clicks</span>
          </div>
        </div>
        <div className="vbars" role="img" aria-label={`Views and clicks for the last 7 days. ${daily.map((d) => `${dayName(d.date)}: ${d.views} views, ${d.clicks} clicks`).join('. ')}`}>
          {daily.map((d) => (
            <div className="vbar-day" key={d.date}>
              <div className="vbar-pair">
                <span className="vbar vbar-views" style={{ height: `${(d.views / maxDay) * 100}%` }} title={`${dayName(d.date)}: ${d.views} views`} />
                <span className="vbar vbar-clicks" style={{ height: `${(d.clicks / maxDay) * 100}%` }} title={`${dayName(d.date)}: ${d.clicks} clicks`} />
              </div>
              <span className="vbar-label">{dayName(d.date)}</span>
            </div>
          ))}
        </div>
        <table className="data-table">
          <caption className="sr-only">Daily views and clicks</caption>
          <thead><tr><th>Day</th>{daily.map((d) => <th key={d.date}>{dayName(d.date)}</th>)}</tr></thead>
          <tbody>
            <tr><th>Views</th>{daily.map((d) => <td key={d.date}>{d.views}</td>)}</tr>
            <tr><th>Clicks</th>{daily.map((d) => <td key={d.date}>{d.clicks}</td>)}</tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
