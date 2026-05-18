# Panchang.pro — Backend + Admin Panel

Hindu Panchang almanac with a Node/Express API + admin panel and a pre-built
React frontend. Storage is **MySQL / MariaDB** (no SQLite, no PostgreSQL,
no shims).

---

## What's inside

```
panchangpro/
├── server/                 Express backend (API + auto-migration)
│   ├── index.js            Server entry
│   ├── db.js               mysql2 connection pool
│   ├── migrate.js          Auto-creates tables + seeds defaults
│   └── routes/             auth, menus, languages, categories, posts, upload
├── admin/                  Static admin panel (vanilla JS)
├── public/                 Pre-built React frontend + helper scripts
│   ├── index.html
│   ├── assets/             React bundle (index-DaVyMvTL-langfix.js + CSS)
│   └── js/
│       ├── header-sync.js  Syncs the React nav with /api/menus/public  ★
│       └── blog-overlay.js Renders /blog list and /blog/:slug overlay  ★
├── database.sql            MySQL schema (reference / manual install)
├── package.json
├── .env.example            Copy to .env and fill in your DB credentials
└── README.md
```

---

## Requirements

* Node.js **18+**  (tested on Node 20)
* MySQL **5.7+** or MariaDB **10.3+**

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure your environment
cp .env.example .env
# then edit .env — set DB_USER / DB_PASSWORD / DB_NAME at minimum

# 3. Start the server (auto-creates DB + tables on first run)
npm start
```

Open:

* Site:        http://localhost:5000/
* Admin panel: http://localhost:5000/admin/

Default admin login (created on first start, override via `.env`):

```
email:    admin@panchang.pro
password: admin@123
```

---

## Configuration (.env)

```
PORT=5000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=panchangpro
# Optional unix socket override (when set, DB_HOST/DB_PORT are ignored)
# DB_SOCKET=/var/run/mysqld/mysqld.sock

SESSION_SECRET=<long random string>
JWT_SECRET=<long random string>

# Only used the very first time the database is seeded
ADMIN_EMAIL=admin@panchang.pro
ADMIN_PASSWORD=admin@123
```

---

## Database setup

### Option A — automatic (recommended)

Just run `npm start`. The server will:

1. Create the `DB_NAME` database if it does not exist.
2. Create all tables (`users`, `languages`, `nav_items`, `categories`, `posts`).
3. Seed the 11 default languages, 6 default nav items, the admin user, and
   one sample blog post.

The migration is idempotent, so you can re-run it any time:

```bash
npm run migrate
```

### Option B — manual schema install

If you prefer to create the database yourself:

```bash
mysql -u root -p
> CREATE DATABASE panchangpro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
> exit

mysql -u root -p panchangpro < database.sql

# Then start the server (it will detect the tables exist and only seed defaults)
npm start
```

---

## What got fixed in this build

### 1. Admin menu changes now reflect on the frontend

The shipped React bundle has a hard-coded primary navigation. We added
`public/js/header-sync.js`, which loads after the React app mounts, watches
the DOM via a `MutationObserver`, finds the rendered nav and rewrites its
links from `/api/menus/public`. Any add / edit / delete / reorder you do in
the admin panel under **Menus** is reflected on the next page load
(or on language switch) without rebuilding the React bundle.

It also honours the active language: if a menu item has `labels_json` with a
translation for the current `localStorage.panchang-lang`, that label is used.

### 2. Blog posts visible on the frontend

`public/js/blog-overlay.js` listens for clicks/navigation to `/blog` and
`/blog/:slug` and renders the post list / single-post view as an overlay,
fetched from `/api/posts/public` and `/api/posts/public/:slug`.

The overlay only triggers when the nav contains a Blog link — which it now
does, thanks to (1) above.

### 3. Native MySQL — no SQLite, no PostgreSQL, no shims

The previous build wrapped `better-sqlite3` in a small mysql-compatible
async wrapper. That wrapper, the `better-sqlite3` dependency, and
`migrate.js`'s SQLite-only DDL (`AUTOINCREMENT`, `PRAGMA`,
`INSERT OR IGNORE`) have all been removed. The current build uses
`mysql2/promise` against a real MySQL/MariaDB server.

> Note: there is no `mysql-pg-shim.mjs` in this codebase (and there never
> was). The shim that was removed is the SQLite→MySQL wrapper inside
> `server/db.js`.

### 4. Portable / no-Replit source

The `.replit`, `.local`, `.cache`, `node_modules`, and any Replit-specific
config are not included. The project runs anywhere with Node 18+ and
MySQL/MariaDB.

---

## API endpoints (high level)

| Method | Path                               | Auth   | Purpose                          |
|-------:|------------------------------------|--------|----------------------------------|
|   GET  | `/api/health`                      | —      | Health check                     |
|   GET  | `/api/menus/public`                | —      | Public nav tree                  |
|  CRUD  | `/api/menus`                       | admin  | Manage nav items                 |
|   GET  | `/api/languages` (and `/public`)   | mixed  | Language list                    |
|  CRUD  | `/api/categories`                  | mixed  | Blog categories                  |
|   GET  | `/api/posts/public`                | —      | Published posts (paginated)      |
|   GET  | `/api/posts/public/:slug`          | —      | Single published post            |
|  CRUD  | `/api/posts`                       | admin  | Manage posts                     |
|  POST  | `/api/auth/login`, `/logout`, `/me`| mixed  | Admin authentication             |
|  POST  | `/api/upload`                      | admin  | Image upload (saved to /uploads) |

---

## Production tips

* Replace `SESSION_SECRET` and `JWT_SECRET` with long random strings.
* Run behind a reverse proxy (nginx, Caddy) and terminate TLS there.
* Use a process manager (`pm2`, `systemd`) to keep `node server/index.js`
  alive.
* Back up MySQL regularly:
  `mysqldump -u root -p panchangpro > backup.sql`.

---

## Troubleshooting

**Server won't start, `ECONNREFUSED 127.0.0.1:3306`**
MySQL/MariaDB isn't running, or `DB_HOST`/`DB_PORT` are wrong. Start it:
`sudo service mysql start` (Linux) or `brew services start mariadb` (mac).

**`Access denied for user 'root'@'localhost'`**
Wrong `DB_USER` / `DB_PASSWORD` in `.env`. Test manually:
`mysql -u $DB_USER -p$DB_PASSWORD -h $DB_HOST -P $DB_PORT`.

**Admin menu changes don't show up**
Hard-refresh (Ctrl+F5) — `header-sync.js` may be cached by the browser.
Check the browser console; it will log if `/api/menus/public` failed.

**Blog page is blank**
Ensure at least one post has `status = 'published'` and a `published_at`
date in the past. Check `/api/posts/public` directly.
