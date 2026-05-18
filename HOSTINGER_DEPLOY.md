# Panchang.pro — Deployment Guide
## Works on: Hostinger VPS/Node.js, DigitalOcean, any Ubuntu/Debian server

---

## What's included in this ZIP

| File/Folder         | Purpose                                      |
|---------------------|----------------------------------------------|
| `server/`           | Node.js/Express backend source code          |
| `public/`           | Frontend (React SPA, CSS, JS, images)        |
| `admin/`            | Admin panel UI                               |
| `node_modules/`     | All dependencies — pre-installed, no npm needed |
| `database.sql`      | Schema (tables structure)                    |
| `data_export.sql`   | All current data (menus, posts, languages)   |
| `.env.example`      | Environment config template                  |
| `start.sh`          | One-command start script                     |
| `package.json`      | App metadata                                 |

---

## OPTION A — Hostinger Node.js Hosting (hPanel)

### Step 1 — Create MySQL Database
- hPanel → Databases → MySQL Databases
- Create a database + user, note the credentials

### Step 2 — Upload files
- Extract the ZIP on your computer
- Upload ALL contents to your Node.js app folder via FTP or File Manager
  (include `node_modules/` — no install needed on server)

### Step 3 — Configure .env
- Rename `.env.example` → `.env`
- Fill in your MySQL credentials:
  ```
  PORT=3000
  DB_HOST=127.0.0.1
  DB_PORT=3306
  DB_USER=your_hostinger_db_user
  DB_PASSWORD=your_hostinger_db_password
  DB_NAME=your_hostinger_db_name
  SESSION_SECRET=any-long-random-string
  JWT_SECRET=another-long-random-string
  ADMIN_EMAIL=admin@yourdomain.com
  ADMIN_PASSWORD=YourSecurePassword123!
  ```

### Step 4 — Import Database
- hPanel → phpMyAdmin → select your database
- Import → `database.sql`  (creates tables)
- Import → `data_export.sql`  (loads menus, languages, posts)

### Step 5 — Start the app
- hPanel → Websites → Node.js
- Entry point: `server/index.js`
- Node.js version: 18.x or higher
- Click **Start** (skip "Install dependencies" — node_modules is already there)

### Step 6 — Access
- App: `https://yourdomain.com/`
- Admin: `https://yourdomain.com/admin/`

---

## OPTION B — Any VPS / Local Server (Ubuntu/Debian)

```bash
# 1. Create MySQL database
mysql -u root -p -e "CREATE DATABASE panchangpro CHARACTER SET utf8mb4;"

# 2. Upload/extract project files, then:
cd /path/to/panchangpro

# 3. Configure environment
cp .env.example .env
nano .env   # fill in DB credentials and secrets

# 4. Import database
mysql -u root -p panchangpro < database.sql
mysql -u root -p panchangpro < data_export.sql

# 5. Start server
bash start.sh

# Or run as a service with PM2:
npm install -g pm2
pm2 start server/index.js --name panchangpro
pm2 save && pm2 startup
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| App won't start | Check `.env` exists and DB credentials are correct |
| DB connection refused | Use `DB_HOST=127.0.0.1` not `localhost` |
| Port conflict | Change `PORT=` in `.env` |
| Admin login fails | Check `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`, delete admin user from DB and restart to recreate |
| Blank page | Check Node.js version is 18+ (`node --version`) |

