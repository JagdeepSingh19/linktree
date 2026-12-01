import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Footer from '../components/Footer.jsx';
import PhoneFrame from '../components/PhoneFrame.jsx';
import LinktreeView from '../components/LinktreeView.jsx';
import { THEME_STYLES } from '../themes.js';
import { useAuth } from '../auth.jsx';

export const SAMPLE_PROFILE = {
  name: "Meera's Kitchen",
  username: 'meera.bakes',
  bio: 'Home-baked cakes and mithai in Jaipur. Orders open Tuesday to Sunday.',
  avatar_url: '',
  show_enquiry: true,
};
export const SAMPLE_LINKS = [
  { id: 1, title: 'Order on WhatsApp', type: 'whatsapp', is_featured: true },
  { id: 2, title: 'See our cakes on Instagram', type: 'instagram' },
  { id: 3, title: 'Pay by UPI', type: 'upi' },
  { id: 4, title: 'Find the shop', type: 'maps' },
];

const PRICES = { classic: 0, neel: 0, holi: 49, mumbai: 59, kerala: 69, diwali: 79, mehendi: 79, madhubani: 89, rajwada: 99, banarasi: 129, taj: 149 };

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [handle, setHandle] = useState('');

  const claim = (e) => {
    e.preventDefault();
    navigate(`/signup?username=${encodeURIComponent(handle.trim().toLowerCase())}`);
  };

  return (
    <div className="home">
      <header className="home-top">
        <Logo />
        <nav className="home-nav">
          {user ? (
            <Link className="btn btn-dark" to="/dashboard">Open dashboard</Link>
          ) : (
            <>
              <Link className="btn-text" to="/login">Log in</Link>
              <Link className="btn btn-dark" to="/signup">Sign up free</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>One link for your Instagram, WhatsApp, UPI and everything else.</h1>
          <p className="hero-sub">
            Make a page with all your links, dress it in a theme from across India, see which links people tap,
            and keep track of every enquiry you get.
          </p>
          <form className="claim" onSubmit={claim}>
            <label htmlFor="claim" className="claim-prefix">linktree/</label>
            <input id="claim" placeholder="yourname" value={handle} onChange={(e) => setHandle(e.target.value.replace(/[^a-zA-Z0-9._]/g, ''))} maxLength={30} />
            <button className="btn btn-pink" type="submit">Claim your link</button>
          </form>
        </div>
        <div className="hero-phone">
          <PhoneFrame label="Example Linktree page for a home bakery">
            <LinktreeView profile={SAMPLE_PROFILE} links={SAMPLE_LINKS} themeId="rajwada" preview compact />
          </PhoneFrame>
        </div>
      </section>

      <section className="strip" aria-labelledby="strip-h">
        <div className="strip-head">
          <h2 id="strip-h">Themes from Holi to the Taj</h2>
          <p>Two are free. The rest cost less than a cup of coffee and are yours to keep.</p>
        </div>
        <div className="strip-row">
          {Object.entries(THEME_STYLES).map(([id, t]) => (
            <figure key={id} className="strip-item">
              <div className="mini">
                <LinktreeView profile={SAMPLE_PROFILE} links={SAMPLE_LINKS.slice(0, 3)} themeId={id} preview compact />
              </div>
              <figcaption>
                <strong>{t.name}</strong>
                <span>{PRICES[id] ? `₹${PRICES[id]}` : 'Free'}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="features">
        <div>
          <h3>Link add-ons</h3>
          <p>Add a WhatsApp chat, UPI payment, call button, email, map location or any website. Type a number or ID and Linktree builds the link.</p>
        </div>
        <div>
          <h3>Link clicks</h3>
          <p>See how many people opened your page and which link each one tapped, day by day for the last week.</p>
        </div>
        <div>
          <h3>Leads with a tick</h3>
          <p>Visitors send enquiries from your page. Tick each one off once you have replied, so nobody is forgotten.</p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
