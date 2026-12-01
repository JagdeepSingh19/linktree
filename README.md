# Linktree

One page for all your links, with Indian themes, link click tracking and a leads tracker.
Built with **React (HTML, CSS, JavaScript)**, a **Node.js + Express** API and a **MySQL** database.
It's ready to deploy on **Vercel**.

Made by Neha Dhawan

---

## Features

| Feature | Where |
|---|---|
| Sign up and log in (passwords are hashed, logins use JWT tokens) | `/signup`, `/login` |
| Profile page: photo, name, username, bio, enquiry form on/off, live phone preview | Dashboard → **Profile & links** |
| Managing links: add, edit, delete, reorder (▲▼), show/hide, highlight | Dashboard → **Profile & links** |
| **Custom link add-ons**: Website, WhatsApp, Instagram, YouTube, Email, Call, UPI payment, Location. You type a number or ID and the app builds the right link | Add link form |
| **Link clicks page**: page views, total clicks, click rate, clicks per link, last 7 days chart | Dashboard → **Link clicks** |
| **Leads page**: everyone who sent an enquiry, with a ✔ tick box for attended / not attended, notes, search, filters and CSV download | Dashboard → **Leads** |
| **Paid Indian themes**: Holi Rang, Diwali Diya, Rajasthani Rajwada, Banarasi Silk, Taj Marble, Kerala Backwaters, Madhubani Art, Mehendi Night, Mumbai Monsoon (₹49–₹149) + 2 free | Dashboard → **Themes** |
| Public Linktree page that anyone can open | `/yourusername` |

---

## Does it need a database?

**Yes.** Without a database, everything would live only in one browser:

- Nobody else could open your public page, because your links would only be on your computer.
- Clicks from visitors' phones could not be counted, since they happen on *their* devices.
- Enquiries sent by visitors would never reach you.
- Logins and theme purchases could not be checked.

So the project uses **MySQL** (6 tables: `users`, `links`, `link_clicks`, `page_views`, `enquiries`, `purchases`).
See `schema.sql` for the full design. **You don't need to run it.** The API creates the tables automatically the first time it runs.

> **About Vercel and MySQL:** Vercel runs your website and API, but it does **not** host MySQL itself.
> You connect a MySQL database from another provider. The easiest free choice is **TiDB Cloud Starter**.
> It works like MySQL (the same `mysql2` code works with it), has a free plan, and links to Vercel from the Vercel Marketplace.

---

## Project structure

```
linktree/
├── api/                     ← Backend (becomes one Vercel serverless function)
│   ├── index.js             ← All API routes (Express)
│   └── _lib/
│       ├── db.js            ← MySQL connection + auto table creation
│       ├── auth.js          ← JWT login tokens
│       ├── catalog.js       ← Theme prices + link add-on rules
│       └── payments.js      ← Theme payments (demo or Razorpay)
├── src/                     ← Frontend (React)
│   ├── main.jsx, App.jsx    ← App start + page routes
│   ├── api.js, auth.jsx     ← Talking to the API, login state
│   ├── themes.js            ← How each Indian theme looks (pure CSS)
│   ├── linkTypes.jsx        ← Link add-on types and icons
│   ├── styles.css           ← All styling
│   ├── components/          ← Logo, Footer, Avatar, PhoneFrame, LinktreeView, DashboardLayout, Toast
│   └── pages/               ← Home, Auth (login + sign up), Profile, Clicks, Leads, Themes, PublicPage
├── scripts/seed.js          ← Adds a demo account with sample data
├── server.js                ← Runs the API locally (port 5000)
├── schema.sql               ← Database tables (for reference)
├── vercel.json              ← Vercel routing
├── .env.example             ← Settings template
└── package.json
```

---

## 1. Run it on your computer

