# Panchang.pro — Setup Guide

A multilingual Hindu Panchang web application (Express + MySQL/MariaDB +
React frontend + admin panel) that runs anywhere Node.js and MySQL are
available — on Replit, on your local machine, or on a VPS / production
server.

---

## 1. Prerequisites

| Requirement | Recommended version |
| ----------- | ------------------- |
| Node.js     | 18, 20 or 22 LTS    |
| MySQL **or** MariaDB | MySQL ≥ 5.7  · MariaDB ≥ 10.3 |
| npm         | comes with Node     |

---

## 2. Get the code

Unzip the archive and `cd` into the project folder:

```bash
unzip panchangpro.zip
cd panchangpro
```

---

## 3. Create the database

Log into MySQL/MariaDB as a privileged user and create an empty
database — the schema is created automatically on first launch.

```sql
CREATE DATABASE panchangpro
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Optional: a dedicated DB user
CREATE USER 'panchang'@'%' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON panchangpro.* TO 'panchang'@'%';
FLUSH PRIVILEGES;
```

> The `database.sql` file in this folder contains the full reference
> schema if you'd rather load it manually:
> `mysql -u root -p panchangpro < database.sql`

---

## 4. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env`:

```ini
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=panchang
DB_PASSWORD=change-me
DB_NAME=panchangpro
# DB_SOCKET=                                  # leave blank for TCP

SESSION_SECRET=<generate a long random string>
JWT_SECRET=<generate a long random string>
ADMIN_EMAIL=admin@panchang.pro
ADMIN_PASSWORD=admin@123                      # change after first login!
```

---

## 5. Install dependencies

```bash
npm install
```

---

## 6. Start the server

```bash
npm start
```

You should see:

```
[startup] Panchang.pro backend listening on port 5000
[startup] Site:        http://localhost:5000/
[startup] Admin panel: http://localhost:5000/admin/
```

---

## 7. Log in to the admin panel

Visit **http://localhost:5000/admin/** and log in with the credentials
from `.env` (default: `admin@panchang.pro` / `admin@123`). From there
you can manage menu items, languages, blog posts, and categories.

---

## Running on Replit

1. Import this folder as a new Repl (or upload the zip and unzip it).
2. Add the MySQL/MariaDB system package, **or** use a hosted MySQL
   (PlanetScale, Aiven, your own VPS, etc.) and put the host/port/user/
   password in `.env`.
3. Set the run command in **`.replit`** or your workflow to
   `npm start`.
4. Make sure the `PORT` env-var is set to the port Replit exposes
   (default `5000` works on Replit).

---

## Running with Docker (optional)

```yaml
# docker-compose.yml (example)
services:
  db:
    image: mariadb:11
    environment:
      MARIADB_ROOT_PASSWORD: root
      MARIADB_DATABASE: panchangpro
    volumes: [ "./mysql-data:/var/lib/mysql" ]
    ports: [ "3306:3306" ]

  app:
    build: .
    depends_on: [ db ]
    environment:
      DB_HOST: db
      DB_PORT: 3306
      DB_USER: root
      DB_PASSWORD: root
      DB_NAME: panchangpro
    ports: [ "5000:5000" ]
```

Then `docker compose up`.

---

## Project layout

```
panchangpro/
├── server/                Express backend (entry: server/index.js)
│   ├── index.js
│   ├── db.js              MySQL connection pool
│   ├── migrate.js         Auto-creates tables + seeds admin / nav / sample post
│   ├── middleware/
│   └── routes/            REST API: /api/auth, /api/menus, /api/posts, /api/muhurta, …
├── public/                Pre-built React frontend + Muhurat sub-pages
│   ├── index.html
│   ├── assets/            React bundle (CSS + JS)
│   ├── js/                Header sync + blog overlay
│   └── muhurta/           Choghadiya, Hora, Rahu Kalam, Vivah, … pages
├── admin/                 Static admin panel (HTML + JS + CSS)
├── database.sql           Reference schema dump
├── package.json
└── .env.example
```

---

## Features

- Today's Panchang, Monthly Calendar, Festivals, Planetary Positions
- **Muhurat suite** (with Drikpanchang-style tables, in 11 languages):
  Choghadiya · Shubh Hora · Jain Pachchakkhaan · Gowri Panchangam ·
  Panchaka Rahita · Rahu Kalam · Pancha Pakshi · Vivah · Griha Pravesh ·
  Vehicle Purchase · Property Purchase
- Multilingual: English, Hindi, Telugu, Tamil, Bengali, Gujarati,
  Marathi, Kannada, Malayalam, Punjabi, Odia
- Blog + categories (admin CRUD)
- Editable navigation menu (admin CRUD)
- Light / dark mode

---

## Troubleshooting

**`ECONNREFUSED 127.0.0.1:3306`** — MySQL isn't running, or `DB_HOST` /
`DB_PORT` is wrong. Verify with `mysql -u root -p -h 127.0.0.1 -P 3306`.

**`Access denied for user`** — Check `DB_USER` / `DB_PASSWORD`. The
user must have full privileges on `DB_NAME`.

**Admin login fails** — Delete the `users` table row for the admin
email and restart; the seed re-creates it from `ADMIN_EMAIL` /
`ADMIN_PASSWORD`.

**Port already in use** — Change `PORT` in `.env`.
