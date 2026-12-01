// Linktree API — one Express app.
// On Vercel this file becomes a single serverless function (see vercel.json).
// Locally, server.js imports it and listens on port 5000.
import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from './_lib/db.js';
import { signToken, requireAuth } from './_lib/auth.js';
import { THEMES, findTheme, LINK_TYPES, buildHref, SAFE_SCHEME } from './_lib/catalog.js';
import { paymentsEnabled, createOrder, fetchOrder, verifySignature } from './_lib/payments.js';

const app = express();
app.use(express.json({ limit: '1mb' })); // avatar images are sent as small base64 strings

// Wrap async handlers so thrown errors become JSON responses.
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const USERNAME_RE = /^[a-z0-9._]{3,30}$/;
const RESERVED = ['login', 'signup', 'dashboard', 'api', 'admin', 'themes', 'assets'];

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    email: u.email,
    bio: u.bio,
    avatar_url: u.avatar_url || '',
    theme_id: u.theme_id,
    show_enquiry: !!u.show_enquiry,
  };
}

async function ownedThemes(userId) {
  const rows = await query('SELECT theme_id FROM purchases WHERE user_id = ?', [userId]);
  return [...THEMES.filter((t) => t.price === 0).map((t) => t.id), ...rows.map((r) => r.theme_id)];
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

/* ---------------- Auth ---------------- */

app.post('/api/auth/signup', h(async (req, res) => {
  const name = clean(req.body.name, 100);
  const username = clean(req.body.username, 30).toLowerCase();
  const email = clean(req.body.email, 150).toLowerCase();
  const password = String(req.body.password || '');

  if (!name) return res.status(400).json({ error: 'Enter your name.' });
  if (!USERNAME_RE.test(username) || RESERVED.includes(username))
    return res.status(400).json({ error: 'Username must be 3–30 characters: small letters, numbers, dots or underscores.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const taken = await query('SELECT username, email FROM users WHERE username = ? OR email = ?', [username, email]);
  if (taken.some((t) => t.email === email)) return res.status(409).json({ error: 'An account with this email already exists.' });
  if (taken.length) return res.status(409).json({ error: 'That username is taken. Try another.' });

  const hash = await bcrypt.hash(password, 10);
  const result = await query(
    'INSERT INTO users (name, username, email, password_hash, bio) VALUES (?, ?, ?, ?, ?)',
    [name, username, email, hash, '']
  );
  const [user] = await query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

app.post('/api/auth/login', h(async (req, res) => {
  const id = clean(req.body.email, 150).toLowerCase(); // email or username
  const password = String(req.body.password || '');
  const [user] = await query('SELECT * FROM users WHERE email = ? OR username = ?', [id, id]);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  res.json({ token: signToken(user), user: publicUser(user) });
}));

/* ---------------- Profile ---------------- */

app.get('/api/me', requireAuth, h(async (req, res) => {
  const [user] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'Account not found.' });
  res.json({ user: publicUser(user), owned: await ownedThemes(user.id) });
}));

app.put('/api/me', requireAuth, h(async (req, res) => {
  const [user] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const b = req.body;
  const next = {
    name: b.name !== undefined ? clean(b.name, 100) : user.name,
    bio: b.bio !== undefined ? clean(b.bio, 300) : user.bio,
    avatar_url: b.avatar_url !== undefined ? String(b.avatar_url || '') : user.avatar_url || '',
    username: b.username !== undefined ? clean(b.username, 30).toLowerCase() : user.username,
    theme_id: b.theme_id !== undefined ? String(b.theme_id) : user.theme_id,
    show_enquiry: b.show_enquiry !== undefined ? (b.show_enquiry ? 1 : 0) : user.show_enquiry,
  };

  if (!next.name) return res.status(400).json({ error: 'Name cannot be empty.' });
  if (next.avatar_url.length > 700000) return res.status(400).json({ error: 'That photo is too large. Use a smaller image.' });
  if (next.avatar_url && !/^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(next.avatar_url))
    return res.status(400).json({ error: 'Photo must be an uploaded image or an https:// link.' });
  if (next.username !== user.username) {
    if (!USERNAME_RE.test(next.username) || RESERVED.includes(next.username))
      return res.status(400).json({ error: 'Username must be 3–30 characters: small letters, numbers, dots or underscores.' });
    const [taken] = await query('SELECT id FROM users WHERE username = ? AND id <> ?', [next.username, user.id]);
    if (taken) return res.status(409).json({ error: 'That username is taken. Try another.' });
  }
  if (next.theme_id !== user.theme_id) {
    if (!findTheme(next.theme_id)) return res.status(400).json({ error: 'Unknown theme.' });
    if (!(await ownedThemes(user.id)).includes(next.theme_id))
      return res.status(402).json({ error: 'Buy this theme before applying it.' });
  }

  await query(
    'UPDATE users SET name=?, bio=?, avatar_url=?, username=?, theme_id=?, show_enquiry=? WHERE id=?',
    [next.name, next.bio, next.avatar_url, next.username, next.theme_id, next.show_enquiry, user.id]
  );
  const [updated] = await query('SELECT * FROM users WHERE id = ?', [user.id]);
  res.json({ user: publicUser(updated) });
}));

/* ---------------- Links ---------------- */

const linkOut = (l) => ({
  id: l.id, title: l.title, type: l.type, value: l.value, url: l.url,
  position: l.position, is_active: !!l.is_active, is_featured: !!l.is_featured, clicks: l.clicks,
});

app.get('/api/links', requireAuth, h(async (req, res) => {
  const rows = await query('SELECT * FROM links WHERE user_id = ? ORDER BY position, id', [req.user.id]);
  res.json({ links: rows.map(linkOut) });
}));

app.post('/api/links', requireAuth, h(async (req, res) => {
  const type = LINK_TYPES.includes(req.body.type) ? req.body.type : 'custom';
  const title = clean(req.body.title, 120);
  const value = clean(req.body.value, 600);
  if (!title) return res.status(400).json({ error: 'Give the link a title.' });
  let url;
  try { url = buildHref(type, value); } catch (e) { return res.status(400).json({ error: e.message }); }

  const [{ maxPos }] = await query('SELECT COALESCE(MAX(position), -1) AS maxPos FROM links WHERE user_id = ?', [req.user.id]);
  const r = await query(
    'INSERT INTO links (user_id, title, type, value, url, position, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.user.id, title, type, value, url, maxPos + 1, req.body.is_featured ? 1 : 0]
  );
  const [link] = await query('SELECT * FROM links WHERE id = ?', [r.insertId]);
  res.status(201).json({ link: linkOut(link) });
}));

// Reorder must come before "/api/links/:id"
app.put('/api/links/reorder', requireAuth, h(async (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number) : [];
  for (let i = 0; i < ids.length; i++) {
    await query('UPDATE links SET position = ? WHERE id = ? AND user_id = ?', [i, ids[i], req.user.id]);
  }
  res.json({ ok: true });
}));

app.put('/api/links/:id', requireAuth, h(async (req, res) => {
  const [link] = await query('SELECT * FROM links WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!link) return res.status(404).json({ error: 'Link not found.' });
  const b = req.body;
  const type = b.type !== undefined ? (LINK_TYPES.includes(b.type) ? b.type : 'custom') : link.type;
  const title = b.title !== undefined ? clean(b.title, 120) : link.title;
  const value = b.value !== undefined ? clean(b.value, 600) : link.value;
  if (!title) return res.status(400).json({ error: 'Give the link a title.' });
  let url;
  try { url = buildHref(type, value); } catch (e) { return res.status(400).json({ error: e.message }); }
  const is_active = b.is_active !== undefined ? (b.is_active ? 1 : 0) : link.is_active;
  const is_featured = b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : link.is_featured;
  await query(
    'UPDATE links SET title=?, type=?, value=?, url=?, is_active=?, is_featured=? WHERE id=?',
    [title, type, value, url, is_active, is_featured, link.id]
  );
  const [updated] = await query('SELECT * FROM links WHERE id = ?', [link.id]);
  res.json({ link: linkOut(updated) });
}));

app.delete('/api/links/:id', requireAuth, h(async (req, res) => {
  await query('DELETE FROM links WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ ok: true });
}));

/* ---------------- Analytics (link clicks) ---------------- */

app.get('/api/analytics', requireAuth, h(async (req, res) => {
  const uid = req.user.id;
  const links = await query(
    'SELECT id, title, type, clicks, is_active FROM links WHERE user_id = ? ORDER BY clicks DESC, position', [uid]
  );
  const [{ views }] = await query('SELECT COUNT(*) AS views FROM page_views WHERE user_id = ?', [uid]);
  const totalClicks = links.reduce((s, l) => s + l.clicks, 0);

  // Last 7 days, one row per day (dates come from MySQL so they match its timezone)
  const dailyClicks = await query(
    `SELECT DATE_FORMAT(clicked_at, '%Y-%m-%d') AS d, COUNT(*) AS n FROM link_clicks
     WHERE user_id = ? AND clicked_at >= CURDATE() - INTERVAL 6 DAY GROUP BY d`, [uid]
  );
  const dailyViews = await query(
    `SELECT DATE_FORMAT(viewed_at, '%Y-%m-%d') AS d, COUNT(*) AS n FROM page_views
     WHERE user_id = ? AND viewed_at >= CURDATE() - INTERVAL 6 DAY GROUP BY d`, [uid]
  );
  const [{ today }] = await query("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today");
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today + 'T00:00:00Z');
    dt.setUTCDate(dt.getUTCDate() - i);
    days.push(dt.toISOString().slice(0, 10));
  }
  const cMap = Object.fromEntries(dailyClicks.map((r) => [r.d, Number(r.n)]));
  const vMap = Object.fromEntries(dailyViews.map((r) => [r.d, Number(r.n)]));

  res.json({
    totals: {
      views: Number(views),
      clicks: totalClicks,
      ctr: views ? Math.round((totalClicks / views) * 1000) / 10 : 0,
    },
    links: links.map((l) => ({ ...l, is_active: !!l.is_active })),
    daily: days.map((d) => ({ date: d, clicks: cMap[d] || 0, views: vMap[d] || 0 })),
  });
}));

/* ---------------- Leads (enquiries) ---------------- */

app.get('/api/enquiries', requireAuth, h(async (req, res) => {
  const rows = await query('SELECT * FROM enquiries WHERE user_id = ? ORDER BY attended, created_at DESC', [req.user.id]);
  res.json({ enquiries: rows.map((e) => ({ ...e, attended: !!e.attended })) });
}));

app.patch('/api/enquiries/:id', requireAuth, h(async (req, res) => {
  const [e] = await query('SELECT * FROM enquiries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!e) return res.status(404).json({ error: 'Lead not found.' });
  const attended = req.body.attended !== undefined ? (req.body.attended ? 1 : 0) : e.attended;
  const note = req.body.note !== undefined ? clean(req.body.note, 300) : e.note;
  await query(
    'UPDATE enquiries SET attended = ?, note = ?, attended_at = ? WHERE id = ?',
    [attended, note, attended ? (e.attended_at || new Date()) : null, e.id]
  );
  const [updated] = await query('SELECT * FROM enquiries WHERE id = ?', [e.id]);
  res.json({ enquiry: { ...updated, attended: !!updated.attended } });
}));

app.delete('/api/enquiries/:id', requireAuth, h(async (req, res) => {
  await query('DELETE FROM enquiries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ ok: true });
}));

/* ---------------- Theme store ---------------- */

app.get('/api/themes', requireAuth, h(async (req, res) => {
  res.json({ themes: THEMES, owned: await ownedThemes(req.user.id), paymentMode: paymentsEnabled() ? 'razorpay' : 'demo' });
}));

app.post('/api/themes/:id/order', requireAuth, h(async (req, res) => {
  const theme = findTheme(req.params.id);
  if (!theme || theme.price === 0) return res.status(400).json({ error: 'This theme is free — just apply it.' });
  if ((await ownedThemes(req.user.id)).includes(theme.id)) return res.status(409).json({ error: 'You already own this theme.' });

  if (!paymentsEnabled()) return res.json({ mode: 'demo', amount: theme.price, theme });
  const order = await createOrder({ amountInr: theme.price, themeId: theme.id, userId: req.user.id });
  res.json({ mode: 'razorpay', orderId: order.id, amount: theme.price, keyId: process.env.RAZORPAY_KEY_ID, theme });
}));

app.post('/api/themes/:id/verify', requireAuth, h(async (req, res) => {
  const theme = findTheme(req.params.id);
  if (!theme || theme.price === 0) return res.status(400).json({ error: 'Unknown theme.' });

  let paymentRef, mode;
  if (paymentsEnabled()) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature))
      return res.status(400).json({ error: 'Payment could not be verified.' });
    const order = await fetchOrder(razorpay_order_id);
    if (order.notes?.theme_id !== theme.id || order.notes?.user_id !== String(req.user.id) || order.amount !== theme.price * 100)
      return res.status(400).json({ error: 'Payment does not match this theme.' });
    paymentRef = razorpay_payment_id;
    mode = 'razorpay';
  } else {
    paymentRef = 'DEMO-' + Date.now().toString(36).toUpperCase();
    mode = 'demo';
  }

  await query(
    'INSERT IGNORE INTO purchases (user_id, theme_id, amount, payment_ref, mode) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, theme.id, theme.price, paymentRef, mode]
  );
  // Apply the new theme right away
  await query('UPDATE users SET theme_id = ? WHERE id = ?', [theme.id, req.user.id]);
  res.json({ ok: true, paymentRef, owned: await ownedThemes(req.user.id) });
}));

/* ---------------- Public Linktree page ---------------- */

app.get('/api/public/:username', h(async (req, res) => {
  const [u] = await query('SELECT * FROM users WHERE username = ?', [String(req.params.username).toLowerCase()]);
  if (!u) return res.status(404).json({ error: 'This Linktree does not exist yet.' });
  const links = await query(
    'SELECT id, title, type, is_featured FROM links WHERE user_id = ? AND is_active = 1 ORDER BY position, id', [u.id]
  );
  if (req.query.track === '1') await query('INSERT INTO page_views (user_id) VALUES (?)', [u.id]);
  res.json({
    profile: { name: u.name, username: u.username, bio: u.bio, avatar_url: u.avatar_url || '', theme_id: u.theme_id, show_enquiry: !!u.show_enquiry },
    links: links.map((l) => ({ ...l, is_featured: !!l.is_featured })),
  });
}));

// Every public link goes through here so the click is counted, then the visitor is redirected.
app.get('/api/r/:linkId', h(async (req, res) => {
  const [link] = await query('SELECT id, user_id, url, is_active FROM links WHERE id = ?', [req.params.linkId]);
  if (!link || !link.is_active || !SAFE_SCHEME.test(link.url)) return res.status(404).send('Link not found');
  await query('UPDATE links SET clicks = clicks + 1 WHERE id = ?', [link.id]);
  await query('INSERT INTO link_clicks (link_id, user_id) VALUES (?, ?)', [link.id, link.user_id]);
  res.redirect(302, link.url);
}));

app.post('/api/public/:username/enquiry', h(async (req, res) => {
  const [u] = await query('SELECT id, show_enquiry FROM users WHERE username = ?', [String(req.params.username).toLowerCase()]);
  if (!u || !u.show_enquiry) return res.status(404).json({ error: 'Enquiries are turned off for this page.' });
  const name = clean(req.body.name, 100);
  const contact = clean(req.body.contact, 150);
  const message = clean(req.body.message, 2000);
  if (!name || !contact || !message) return res.status(400).json({ error: 'Fill in your name, contact and message.' });
  await query('INSERT INTO enquiries (user_id, name, contact, message) VALUES (?, ?, ?, ?)', [u.id, name, contact, message]);
  res.status(201).json({ ok: true });
}));

/* ---------------- Errors ---------------- */

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const msg = /DATABASE_URL|JWT_SECRET/.test(err.message) ? err.message : 'Something went wrong on the server. Try again.';
  res.status(500).json({ error: msg });
});

export default app;
