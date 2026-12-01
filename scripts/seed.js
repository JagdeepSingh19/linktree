// Adds a demo account with links, clicks and leads so the dashboard has data to show.
// Run: npm run seed      Login: demo@linktree.test / demo123
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { query, getPool } from '../api/_lib/db.js';
import { buildHref } from '../api/_lib/catalog.js';

const email = 'demo@linktree.test';
await query('DELETE FROM users WHERE email = ? OR username = ?', [email, 'meera.bakes']);
const hash = await bcrypt.hash('demo123', 10);
const r = await query(
  'INSERT INTO users (name, username, email, password_hash, bio, theme_id) VALUES (?, ?, ?, ?, ?, ?)',
  ["Meera's Kitchen", 'meera.bakes', email, hash, 'Home-baked cakes and mithai in Jaipur. Orders open Tuesday to Sunday.', 'rajwada']
);
const uid = r.insertId;
await query('INSERT INTO purchases (user_id, theme_id, amount, payment_ref, mode) VALUES (?, ?, ?, ?, ?)', [uid, 'rajwada', 99, 'DEMO-SEED', 'demo']);

const links = [
  ['Order on WhatsApp', 'whatsapp', '9876543210', 1, 64],
  ['See our cakes on Instagram', 'instagram', '@meera.bakes', 0, 41],
  ['Pay by UPI', 'upi', 'meerakitchen@okaxis', 0, 23],
  ['Find the shop', 'maps', 'Bapu Bazaar, Jaipur', 0, 12],
  ['Diwali hamper menu', 'custom', 'example.com/diwali-menu', 0, 7],
];
for (let i = 0; i < links.length; i++) {
  const [title, type, value, featured, clicks] = links[i];
  const lr = await query(
    'INSERT INTO links (user_id, title, type, value, url, position, is_featured, clicks) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [uid, title, type, value, buildHref(type, value), i, featured, clicks]
  );
  for (let c = 0; c < clicks; c++) {
    await query('INSERT INTO link_clicks (link_id, user_id, clicked_at) VALUES (?, ?, NOW() - INTERVAL ? HOUR)', [lr.insertId, uid, Math.floor(Math.random() * 160)]);
  }
}
for (let v = 0; v < 260; v++) {
  await query('INSERT INTO page_views (user_id, viewed_at) VALUES (?, NOW() - INTERVAL ? HOUR)', [uid, Math.floor(Math.random() * 160)]);
}
const leads = [
  ['Priya Mehta', 'priya.m@example.com', 'Need a 2 kg chocolate truffle cake for Saturday evening. Can you deliver to Malviya Nagar?', 0, 3],
  ['Rohit Sharma', '+91 98290 11223', 'Looking for 40 Diwali hampers for my office. Please share prices.', 0, 20],
  ['Ananya Iyer', 'ananya@example.com', 'Do you make eggless red velvet? Birthday next week.', 1, 46],
  ['Karan Singh', '+91 99830 44556', 'Is the kaju katli available in 500 g boxes?', 1, 70],
];
for (const [name, contact, message, attended, hoursAgo] of leads) {
  await query(
    'INSERT INTO enquiries (user_id, name, contact, message, attended, attended_at, created_at) VALUES (?, ?, ?, ?, ?, IF(?, NOW() - INTERVAL ? HOUR, NULL), NOW() - INTERVAL ? HOUR)',
    [uid, name, contact, message, attended, attended, Math.max(hoursAgo - 2, 0), hoursAgo]
  );
}
console.log('Demo data added. Log in with demo@linktree.test / demo123 and visit /meera.bakes');
await getPool().end();
