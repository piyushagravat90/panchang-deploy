#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# PanchangPro — one-shot start script
# -----------------------------------------------------------------------------
# Use on:  any Linux / macOS machine, any server, any Replit account.
# Requires: Node.js 18+ and a running MySQL or MariaDB instance.
#
#   1. Copy `.env.example` to `.env` and fill in your DB credentials.
#   2. Run: bash start.sh
#
# This script:
#   - Verifies node + the .env file exist
#   - Installs dependencies if node_modules is missing
#   - Boots the server (which auto-creates tables + the admin user
#     on first run via server/migrate.js).
# -----------------------------------------------------------------------------
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js not found. Install Node 18+ and try again."
  echo "    https://nodejs.org/"
  exit 1
fi

if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    echo "[i] No .env found — copying .env.example to .env."
    echo "    Edit .env to set your DB credentials, then re-run start.sh."
    cp .env.example .env
    exit 1
  else
    echo "[!] No .env or .env.example found. Aborting."
    exit 1
  fi
fi

if [ ! -d node_modules ]; then
  echo "[i] Installing npm dependencies (one-time)…"
  npm install --omit=dev --no-audit --no-fund
fi

echo "[i] Starting PanchangPro on http://localhost:${PORT:-5000}"
exec node server/index.js