**You need:** [Node.js 18+](https://nodejs.org) and MySQL ([MySQL Community Server](https://dev.mysql.com/downloads/mysql/) or XAMPP's MySQL).

```bash
# 1. Install packages
npm install

# 2. Create an empty database (in MySQL Workbench, phpMyAdmin or the mysql command line)
#    CREATE DATABASE linktree;

# 3. Create your settings file
cp .env.example .env        # Windows: copy .env.example .env
#    Open .env and set DATABASE_URL, for example:
#    DATABASE_URL=mysql://root:yourpassword@localhost:3306/linktree
#    and change JWT_SECRET to any long random text

# 4. (Optional) add demo data: login demo@linktree.test / demo123
npm run seed

# 5. Start the app (frontend + API together)
npm run dev
```

Open **http://localhost:5173**. The demo public page is at **http://localhost:5173/meera.bakes**.

---

## 2. Deploy on Vercel (free)

### Step A: Create a free MySQL database (TiDB Cloud)
1. Sign up at **tidbcloud.com** and create a **Starter** (free) cluster.
2. Click **Connect** and copy the connection details: host, port (4000), user, password.

### Step B: Put the code on GitHub
```bash
git init
git add .
git commit -m "Linktree project"
# create an empty repo on github.com, then:
git remote add origin https://github.com/<your-username>/linktree.git
git push -u origin main
```
(`.env` and `node_modules` are skipped by `.gitignore`, so your passwords stay private.)

### Step C: Import into Vercel
1. Go to **vercel.com → Add New → Project** and import your GitHub repo.
   Vercel detects **Vite** automatically. Keep the default settings.
2. Under **Environment Variables**, add:

| Name | Value |
|---|---|
| `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:4000/test` (from TiDB's Connect screen) |
| `DB_SSL` | `true` |
| `JWT_SECRET` | any long random text |

   *Shortcut:* instead of `DATABASE_URL`, you can add the **TiDB Cloud** integration from the Vercel Marketplace.
   It adds `TIDB_HOST`, `TIDB_USER` etc. for you, and this app reads those automatically, with SSL on.
3. Click **Deploy**. Open your site, sign up and add links. The tables are created on first use.

> To use another MySQL host (Railway, Aiven paid plan, your college server), just change `DATABASE_URL`.
> Set `DB_SSL=true` if the host needs SSL.

---

## Theme payments

- **Demo mode (default):** if you don't add payment keys, clicking **Buy** opens a practice checkout (UPI or card). No money moves, but the purchase is saved in the `purchases` table and the theme unlocks. Good for a college demo.
- **Real payments (optional):** create a free Razorpay account, copy your **Test mode** keys and add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to `.env` / Vercel. The real UPI/card window opens, and the server checks the payment signature before unlocking the theme.

Prices are stored on the server (`api/_lib/catalog.js`), so they can't be changed from the browser.

---

## How click tracking works

Every link on a public page points to `/api/r/<link id>`. When a visitor taps it, the server:
1. adds 1 to that link's `clicks`,
2. saves a row in `link_clicks` with the time (for the 7-day chart),
3. sends the visitor on to the real address (WhatsApp, Instagram, UPI…).

Opening a public page adds a row to `page_views`. Click rate = clicks ÷ page views.

---

## API reference

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in (email or username) |
| GET / PUT | `/api/me` | Get / update profile and theme |
| GET / POST | `/api/links` | List / add links |
| PUT / DELETE | `/api/links/:id` | Edit / delete a link |
| PUT | `/api/links/reorder` | Save link order |
| GET | `/api/analytics` | Views, clicks per link, last 7 days |
| GET | `/api/enquiries` | List leads |
| PATCH / DELETE | `/api/enquiries/:id` | Tick attended, add a note / delete |
| GET | `/api/themes` | Theme store and owned themes |
| POST | `/api/themes/:id/order` | Start buying a theme |
| POST | `/api/themes/:id/verify` | Confirm payment and unlock |
| GET | `/api/public/:username` | Public page data |
| POST | `/api/public/:username/enquiry` | Visitor sends an enquiry |
| GET | `/api/r/:linkId` | Count a click and redirect |

---

Linktree · Made by Neha Dhawan
